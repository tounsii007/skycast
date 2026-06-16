import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getDailyForCoords, getCurrentForCoords } from "@/lib/open-meteo";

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
  },
};

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("getJSON backoff-retry (via getCurrentForCoords)", () => {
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

  it("honors a numeric Retry-After header (capped at 8s) for the backoff delay", async () => {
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
      { date: "2026-06-14", tempMin: 12, tempMax: 24, weatherCode: 3 },
      { date: "2026-06-15", tempMin: 14, tempMax: 26, weatherCode: 61 },
      { date: "2026-06-16", tempMin: 13.5, tempMax: 25, weatherCode: 95 },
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
