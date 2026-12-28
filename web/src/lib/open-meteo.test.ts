import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getDailyForCoords, getCurrentForCoords, getForecast, mapRawAir } from "@/lib/open-meteo";
import { clearRequestDedupe } from "@/lib/request-dedupe";

/**
 * getJSON is module-private, so we exercise it through getDailyForCoords /
 * getCurrentForCoords (which POST to /api/grid and run through the exact same
 * retry path). We mock global.fetch and drive backoff timers with fake timers.
 */

const jsonRes = (body: unknown, init: Partial<{ status: number; headers: Record<string, string> }> = {}) => {
  const status = init.status ?? 200;
  const headers = new Headers(init.headers ?? {});
  return {
    ok: status >= 200 && status < 300,
    status,
    headers,
    json: async () => body,
  } as unknown as Response;
};

/** A daily fixture shaped like one multi-coord array element from /api/grid. */
const dailyFixture = {
  latitude: 48.2,
  longitude: 16.4,
  timezone: "Europe/Vienna",
  current: {},
  hourly: {},
  daily: {
    time: ["2026-06-14", "2026-06-15", "2026-06-16"],
    temperature_2m_min: [12, 14, "13.5"],
    temperature_2m_max: [24, 26, 25],
    weather_code: [3, 61, 95],
    precipitation_probability_max: [10, 80, 95],
    wind_speed_10m_max: [18, 34, 40],
  },
};

beforeEach(() => {
  vi.restoreAllMocks();
  // getJSON now coalesces identical requests in a module-level map (lib/request-dedupe.ts).
  // Every case here drives the SAME url+body, so without a reset one test's in-flight or
  // freshly-cached result would be handed to the next and mask its behaviour entirely.
  clearRequestDedupe();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("getJSON backoff-retry (via getCurrentForCoords)", () => {
  it("does not retry a provider configuration cooldown", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 503, headers: { "x-circuit-open": "300" } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getCurrentForCoords([1], [2])).rejects.toThrow("upstream cooling down");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("retries 429 → 429 → 200 and finally succeeds", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 429 }))
      .mockResolvedValueOnce(jsonRes(null, { status: 429 }))
      .mockResolvedValueOnce(jsonRes([{ latitude: 1, longitude: 2, current: { temperature_2m: 9, weather_code: 0, is_day: 1 } }]));
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([1], [2]);
    await vi.runAllTimersAsync(); // flush the two backoff sleeps
    const out = await p;

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(out).toEqual([{ temperature: 9, weatherCode: 0, isDay: true }]);
  });

  it("throws immediately on a non-retryable 4xx (e.g. 400) without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 400 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getCurrentForCoords([1], [2])).rejects.toThrow("Request failed (400)");
    expect(fetchMock).toHaveBeenCalledTimes(1); // no retry for 400
  });

  it("gives up after MAX_RETRIES on a persistent 429", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([1], [2]);
    const assertion = expect(p).rejects.toThrow("Request failed (429)");
    await vi.runAllTimersAsync();
    await assertion;
    // initial attempt + 3 retries = 4 fetches
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("rejects with an AbortError when the signal is already aborted mid-backoff", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const ac = new AbortController();
    const p = getCurrentForCoords([1], [2], ac.signal);
    const assertion = expect(p).rejects.toMatchObject({ name: "AbortError" });
    ac.abort(); // abort during the first backoff sleep
    await vi.runAllTimersAsync();
    await assertion;
  });

  it("honors a numeric Retry-After header within the retry window", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 429, headers: { "retry-after": "2" } }))
      .mockResolvedValueOnce(jsonRes([{ latitude: 1, longitude: 2, current: { temperature_2m: 5, weather_code: 1, is_day: 0 } }]));
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([1], [2]);
    // Retry-After is 2s. Advancing only 1.9s should NOT yet fire the retry.
    await vi.advanceTimersByTimeAsync(1900);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200); // cross the 2s mark
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].isDay).toBe(false);
  });

  it("does not retry before a long provider cooldown expires", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 429, headers: { "retry-after": "60" } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getCurrentForCoords([1], [2])).rejects.toThrow("Request failed (429)");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("enforces the overall request deadline even with a caller-provided signal", async () => {
    const deadline = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(deadline.signal);
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => new Promise((_, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
    }));
    vi.stubGlobal("fetch", fetchMock);
    const caller = new AbortController();
    const request = getCurrentForCoords([1], [2], caller.signal);
    const error = expect(request).rejects.toMatchObject({ name: "TimeoutError" });
    deadline.abort(new DOMException("Request deadline exceeded", "TimeoutError"));
    await error;
    expect(timeout).toHaveBeenCalledWith(15000);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("retries a network blip (rejected fetch) then succeeds", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("network down"))
      .mockResolvedValueOnce(jsonRes([{ latitude: 1, longitude: 2, current: { temperature_2m: 7, weather_code: 2, is_day: 1 } }]));
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([1], [2]);
    await vi.runAllTimersAsync();
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].temperature).toBe(7);
  });
});

describe("mapDaily / getDailyForCoords mappers", () => {
  it("maps a single fixture into the per-day shape, coercing string temps", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(dailyFixture));
    vi.stubGlobal("fetch", fetchMock);

    const out = await getDailyForCoords([48.2], [16.4]);
    expect(out).toHaveLength(1);
    expect(out[0]).toEqual([
      { date: "2026-06-14", tempMin: 12, tempMax: 24, weatherCode: 3, precipProb: 10, windMax: 18 },
      { date: "2026-06-15", tempMin: 14, tempMax: 26, weatherCode: 61, precipProb: 80, windMax: 34 },
      { date: "2026-06-16", tempMin: 13.5, tempMax: 25, weatherCode: 95, precipProb: 95, windMax: 40 },
    ]);
  });

  it("yields null (not 0) for a genuine data gap so aggregation can skip it", async () => {
    const gappy = {
      ...dailyFixture,
      daily: {
        time: ["2026-06-14"],
        temperature_2m_min: [null],
        temperature_2m_max: [undefined],
        weather_code: [0],
      },
    };
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(gappy));
    vi.stubGlobal("fetch", fetchMock);

    const out = await getDailyForCoords([48.2], [16.4]);
    expect(out[0][0].tempMin).toBeNull();
    expect(out[0][0].tempMax).toBeNull();
  });

  it("normalizes a single-object response into a one-element array", async () => {
    // /api/grid returns a bare object for one coordinate; the mapper wraps it.
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(dailyFixture));
    vi.stubGlobal("fetch", fetchMock);

    const out = await getDailyForCoords([48.2], [16.4]);
    expect(Array.isArray(out)).toBe(true);
    expect(out).toHaveLength(1);
  });

  it("short-circuits to [] for an empty coordinate list (no fetch)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(await getDailyForCoords([], [])).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("POSTs a JSON body with the daily flag to /api/grid", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes([dailyFixture]));
    vi.stubGlobal("fetch", fetchMock);

    await getDailyForCoords([48.2], [16.4], 3);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/api/grid");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ lats: [48.2], lons: [16.4], daily: true, days: 3 });
  });
});

describe("getForecast — shape guard + primary path (R3 / A1)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  // A well-formed single-coordinate forecast body the mapper can consume.
  const goodForecast = {
    latitude: 48.2,
    longitude: 16.37,
    timezone: "Europe/Vienna",
    current: { time: "2026-06-14T12:00", temperature_2m: 21, is_day: 1 },
    hourly: { time: ["2026-06-14T12:00"], temperature_2m: [21], uv_index: [5], visibility: [24000] },
    daily: { time: ["2026-06-14"], temperature_2m_max: [24], temperature_2m_min: [14] },
  };

  it("hits the same-origin /api/forecast route as the PRIMARY path (backend unset)", async () => {
    // NEXT_PUBLIC_WEATHERVIO_API unset → backendForecast is a no-op; the route is primary.
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calls.push(String(input));
        return jsonRes(goodForecast);
      }),
    );
    const fc = await getForecast(48.2, 16.37);
    expect(fc.timezone).toBe("Europe/Vienna");
    expect(calls.some((u) => u.includes("/api/forecast?lat=48.2&lon=16.37"))).toBe(true);
  });

  it("throws a clear 'malformed_forecast' on a 200-with-garbage body instead of an opaque TypeError", async () => {
    // Missing hourly.time / current — the mapper would otherwise throw deep inside.
    vi.stubGlobal("fetch", vi.fn(async () => jsonRes({ latitude: 1, longitude: 2 })));
    await expect(getForecast(1, 2)).rejects.toThrow("malformed_forecast");
  });

  it("does not swallow a client AbortError into the backend fallback", async () => {
    const ac = new AbortController();
    ac.abort();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("Aborted", "AbortError");
      }),
    );
    await expect(getForecast(1, 2, ac.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});

// The WEATHERVIO backend (NEXT_PUBLIC_WEATHERVIO_API) is the PRIMARY source when
// configured; the same-origin /api/forecast route is the transparent fallback.
// weathervio-api.ts captures BASE at module load — so these cases stub the env and
// re-import the module graph fresh. (Backend UNSET is covered above; this block
// exercises the configured path so the ordering is actually discriminated.)
describe("getForecast — WEATHERVIO backend configured (primary path)", () => {
  const ORIGIN = "https://api.weathervio.test";
  // The WEATHERVIO backend returns its OWN already-mapped shape (camelCase fields,
  // hourly/daily as arrays) — distinct from Open-Meteo's raw shape (see
  // weathervio-api.ts mapper). backendForecast() consumes exactly this.
  const backendForecast = {
    latitude: 48.2,
    longitude: 16.37,
    timezone: "Europe/Vienna",
    current: {
      time: "2026-06-14T12:00", temperature: 21.4, apparentTemperature: 20.1,
      weatherCode: 2, isDay: true, windSpeed: 9, windDirection: 180, windGusts: 18,
      humidity: 55, pressure: 1015, precipitation: 0, cloudCover: 40, uvIndex: 5, visibility: 24000,
    },
    hourly: [
      { time: "2026-06-14T13:00", temperature: 22, weatherCode: 3, precipitationProbability: 10,
        isDay: true, windSpeed: 10, apparentTemperature: 21, windGusts: 20, humidity: 50,
        precipitation: 0, uvIndex: 6, cloudCover: 60 },
    ],
    daily: [
      { date: "2026-06-14", weatherCode: 2, tempMax: 24, tempMin: 14, precipitationProbability: 20,
        precipitationSum: 0.2, sunrise: "2026-06-14T04:55", sunset: "2026-06-14T20:55",
        uvIndexMax: 6, windSpeedMax: 22 },
    ],
  };

  async function loadConfigured() {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_WEATHERVIO_API", ORIGIN);
    return import("@/lib/open-meteo");
  }
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("tries the backend FIRST and never touches /api/forecast when it answers", async () => {
    const mod = await loadConfigured();
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        calls.push(u);
        if (u.startsWith(ORIGIN)) return jsonRes(backendForecast); // primary answers
        return jsonRes({}, { status: 404 });
      }),
    );
    const fc = await mod.getForecast(48.2, 16.37);
    expect(fc.timezone).toBe("Europe/Vienna");
    // Backend is the PRIMARY: first call goes there, the same-origin route stays idle.
    expect(calls[0]!.startsWith(ORIGIN)).toBe(true);
    expect(calls.some((u) => u.includes("/api/forecast"))).toBe(false);
  });

  it("falls back to the same-origin /api/forecast route when the backend fails", async () => {
    const mod = await loadConfigured();
    const calls: string[] = [];
    // Raw Open-Meteo shape the route returns (distinct from the backend's mapped shape).
    const rawRouteForecast = {
      latitude: 48.2,
      longitude: 16.37,
      timezone: "Europe/Vienna",
      current: { time: "2026-06-14T12:00", temperature_2m: 21, is_day: 1 },
      hourly: { time: ["2026-06-14T12:00"], temperature_2m: [21], uv_index: [5], visibility: [24000] },
      daily: { time: ["2026-06-14"], temperature_2m_max: [24], temperature_2m_min: [14] },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        calls.push(u);
        if (u.startsWith(ORIGIN)) return jsonRes({}, { status: 502 }); // backend down
        if (u.includes("/api/forecast")) return jsonRes(rawRouteForecast);
        return jsonRes({}, { status: 404 });
      }),
    );
    const fc = await mod.getForecast(48.2, 16.37);
    expect(fc.timezone).toBe("Europe/Vienna");
    // Backend tried FIRST, route only as the fallback.
    const firstBackend = calls.findIndex((u) => u.startsWith(ORIGIN));
    const firstApi = calls.findIndex((u) => u.includes("/api/forecast"));
    expect(firstBackend).toBe(0);
    expect(firstApi).toBeGreaterThan(firstBackend);
  });

  it("propagates a client AbortError instead of masking it behind the backend's best-effort catch", async () => {
    const mod = await loadConfigured();
    const ac = new AbortController();
    ac.abort();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("Aborted", "AbortError"); // every path aborts
      }),
    );
    // backendForecast swallows its own abort into null (best-effort), but the
    // fallback route must then surface the caller's abort as a real AbortError.
    await expect(mod.getForecast(1, 2, ac.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("mapRawAir — timezone/utc_offset", () => {
  it("passes the zone and offset of the naive local time through verbatim", () => {
    const air = mapRawAir({
      timezone: "Europe/Berlin",
      utc_offset_seconds: 3600,
      current: { time: "2026-12-28T14:00", us_aqi: 42, pm2_5: 8, pm10: 14 },
    });
    expect(air.time).toBe("2026-12-28T14:00");
    expect(air.timezone).toBe("Europe/Berlin");
    expect(air.utcOffsetSeconds).toBe(3600);
  });

  it("omits zone/offset the source did not carry instead of inventing them", () => {
    const air = mapRawAir({ current: { time: "2026-12-28T14:00", us_aqi: 42 } });
    expect(air.timezone).toBeUndefined();
    expect(air.utcOffsetSeconds).toBeUndefined();
  });
});
