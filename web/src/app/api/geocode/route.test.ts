import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/geocode?q&lang — same-origin proxy for Open-Meteo geocoding search. The
// query is length-validated (2..120) and the lang is sanitised before any
// upstream work; the upstream JSON is returned verbatim.

const GEO_URL = "geocoding-api.open-meteo.com";

function get(qs: string): Request {
  return new Request(`http://test/api/geocode?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/geocode", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream search JSON verbatim with a 1h cache", async () => {
    const upstream = { results: [{ id: 1, name: "Vienna", latitude: 48.2, longitude: 16.37 }] };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("q=Vienna&lang=de"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=3600");
    expect(calledUrl).toContain(GEO_URL);
    expect(calledUrl).toContain("name=Vienna");
    expect(calledUrl).toContain("language=de");
    // The browser must never see the upstream URL.
    const body = await GET(get("q=Vienna")).then((r) => r.text());
    expect(body).not.toContain(GEO_URL);
  });

  it("URL-encodes the query so it can't break out of the upstream param", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("q=" + encodeURIComponent("São Paulo&count=999")));
    expect(calledUrl).toContain("name=S%C3%A3o%20Paulo%26count%3D999");
    // The injected count param is encoded into the name value, not a real param.
    expect(calledUrl).toContain("count=10");
    expect(calledUrl).not.toContain("count=999");
  });

  it("returns 400 query_too_short for a < 2-char query", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("q=a"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_short" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 query_too_short when q is missing", async () => {
    vi.stubGlobal("fetch", vi.fn());
    const res = await GET(get("lang=de"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_short" });
  });

  it("returns 400 query_too_long beyond the 120-char cap (CWE-1284)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("q=" + "x".repeat(121)));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_long" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await GET(get("q=Vienna"))).status).toBe(429);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(get("q=Vienna"))).status).toBe(502);
  });
});
