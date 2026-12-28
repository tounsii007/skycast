import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearUpstreamCache } from "../_upstream";
import { __clearKvMem } from "@/lib/server/kv-cache";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/severe?lat&lon — same-origin proxy for the Open-Meteo severe-weather slice.
// Backend UseCase + input-validation regression. fetch is stubbed (no real network).
function get(qs: string): Request {
  return new Request(`http://test/api/severe?${qs}`);
}
function ok(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
}

describe("GET /api/severe", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    __clearUpstreamCache();
    __clearKvMem();
  });

  it("proxies the upstream forecast slice with a 60s cache", async () => {
    let calledUrl = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { calledUrl = String(i); return ok({ hourly: {} }); }));
    const res = await GET(get("lat=48.2&lon=16.37"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=60, s-maxage=60");
    expect(calledUrl).toContain("/v1/forecast");
    expect(calledUrl).toContain("latitude=48.2");
    expect(calledUrl).toContain("forecast_days=2");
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
    const res = await GET(get("lat=abc&lon=2"));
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

  it("keeps a credential failure distinguishable and avoids retrying it for another place", async () => {
    const fetchMock = vi.fn(async () => Response.json({ error: "upstream_configuration" }, {
      status: 503, headers: { "x-upstream-failure": "configuration", "x-upstream-status": "400" },
    })).mockResolvedValueOnce(ok({ hourly: { time: ["2026-12-03T08:00"] } }));
    vi.stubGlobal("fetch", fetchMock);
    const request = "lat=31&lon=32&force=1";
    expect((await GET(get(request))).status).toBe(200);
    const stale = await GET(get(request));
    expect(stale.headers.get("x-data-source")).toBe("stale");
    expect(stale.headers.get("x-upstream-failure")).toBe("configuration");
    expect(stale.headers.get("x-upstream-status")).toBe("400");
    for (const qs of ["lat=33&lon=34", "lat=35&lon=36"]) {
      const response = await GET(get(qs));
      expect(response.status).toBe(503);
      expect(response.headers.get("x-upstream-failure")).toBe("configuration");
      expect(await response.json()).toEqual({ error: "upstream_configuration" });
    }
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
