import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/marine?lat&lon — same-origin proxy for Open-Meteo marine (wave height/
// direction/period). Upstream JSON returned verbatim.

const MARINE_URL = "marine-api.open-meteo.com";

function get(qs: string): Request {
  return new Request(`http://test/api/marine?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/marine", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream marine JSON verbatim with a cache header", async () => {
    const upstream = { current: { wave_height: 1.2, wave_direction: 210, wave_period: 6.5 } };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("lat=43.3&lon=5.4"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");
    expect(calledUrl).toContain(MARINE_URL);
    expect(calledUrl).toContain("wave_height");
  });

  it("returns 400 bad_coords for invalid coordinates", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lat=NaN&lon=5"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(429);
  });

  it("maps an upstream failure to a 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    const res = await GET(get("lat=1&lon=2"));
    expect(res.status).toBe(502);
  });
});
