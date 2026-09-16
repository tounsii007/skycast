import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import { GET } from "./route";

// /api/tiles/radar/<provider>/<time>/<z>/<x>/<y>.png — validated WMS proxy for the national radars.

const NOW = Date.parse("2026-09-16T22:14:00Z");
const call = (path: string) =>
  GET(new Request(`http://test/api/tiles/${path}`), { params: Promise.resolve({ path: path.split("/") }) });

async function png(rgba: number[]): Promise<Buffer> {
  const px = Buffer.alloc(4 * 4);
  for (let i = 0; i < 4; i++) px.set(i < 2 ? rgba : [0, 153, 52, 255], i * 4);
  return sharp(px, { raw: { width: 2, height: 2, channels: 4 } }).png().toBuffer();
}

describe("radar tile proxy", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("404s invalid requests without touching the network", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    for (const p of [
      "radar/knmi/20260916T2210Z/7/68/41.png",
      "radar/dwd/20260916T2212Z/7/68/41.png",
      "radar/dwd/20260916T1000Z/7/68/41.png",
      "radar/dwd/20260916T2210Z/14/8800/5372.png",
      "radar/dwd/20260916T2210Z/7/5/41.png",
      "radar/dwd/20260916T2210Z/7/68/41.jpg",
    ]) {
      expect((await call(p)).status, p).toBe(404);
    }
    expect(f).not.toHaveBeenCalled();
  });

  it("streams a DWD tile with the grey no-coverage mask made transparent, cached immutable", async () => {
    let url = "";
    const upstream = await png([126, 126, 126, 77]);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        url = String(input);
        return new Response(new Uint8Array(upstream), { status: 200, headers: { "content-type": "image/png" } });
      }),
    );
    const res = await call("radar/dwd/20260916T2210Z/7/68/41.png");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("cache-control")).toContain("immutable");
    expect(url).toContain("https://maps.dwd.de/geoserver/dwd/wms?");
    const { data } = await sharp(Buffer.from(await res.arrayBuffer())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect([...data.subarray(0, 4)]).toEqual([0, 0, 0, 0]); // mask cleared
    expect([...data.subarray(8, 12)]).toEqual([0, 153, 52, 255]); // radar echo kept
  });

  it("serves a short-lived transparent tile when the service fails or answers XML", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<ServiceExceptionReport/>", { status: 200, headers: { "content-type": "text/xml" } })));
    const res = await call("radar/fmi/20260916T2210Z/7/72/36.png");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("cache-control")).toBe("public, max-age=60, s-maxage=60");
  });
});
