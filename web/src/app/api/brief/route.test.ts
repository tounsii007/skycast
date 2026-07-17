import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearKvMem } from "@/lib/server/kv-cache";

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
