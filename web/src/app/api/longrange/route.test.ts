import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearUpstreamCache } from "../_upstream";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/longrange?lat&lon — same-origin proxy for the Open-Meteo 16-day daily spine.
// Backend UseCase + input-validation regression. fetch is stubbed (no real network).
function get(qs: string): Request {
  return new Request(`http://test/api/longrange?${qs}`);
}
function ok(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
}

describe("GET /api/longrange", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    __clearUpstreamCache();
  });

  it("proxies the upstream 16-day forecast with a 30m cache", async () => {
    let calledUrl = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { calledUrl = String(i); return ok({ daily: {} }); }));
    const res = await GET(get("lat=40.71&lon=-74.0"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=1800, s-maxage=1800");
    expect(calledUrl).toContain("/v1/forecast");
    expect(calledUrl).toContain("latitude=40.71");
    expect(calledUrl).toContain("forecast_days=16");
  });

  it("clamps out-of-range coordinates before forwarding (never raw)", async () => {
    let calledUrl = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { calledUrl = String(i); return ok({}); }));
    await GET(get("lat=999&lon=-999"));
    expect(calledUrl).toContain("latitude=90");
    expect(calledUrl).toContain("longitude=-180");
  });

  it("returns 400 bad_coords for invalid coordinates (no upstream call)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lat=NaN&lon=2"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502 (uncached)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await GET(get("lat=10&lon=20"))).status).toBe(429);
    __clearUpstreamCache();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(get("lat=11&lon=21"))).status).toBe(502);
  });
});
