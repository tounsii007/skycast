import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// The MET Norway fallback resolves each destination's real IANA zone via
// timezoneForCoords (dynamically imported by the route); stub the DB lookup.
vi.mock("@/lib/seo/air-cached", () => ({
  timezoneForCoords: async (lat: number) =>
    lat > 39 && lat < 40 ? "Europe/Madrid" : lat > 41 && lat < 41.5 ? "Europe/Lisbon" : undefined,
}));

// /api/briefs (POST) — the BATCHED Open-Meteo "current brief" proxy. The Travel
// Explorer ranks 100+ destinations per category, so this collapses what used to
// be one /api/brief request per city into a SINGLE multi-coordinate upstream
// call. The coord-list body is forwarded to a FIXED variable set (matching the
// single-coordinate /api/brief route), and Open-Meteo's array (or single-object)
// response is returned verbatim so getBriefsForCoords's mapper is unchanged.

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://test/api/briefs", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("POST /api/briefs", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("forwards the coordinate list and returns the upstream ARRAY verbatim", async () => {
    const upstream = [
      { latitude: 38.72, longitude: -9.14, current: { temperature_2m: 21 }, daily: { uv_index_max: [6] } },
      { latitude: 41.39, longitude: 2.17, current: { temperature_2m: 24 }, daily: { uv_index_max: [7] } },
    ];
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await POST(post({ lats: [38.72, 41.39], lons: [-9.14, 2.17] }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");

    // Both coordinates forwarded, formatted to 3 decimals & index-aligned.
    expect(calledUrl).toContain("latitude=38.720,41.390");
    expect(calledUrl).toContain("longitude=-9.140,2.170");
    // The FIXED brief variable set is applied (a client can't inject params).
    expect(calledUrl).toContain("current=temperature_2m");
    expect(calledUrl).toContain("apparent_temperature");
    expect(calledUrl).toContain("daily=uv_index_max");
    expect(calledUrl).toContain("precipitation_probability_max");
    expect(calledUrl).toContain("timezone=auto");
    expect(calledUrl).toContain("forecast_days=1");
  });

  it("clamps out-of-range coordinates before forwarding", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson([]);
      }),
    );
    await POST(post({ lats: [999], lons: [-999] }));
    expect(calledUrl).toContain("latitude=90.000");
    expect(calledUrl).toContain("longitude=-180.000");
  });

  it("returns 400 bad_coords when arrays are missing, empty, or mismatched", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(post({}))).status).toBe(400);
    expect((await POST(post({ lats: [], lons: [] }))).status).toBe(400);
    const mismatch = await POST(post({ lats: [1, 2], lons: [3] }));
    expect(mismatch.status).toBe(400);
    expect(await mismatch.json()).toEqual({ error: "bad_coords" });

    // A non-finite element invalidates the whole list.
    const nonFinite = await POST(post({ lats: [1, "abc"], lons: [3, 4] }));
    expect(nonFinite.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 too_many_coords beyond the 400-coordinate cap (CWE-770)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const big = Array.from({ length: 401 }, (_, i) => i / 1000);
    const res = await POST(post({ lats: big, lons: big }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "too_many_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 bad_request for an unparseable JSON body", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(post("{not json", {}));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_request" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 413 payload_too_large for an oversized content-length", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(post({ lats: [1], lons: [2] }, { "content-length": String(64 * 1024) }));
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ error: "payload_too_large" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await POST(post({ lats: [1], lons: [2] }))).status).toBe(429);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await POST(post({ lats: [1], lons: [2] }))).status).toBe(502);
  });

  it("MET Norway fallback briefs carry the destinations' real IANA zones", async () => {
    const metNo = {
      geometry: { coordinates: [-0.38, 39.47] },
      properties: {
        timeseries: [
          {
            time: "2026-06-14T12:00:00Z",
            data: {
              instant: { details: { air_temperature: 28, relative_humidity: 40, wind_speed: 3 } },
              next_1_hours: { summary: { symbol_code: "clearsky_day" }, details: { precipitation_amount: 0 } },
            },
          },
        ],
      },
    };
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) =>
      String(input).includes("api.met.no")
        ? upstreamJson(metNo)
        : new Response("rate", { status: 429 })));
    // Valencia + Porto: longitude alone estimates UTC / Etc/GMT+1 (an hour off
    // under DST); the fallback must report Europe/Madrid / Europe/Lisbon.
    const res = await POST(post({ lats: [39.47, 41.16], lons: [-0.38, -8.61] }));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-briefs-source")).toBe("metno");
    const body = await res.json();
    expect(body.map((b: { timezone: string }) => b.timezone)).toEqual(["Europe/Madrid", "Europe/Lisbon"]);
  });

  it("reports MET Norway's cooldown when Open-Meteo is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) =>
      String(input).includes("api.met.no")
        ? upstreamJson({ error: "provider_cooling_down" }, 429, { "retry-after": "120" })
        : upstreamJson({ error: "upstream_unreachable" }, 502)));
    const res = await POST(post({ lats: [9], lons: [10] }));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("120");
  });
});
