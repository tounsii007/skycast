import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearKvMem } from "@/lib/server/kv-cache";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// The coord cache (coordCached) memoizes by rounded lat/lon; these cases reuse the same coords with
// DIFFERENT mocked upstreams, so clear it between cases or the first response leaks to the rest.
beforeEach(() => __clearKvMem());

// /api/brief?lat&lon — same-origin proxy for the Open-Meteo "current brief"
// (travel ranking + map point-inspector). Open-Meteo JSON is returned verbatim;
// when Open-Meteo is down/throttled the route falls back to a REAL second
// provider (MET Norway), mapped into the same shape, with
// x-forecast-source: open-meteo | metno. fetch is mocked so no network is hit.

const FORECAST_URL = "api.open-meteo.com/v1/forecast";
const OM_HOST = FORECAST_URL;
const METNO_HOST = "api.met.no";

function get(qs: string): Request {
  return new Request(`http://test/api/brief?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

// A minimal met.no compact timeseries the fallback mapper can consume.
const metnoPayload = {
  geometry: { coordinates: [13.4, 52.52] },
  properties: {
    timeseries: [
      {
        time: "2026-06-14T12:00:00Z",
        data: {
          instant: {
            details: {
              air_temperature: 11,
              relative_humidity: 65,
              wind_speed: 4,
              wind_from_direction: 180,
              air_pressure_at_sea_level: 1011,
              cloud_area_fraction: 40,
            },
          },
          next_1_hours: {
            summary: { symbol_code: "partlycloudy_day" }, // → WMO 2
            details: { precipitation_amount: 0 },
          },
        },
      },
    ],
  },
};

describe("GET /api/brief — Open-Meteo primary path", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream brief JSON verbatim with a cache header", async () => {
    const upstream = {
      current: { temperature_2m: 18, weather_code: 2, is_day: 1 },
      daily: { uv_index_max: [6], precipitation_probability_max: [10] },
    };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("lat=52.52&lon=13.4"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    expect(res.headers.get("x-forecast-source")).toBe("open-meteo");
    expect(calledUrl).toContain(FORECAST_URL);
    expect(calledUrl).toContain("latitude=52.52");
    expect(calledUrl).toContain("forecast_days=1");
    // The hour now falls in and the next, for the blended current values (lib/forecast-blend).
    expect(calledUrl).toContain("&hourly=temperature_2m,apparent_temperature,wind_speed_10m,relative_humidity_2m,cloud_cover&forecast_hours=2");
  });

  // Open-Meteo's `current` is best_match alone even with `&models=…`. A live Munich response of
  // 16.09.2026, 13:45: best_match 25.2 °C, the five models 24.7 °C at 13:00 and 23.94 °C at 14:00.
  it("blends the current values from the hour now falls in, then drops the hours fetched for that", async () => {
    const upstream = {
      current: { time: "2026-09-16T13:45", interval: 900, temperature_2m: 25.2, weather_code: 3, is_day: 1 },
      hourly: {
        time: ["2026-09-16T13:00", "2026-09-16T14:00"],
        temperature_2m_best_match: [26.2, 24.9],
        temperature_2m_ecmwf_ifs025: [21.3, 20],
        temperature_2m_icon_seamless: [26.2, 24.9],
        temperature_2m_gfs_seamless: [24.3, 24.6],
        temperature_2m_gem_seamless: [25.5, 25.3],
      },
      daily: {
        time: ["2026-09-16"],
        temperature_2m_max_best_match: [26.2],
        temperature_2m_max_ecmwf_ifs025: [23.2],
        temperature_2m_max_icon_seamless: [26.2],
        temperature_2m_max_gfs_seamless: [24.6],
        temperature_2m_max_gem_seamless: [25.5],
      },
    };
    vi.stubGlobal("fetch", vi.fn(async () => upstreamJson(upstream)));

    const res = await GET(get("lat=48.14&lon=11.58"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { current: Record<string, number>; daily: Record<string, number[]>; hourly?: unknown };
    expect(body.current.temperature_2m).toBeCloseTo(24.13, 2); // three quarters of the way to 14:00, not 25.2
    expect(body.current.weather_code).toBe(3);
    expect(body.daily.temperature_2m_max[0]).toBeCloseTo(25.14, 2);
    expect(body.hourly).toBeUndefined(); // the brief keeps its current + daily shape
  });

  it("returns 400 bad_coords for missing/invalid coordinates", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const bad = await GET(get("lat=&lon="));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

});

describe("GET /api/brief — MET Norway fallback", () => {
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
          return upstreamJson(metnoPayload);
        }
        return upstreamJson({}, 404);
      }),
    );

    const res = await GET(get("lat=52.52&lon=13.4"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    expect(omCalls).toBe(1);
    expect(metnoCalls).toBe(1);

    // The body is met.no MAPPED into the Open-Meteo shape getCurrentBrief reads
    // (current.* + daily.*[0]).
    const body = (await res.json()) as {
      current: Record<string, unknown>;
      daily: Record<string, unknown[]>;
    };
    expect(body.current.weather_code).toBe(2); // partlycloudy_day → WMO 2
    expect(body.current.temperature_2m).toBe(11);
    expect(body.daily.temperature_2m_max.length).toBeGreaterThan(0);
  });

  it("falls back to met.no when Open-Meteo returns a 5xx", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) return new Response("boom", { status: 503 });
        if (u.includes(METNO_HOST)) return upstreamJson(metnoPayload);
        return upstreamJson({}, 404);
      }),
    );
    const res = await GET(get("lat=52.52&lon=13.4"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("falls back to met.no when Open-Meteo throttles with a 429", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) return new Response("rate", { status: 429 });
        if (u.includes(METNO_HOST)) return upstreamJson(metnoPayload);
        return upstreamJson({}, 404);
      }),
    );
    const res = await GET(get("lat=52.52&lon=13.4"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-forecast-source")).toBe("metno");
  });

  it("surfaces the Open-Meteo 429 (with Retry-After) when BOTH providers fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) {
          return new Response("rate", { status: 429, headers: { "retry-after": "5" } });
        }
        if (u.includes(METNO_HOST)) return new Response("metno down", { status: 500 });
        return upstreamJson({}, 404);
      }),
    );
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("5");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("returns 502 when Open-Meteo network-fails AND met.no also fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const u = String(input);
        if (u.includes(OM_HOST)) throw new TypeError("network down");
        if (u.includes(METNO_HOST)) return new Response("metno err", { status: 500 });
        return upstreamJson({}, 404);
      }),
    );
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream_unreachable" });
  });
});
