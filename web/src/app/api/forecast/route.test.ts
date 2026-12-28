import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearKvMem } from "@/lib/server/kv-cache";
import { providerAuthResponse } from "@/lib/server/provider-auth";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// The coord cache (coordCached) memoizes by rounded lat/lon; these cases reuse the same coords with
// DIFFERENT mocked upstreams, so clear it between cases or the first response leaks to the rest.
beforeEach(() => __clearKvMem());

// /api/forecast?lat&lon — same-origin proxy for the full Open-Meteo forecast,
// with a REAL second provider (MET Norway) as a fallback when Open-Meteo is
// down/throttled. The response carries x-forecast-source: open-meteo | metno.
// fetch is mocked so no real network is touched; we route by upstream host.

const OM_HOST = "api.open-meteo.com/v1/forecast";
const METNO_HOST = "api.met.no";

function get(qs: string): Request {
  return new Request(`http://test/api/forecast?${qs}`);
}

function jsonRes(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

// A minimal Open-Meteo forecast payload. The route preserves these base fields but
// enriches the response: it blends multi-model keys, folds the radar nowcast into the
// near-term hourly precip, ADDS a compact `nowcast` series and STRIPS raw minutely_15.
const omPayload = {
  latitude: 35.68,
  longitude: 139.69,
  timezone: "Asia/Tokyo",
  current: { temperature_2m: 20, weather_code: 1, is_day: 1 },
  hourly: { time: ["2026-06-14T12:00"], temperature_2m: [20] },
  daily: { time: ["2026-06-14"], temperature_2m_max: [24], temperature_2m_min: [14] },
};

// A minimal met.no compact timeseries the fallback mapper can consume.
const metnoPayload = {
  geometry: { coordinates: [139.69, 35.68] },
  properties: {
    timeseries: [
      {
        time: "2026-06-14T12:00:00Z",
        data: {
          instant: {
            details: {
              air_temperature: 9,
              relative_humidity: 70,
              wind_speed: 3,
              wind_from_direction: 180,
              air_pressure_at_sea_level: 1012,
              cloud_area_fraction: 40,
            },
          },
          next_1_hours: { summary: { symbol_code: "partlycloudy_day" }, details: { precipitation_amount: 0 } },
        },
      },
    ],
  },
};

describe("GET /api/forecast — Open-Meteo primary path", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the Open-Meteo forecast (base fields preserved, nowcast-enriched) with x-forecast-source: open-meteo", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return jsonRes(omPayload);
      }),
    );

    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    const bodyJson = await res.json();
    expect(bodyJson).toMatchObject(omPayload); // all base Open-Meteo fields preserved
    expect(bodyJson).toHaveProperty("nowcast"); // route enriches with the minute-nowcast series
    expect(bodyJson).not.toHaveProperty("minutely_15"); // raw radar grid stripped server-side
    expect(res.headers.get("x-forecast-source")).toBe("open-meteo");
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    // Open-Meteo was hit with the requested coordinates and 16-day window.
    expect(calledUrl).toContain(OM_HOST);
    expect(calledUrl).toContain("latitude=35.68");
    expect(calledUrl).toContain("forecast_days=16");
    // The browser never sees the upstream URL.
    const body = await GET(get("lat=35.68&lon=139.69")).then((r) => r.text());
    expect(body).not.toContain(OM_HOST);
  });

  it("returns 400 bad_coords for missing/invalid coordinates", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lat=&lon="));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("GET /api/forecast — MET Norway fallback", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to met.no (x-forecast-source: metno) when Open-Meteo network-fails", async () => {
    let omCalls = 0;
    let metnoCalls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) {
          omCalls++;
          throw new TypeError("network down"); // primary upstream unreachable
        }
        if (u.includes(METNO_HOST)) {
          metnoCalls++;
          return jsonRes(metnoPayload);
        }
        return jsonRes({}, 404);
      }),
    );

    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    expect(omCalls).toBe(1);
    expect(metnoCalls).toBe(1);

    // The body is the met.no data MAPPED into the Open-Meteo shape the client reads.
    const body = (await res.json()) as {
      latitude: number;
      timezone: string;
      current: Record<string, unknown>;
      hourly: Record<string, unknown[]>;
      daily: Record<string, unknown[]>;
    };
    expect(body.latitude).toBe(35.68);
    expect(body.current.weather_code).toBe(2); // partlycloudy → WMO 2
    // met.no UTC instant kept WITH the Z (so the client reads it as absolute UTC).
    expect(body.hourly.time).toEqual(["2026-06-14T12:00Z"]);
    expect(body.daily.time.length).toBeGreaterThan(0);
  });

  it("falls back to met.no when Open-Meteo returns a 5xx", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) return new Response("boom", { status: 503 });
        if (u.includes(METNO_HOST)) return jsonRes(metnoPayload);
        return jsonRes({}, 404);
      }),
    );
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("falls back to met.no when Open-Meteo throttles with a 429", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) return new Response("rate", { status: 429 });
        if (u.includes(METNO_HOST)) return jsonRes(metnoPayload);
        return jsonRes({}, 404);
      }),
    );
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("surfaces the Open-Meteo 429 verbatim when BOTH providers fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) {
          return new Response("rate", { status: 429, headers: { "retry-after": "12" } });
        }
        if (u.includes(METNO_HOST)) return new Response("metno down", { status: 500 });
        return jsonRes({}, 404);
      }),
    );
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("12");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("returns 502 when Open-Meteo network-fails AND met.no also fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) throw new TypeError("network down");
        if (u.includes(METNO_HOST)) return new Response("metno err", { status: 500 });
        return jsonRes({}, 404);
      }),
    );
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream_unreachable" });
  });

  it("preserves MET Norway's retry time when the primary is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => {
      if (input.includes(OM_HOST)) throw new TypeError("network down");
      return jsonRes({ error: "provider_cooling_down" }, 429, { "retry-after": "35" });
    }));
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("35");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("tries MET Norway when the primary response fails while reading its body", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => {
      if (!input.includes(OM_HOST)) return jsonRes(metnoPayload);
      return new Response(new ReadableStream({ start(controller) { controller.error(new TypeError("body closed")); } }));
    }));
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("falls back when Open-Meteo returns HTTP 200 without forecast data", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => input.includes(OM_HOST)
      ? jsonRes({ current: { temperature_2m: null }, hourly: { time: [] } })
      : jsonRes(metnoPayload)));
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("returns an uncached error when neither successful HTTP response contains forecast data", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonRes({ properties: { timeseries: [] } })));
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

it("keeps credential diagnostics and skips the failing provider during its cooldown", async () => {
  vi.useFakeTimers();
  try {
    const fetchMock = vi.fn(async (input: string) => input.includes(OM_HOST)
      ? jsonRes({ error: "upstream_configuration" }, 503, {
        "x-upstream-failure": "configuration", "x-upstream-status": "400", "retry-after": "60",
      })
      : jsonRes({}, 502));
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(503);
    expect(res.headers.get("x-upstream-failure")).toBe("configuration");
    expect(res.headers.get("x-upstream-status")).toBe("400");
    await GET(get("lat=35.69&lon=139.70"));
    expect(fetchMock.mock.calls.filter(([url]) => url.includes(OM_HOST))).toHaveLength(1);
    vi.advanceTimersByTime(60_000);
    expect(providerAuthResponse("forecast")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it("preserves the primary configuration failure when MET Norway is throttled", async () => {
  vi.useFakeTimers();
  try {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => input.includes(OM_HOST)
      ? jsonRes({ error: "upstream_configuration" }, 503, {
        "x-upstream-failure": "configuration", "x-upstream-status": "400", "retry-after": "60",
      })
      : jsonRes({ error: "rate_limited" }, 429, { "retry-after": "17" })));
    const res = await GET(get("lat=35.68&lon=139.69"));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("17");
    expect(res.headers.get("x-upstream-failure")).toBe("configuration");
    expect(res.headers.get("x-upstream-status")).toBe("400");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  } finally {
    vi.advanceTimersByTime(60_000);
    providerAuthResponse("forecast");
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it("keeps the original age when both providers fail and the last forecast is still usable", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-06-14T12:00:00Z"));
  const request = get("lat=35.68&lon=139.69");
  try {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(jsonRes(omPayload))
      .mockImplementation(async () => jsonRes({}, 502)));
    expect((await GET(request)).status).toBe(200);
    vi.advanceTimersByTime(16 * 60_000);
    const stale = await GET(request);
    expect(stale.headers.get("x-data-source")).toBe("stale");
    expect(stale.headers.get("x-data-checked-at")).toBe("2026-06-14T12:00:00.000Z");
    expect(stale.headers.get("cache-control")).toBe("no-store");
    vi.advanceTimersByTime(15 * 60_000);
    expect((await GET(request)).status).toBe(502);
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

describe("GET /api/forecast — shared overall deadline (R4)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reserves time for the fallback while both legs still share the route deadline", async () => {
    const total = new AbortController();
    const primary = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockImplementation(ms => ms === 7000 ? primary.signal : total.signal);
    const signals: (AbortSignal | undefined)[] = [];
    let startPrimary!: () => void;
    let startFallback!: () => void;
    const primaryStarted = new Promise<void>(resolve => { startPrimary = resolve; });
    const fallbackStarted = new Promise<void>(resolve => { startFallback = resolve; });
    vi.stubGlobal(
      "fetch",
      vi.fn((_input: string | URL | Request, init?: RequestInit) => {
        const signal = init?.signal ?? undefined;
        signals.push(signal);
        if (signals.length === 1) startPrimary();
        else startFallback();
        return new Promise((_, reject) => signal?.addEventListener("abort", () => reject(signal.reason), { once: true }));
      }),
    );

    const pending = GET(get("lat=35.68&lon=139.69&force=1"));
    await primaryStarted;
    primary.abort(new DOMException("Primary deadline exceeded", "TimeoutError"));
    await fallbackStarted;
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
    total.abort(new DOMException("Total deadline exceeded", "TimeoutError"));
    expect((await pending).status).toBe(504);
    expect(signals[1]?.aborted).toBe(true);
    expect(timeout.mock.calls.map(([ms]) => ms)).toEqual([12000, 7000]);
  });
});
