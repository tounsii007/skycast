import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearKvMem } from "@/lib/server/kv-cache";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/air?lat&lon — same-origin proxy for Open-Meteo air quality. The browser
// only ever sees the same-origin route; the upstream JSON is returned verbatim.
// fetch is mocked so no real network is touched.

const AIR_URL = "air-quality-api.open-meteo.com";

function get(qs: string): Request {
  return new Request(`http://test/api/air?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/air", () => {
  afterEach(() => { vi.unstubAllGlobals(); __clearKvMem(); });

  it("proxies the upstream air-quality JSON verbatim with a cache header", async () => {
    const upstream = { current: { us_aqi: 42, pm2_5: 7.1 } };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("lat=48.2&lon=16.37"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    // The route hit the air-quality upstream with the (clamped) coordinates.
    expect(calledUrl).toContain(AIR_URL);
    expect(calledUrl).toContain("latitude=48.2");
    expect(calledUrl).toContain("longitude=16.37");
    // The browser-facing response body must NOT leak the upstream URL.
    expect(await GET(get("lat=48.2&lon=16.37")).then((r) => r.text())).not.toContain(AIR_URL);
  });

  it("clamps out-of-range coordinates before calling upstream", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("lat=999&lon=-999"));
    expect(calledUrl).toContain("latitude=90");
    expect(calledUrl).toContain("longitude=-180");
  });

  it("returns 400 bad_coords when lat/lon are missing or non-numeric", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const missing = await GET(get("lon=16.37"));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ error: "bad_coords" });

    const nan = await GET(get("lat=abc&lon=16.37"));
    expect(nan.status).toBe(400);

    // No upstream call is made when validation fails.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through (so the client backs off)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("rate", { status: 429, headers: { "retry-after": "9" } })),
    );
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("9");
  });

  it("maps an upstream 500 to a 502 via the helper", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("boom", { status: 500 })));
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(502);
  });
});
