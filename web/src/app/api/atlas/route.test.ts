import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/atlas — same-origin proxy for the world-atlas countries TopoJSON (jsDelivr
// CDN). No params; the upstream JSON is returned verbatim with a HARD immutable
// cache (the file is a versioned static asset).

const ATLAS_URL = "cdn.jsdelivr.net";

function req(): Request {
  return new Request("http://test/api/atlas");
}

describe("GET /api/atlas", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the TopoJSON verbatim with a 1-day immutable cache", async () => {
    const upstream = { type: "Topology", objects: { countries: {} } };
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
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=86400, s-maxage=86400, immutable",
    );
    expect(calledUrl).toContain(ATLAS_URL);
    expect(await GET(req()).then((r) => r.text())).not.toContain(ATLAS_URL);
  });

  it("maps an upstream failure to a 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 504 })));
    expect((await GET(req())).status).toBe(502);
  });
});
