import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/revgeo?lat&lon&lang — same-origin proxy for BigDataCloud reverse-geocode.
// Upstream JSON returned verbatim; the lang param is validated by safeLang.

const REVGEO_URL = "api.bigdatacloud.net";

function get(qs: string): Request {
  return new Request(`http://test/api/revgeo?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/revgeo", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream reverse-geocode JSON verbatim with a 1h cache", async () => {
    const upstream = { city: "Vienna", countryName: "Austria" };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("lat=48.2&lon=16.37&lang=de"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=3600");
    expect(calledUrl).toContain(REVGEO_URL);
    expect(calledUrl).toContain("localityLanguage=de");
  });

  it("sanitises a bogus lang to 'en' before reaching upstream (injection guard)", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("lat=1&lon=2&lang=" + encodeURIComponent("xx&inject=1")));
    expect(calledUrl).toContain("localityLanguage=en");
    expect(calledUrl).not.toContain("inject=1");
  });

  it("returns 400 bad_coords for missing coordinates", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("lang=de"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await GET(get("lat=1&lon=2"))).status).toBe(429);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 502 })));
    expect((await GET(get("lat=1&lon=2"))).status).toBe(502);
  });

  it("coarsens full-precision coordinates server-side (~3 decimals) before reaching upstream", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("lat=50.8113891&lon=8.7781007&lang=de"));
    // Defense-in-depth privacy: full GPS precision must never leak to BigDataCloud,
    // even if a raw caller skips the client-side coarsening.
    expect(calledUrl).toContain("latitude=50.811");
    expect(calledUrl).toContain("longitude=8.778");
    expect(calledUrl).not.toContain("50.8113891");
    expect(calledUrl).not.toContain("8.7781007");
  });

  it("clamps out-of-range coordinates and still forwards them (coarsened, never raw)", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("lat=999&lon=-999&lang=en"));
    expect(calledUrl).toContain("latitude=90");
    expect(calledUrl).toContain("longitude=-180");
  });
});
