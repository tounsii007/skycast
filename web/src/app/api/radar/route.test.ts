import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/radar — same-origin proxy for the RainViewer weather-maps metadata. No
// params; the upstream JSON (frame paths) is returned verbatim with a short cache.

const RADAR_URL = "api.rainviewer.com";

function req(): Request {
  return new Request("http://test/api/radar");
}

describe("GET /api/radar", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the RainViewer metadata verbatim with a 60s cache", async () => {
    const upstream = { version: "2.0", radar: { past: [{ time: 1, path: "/v2/radar/1" }] } };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return new Response(JSON.stringify(upstream), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );

    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=60, s-maxage=60");
    expect(calledUrl).toContain(RADAR_URL);
    // The browser never sees the upstream URL in the body.
    expect(await GET(req()).then((r) => r.text())).not.toContain(RADAR_URL);
  });

  it("passes a 429 through", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("rate", { status: 429, headers: { "retry-after": "30" } })),
    );
    const res = await GET(req());
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("30");
  });

  it("maps an upstream failure to a 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(req())).status).toBe(502);
  });
});
