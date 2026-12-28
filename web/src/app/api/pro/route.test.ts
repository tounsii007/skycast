import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearKvMem } from "@/lib/server/kv-cache";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// The coord cache (coordCached) memoizes by rounded lat/lon; these cases reuse the same coords with
// DIFFERENT mocked upstreams, so clear it between cases or the first response leaks to the rest.
beforeEach(() => __clearKvMem());

// /api/pro — same-origin proxy for the Pro board's Open-Meteo forecast. It uses a
// distinct (solar / wind / agri / aviation) variable set, validates+clamps the
// coords, forwards a FIXED upstream query the client can't tamper with, and maps
// upstream failures to clean statuses via the shared proxyJson helper:
//   bad coords → 400, upstream 429 → 429 (passthrough), upstream 5xx/net → 502.

function get(params: Record<string, string>): Request {
  const u = new URL("http://test/api/pro");
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  return new Request(u);
}

function upstream(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/pro", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream payload verbatim with a 60s cache header", async () => {
    const payload = { latitude: 48.2, longitude: 16.37, current: { temperature_2m: 18 }, hourly: {} };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstream(payload);
      }),
    );

    const res = await GET(get({ lat: "48.2", lon: "16.37" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(payload);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");

    // Hits the Open-Meteo forecast origin with the coords forwarded.
    expect(calledUrl).toContain("api.open-meteo.com/v1/forecast");
    expect(calledUrl).toContain("latitude=48.2");
    expect(calledUrl).toContain("longitude=16.37");
  });

  it("forwards the FIXED pro variable set (solar / wind / agri / aviation)", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstream({});
      }),
    );
    await GET(get({ lat: "0", lon: "0" }));
    // A few signature variables that identify the pro query.
    expect(calledUrl).toContain("shortwave_radiation");
    expect(calledUrl).toContain("wind_speed_120m");
    expect(calledUrl).toContain("et0_fao_evapotranspiration");
    expect(calledUrl).toContain("cape");
    expect(calledUrl).toContain("forecast_days=2");
    expect(calledUrl).toContain("timezone=auto");
  });

  it("clamps out-of-range coordinates before forwarding", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstream({});
      }),
    );
    await GET(get({ lat: "999", lon: "-999" }));
    expect(calledUrl).toContain("latitude=90");
    expect(calledUrl).toContain("longitude=-180");
  });

  it("returns 400 bad_coords for missing or non-numeric coords (no upstream call)", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);

    const missing = await GET(get({}));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ error: "bad_coords" });

    expect((await GET(get({ lat: "abc", lon: "10" }))).status).toBe(400);
    expect((await GET(get({ lat: "10", lon: "" }))).status).toBe(400);

    expect(f).not.toHaveBeenCalled();
  });

  it("passes an upstream 429 through (so the client's backoff kicks in)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("rate", { status: 429, headers: { "retry-after": "30" } })),
    );
    const res = await GET(get({ lat: "10", lon: "10" }));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("30");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("maps an upstream 5xx to 502 upstream_error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("boom", { status: 500 })));
    const res = await GET(get({ lat: "10", lon: "10" }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream_error" });
  });

  it("maps a network failure to 502 upstream_unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("ECONNREFUSED"))));
    const res = await GET(get({ lat: "10", lon: "10" }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream_unreachable" });
  });
});
