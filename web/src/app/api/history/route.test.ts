import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearUpstreamCache } from "../_upstream";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/history?lat&lon&days — recent past via Open-Meteo past_days. Backend UseCase
// + input-validation regression (clampDays window, fixed var set). fetch stubbed.
function get(qs: string): Request {
  return new Request(`http://test/api/history?${qs}`);
}
function ok(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
}
function captureUrl(): { url: () => string } {
  let u = "";
  vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { u = String(i); return ok({ daily: {} }); }));
  return { url: () => u };
}

describe("GET /api/history", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    __clearUpstreamCache();
  });

  it("proxies the past-days forecast with a 15m cache + the fixed daily var set", async () => {
    const cap = captureUrl();
    const res = await GET(get("lat=48.2&lon=16.37"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900");
    expect(cap.url()).toContain("/v1/forecast");
    expect(cap.url()).toContain("temperature_2m_max");
    expect(cap.url()).toContain("past_days=29"); // default window
    expect(cap.url()).toContain("forecast_days=1");
  });

  it("clamps the days window to 14..30 (default 30)", async () => {
    let cap = captureUrl();
    await GET(get("lat=1&lon=2&days=5")); // below floor
    expect(cap.url()).toContain("past_days=13");
    __clearUpstreamCache();
    cap = captureUrl();
    await GET(get("lat=3&lon=4&days=100")); // above ceiling
    expect(cap.url()).toContain("past_days=29");
    __clearUpstreamCache();
    cap = captureUrl();
    await GET(get("lat=5&lon=6&days=21")); // in range
    expect(cap.url()).toContain("past_days=20");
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
});
