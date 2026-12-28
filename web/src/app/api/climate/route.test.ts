import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearUpstreamCache } from "../_upstream";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/climate?lat&lon&start&end&set — ERA5 archive proxy. Backend UseCase +
// input-validation regression (date-range guard, fixed var set). fetch stubbed.
function get(qs: string): Request {
  return new Request(`http://test/api/climate?${qs}`);
}
function ok(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
}

describe("GET /api/climate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    __clearUpstreamCache();
  });

  it("caches a COMPLETED (immutable) date range for months + passes the validated range", async () => {
    let calledUrl = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { calledUrl = String(i); return ok({ daily: {} }); }));
    const res = await GET(get("lat=48.2&lon=16.37&start=2000-01-01&end=2010-12-31"));
    expect(res.status).toBe(200);
    // end well in the past → finished ERA5 → 90-day immutable cache (records/normals/trend).
    expect(res.headers.get("cache-control")).toBe("public, max-age=7776000, s-maxage=7776000, immutable");
    expect(calledUrl).toContain("archive");
    expect(calledUrl).toContain("start_date=2000-01-01");
    expect(calledUrl).toContain("end_date=2010-12-31");
  });

  it("caches a RECENT range (end within the last week) only 24h — it may still backfill", async () => {
    const today = new Date().toISOString().slice(0, 10);
    vi.stubGlobal("fetch", vi.fn(async () => ok({ daily: {} })));
    const res = await GET(get(`lat=48.2&lon=16.37&start=2024-01-01&end=${today}`));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=86400, s-maxage=86400");
  });

  it("returns 400 bad_coords for invalid coordinates (no upstream call)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lat=abc&lon=2&start=2000-01-01&end=2001-01-01"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a malformed date, an out-of-range date, and a reversed range (400 bad_range, no fetch)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    // Wrong format.
    expect((await GET(get("lat=1&lon=2&start=2000/01/01&end=2001-01-01"))).status).toBe(400);
    // Before the ERA5 archive start (1940).
    expect((await GET(get("lat=1&lon=2&start=1800-01-01&end=1900-01-01"))).status).toBe(400);
    // start after end.
    expect((await GET(get("lat=1&lon=2&start=2010-01-01&end=2000-01-01"))).status).toBe(400);
    // Missing dates.
    expect((await GET(get("lat=1&lon=2"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502 (uncached)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await GET(get("lat=10&lon=20&start=2000-01-01&end=2001-01-01"))).status).toBe(429);
    __clearUpstreamCache();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(get("lat=11&lon=21&start=2000-01-01&end=2001-01-01"))).status).toBe(502);
  });
});
