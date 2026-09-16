import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

/**
 * The ISR entry codec — the shape Next 16 hands us has to come back EXACTLY as it went in, and it
 * has to be small.
 *
 * Measured on the live box (28.08.2026): Redis held 3,144 pages in its 1.5 GB and had evicted
 * 2,200,403 keys for 545,679 hits — an 18 % hit rate, i.e. four out of five requests paid for a
 * cold render. The cause was not the cache size but the encoding: `JSON.stringify` runs
 * Buffer.prototype.toJSON before any replacer, so every payload byte became a decimal number with a
 * comma. The live entry of /el/weather/bangladesh/jessore was 6,144 KB in Redis for a 729 KB page.
 *
 * These tests pin both halves: the round-trip (including the segmentData Map, whose loss produced a
 * 500 on every ?_rsc= request once before) and the size, so nobody reintroduces the blow-up.
 */
const require_ = createRequire(import.meta.url);
const { __codec } = require_("../../cache-handler.cjs") as {
  __codec: {
    pack: (v: unknown) => unknown;
    unpack: (v: unknown) => unknown;
    encode: (entry: unknown) => Promise<Buffer>;
    decode: (buf: Buffer) => Promise<unknown>;
  };
};

/** An entry shaped like Next 16's APP_PAGE cache entry, with a payload big enough to measure. */
function sampleEntry(bytes = 400_000) {
  const html = Buffer.from("<!doctype html><html><body>" + "weather in a city ".repeat(bytes / 18) + "</body></html>");
  const rsc = Buffer.from(html.subarray(0, Math.floor(html.length * 0.9)));
  return {
    value: {
      kind: "APP_PAGE",
      html,
      rscData: rsc,
      segmentData: new Map<string, Buffer>([["/", rsc.subarray(0, 5000)], ["/_tree", rsc.subarray(0, 900)]]),
      headers: { "x-nextjs-cache": "HIT" },
      status: 200,
    },
    lastModified: 1_756_000_000_000,
    tags: ["city", "weather"],
  };
}

describe("ISR cache codec", () => {
  it("returns Buffers as Buffers, with identical bytes", async () => {
    const entry = sampleEntry();
    const back = (await __codec.decode(await __codec.encode(entry))) as ReturnType<typeof sampleEntry>;
    expect(Buffer.isBuffer(back.value.html)).toBe(true);
    expect(back.value.html.equals(entry.value.html)).toBe(true);
    expect(back.value.rscData.equals(entry.value.rscData)).toBe(true);
  });

  it("keeps segmentData a real Map — a plain object 500s every ?_rsc= request", async () => {
    const entry = sampleEntry();
    const back = (await __codec.decode(await __codec.encode(entry))) as ReturnType<typeof sampleEntry>;
    expect(back.value.segmentData).toBeInstanceOf(Map);
    expect(Buffer.isBuffer(back.value.segmentData.get("/"))).toBe(true);
    expect(back.value.segmentData.get("/")!.equals(entry.value.segmentData.get("/")!)).toBe(true);
  });

  it("preserves the plain fields the handler itself relies on", async () => {
    const entry = sampleEntry();
    const back = (await __codec.decode(await __codec.encode(entry))) as ReturnType<typeof sampleEntry>;
    expect(back.lastModified).toBe(entry.lastModified);
    expect(back.tags).toEqual(entry.tags);
    expect(back.value.status).toBe(200);
    expect(back.value.headers).toEqual({ "x-nextjs-cache": "HIT" });
  });

  it("stores the entry SMALLER than its payload, not four times bigger", async () => {
    const entry = sampleEntry();
    const payload = entry.value.html.length + entry.value.rscData.length;
    const stored = (await __codec.encode(entry)).length;
    // The old encoding produced ~3.5× the payload. Compressed base64 lands well under 1×; the
    // threshold is deliberately loose so the test pins the CLASS of regression, not a ratio.
    expect(stored).toBeLessThan(payload);
    expect(stored * 4).toBeLessThan(payload); // measured on real pages: ~0.34× of payload
  });

  it("never lets Buffer.toJSON produce a number array", () => {
    const packed = JSON.stringify(__codec.pack({ b: Buffer.from("hello") }));
    expect(packed).toContain("__t");
    expect(packed).not.toContain('"type":"Buffer"');
    expect(packed).not.toMatch(/\[\d+,\d+/); // the old shape: [104,101,108,...]
  });

  it("still reads entries written by the pre-gzip handler", async () => {
    // Exactly what the old encode() produced: plain UTF-8 JSON with Buffer number arrays and the
    // Map marker. Those entries are still in Redis under the same keys.
    const legacy = Buffer.from(
      JSON.stringify({
        value: {
          html: { type: "Buffer", data: [...Buffer.from("<html>legacy</html>")] },
          segmentData: { __t: "Map", e: [["/", { type: "Buffer", data: [...Buffer.from("rsc")] }]] },
        },
        lastModified: 42,
        tags: [],
      }),
      "utf8",
    );
    const back = (await __codec.decode(legacy)) as { value: { html: Buffer; segmentData: Map<string, Buffer> }; lastModified: number };
    expect(back.value.html.toString()).toBe("<html>legacy</html>");
    expect(back.value.segmentData).toBeInstanceOf(Map);
    expect(back.value.segmentData.get("/")!.toString()).toBe("rsc");
    expect(back.lastModified).toBe(42);
  });

  it("keeps a Date as its ISO string, the way JSON.stringify did", () => {
    expect(__codec.pack({ d: new Date("2026-08-28T12:00:00.000Z") })).toEqual({ d: "2026-08-28T12:00:00.000Z" });
  });

  it("round-trips a Set", async () => {
    const back = (await __codec.decode(await __codec.encode({ s: new Set(["a", "b"]) }))) as { s: Set<string> };
    expect(back.s).toBeInstanceOf(Set);
    expect([...back.s]).toEqual(["a", "b"]);
  });

  it("writes format 2 (WVB2 + brotli) and still reads format-1 gzip entries", async () => {
    const entry = sampleEntry();
    const v2 = await __codec.encode(entry);
    expect(v2.subarray(0, 4).toString("latin1")).toBe("WVB2");
    const { gzipSync } = await import("node:zlib");
    const v1 = gzipSync(JSON.stringify(__codec.pack(entry)), { level: 1 });
    const back = (await __codec.decode(v1)) as ReturnType<typeof sampleEntry>;
    expect(back.value.html.equals(entry.value.html)).toBe(true);
    expect(back.value.segmentData.get("/_tree")!.equals(entry.value.segmentData.get("/_tree")!)).toBe(true);
  });

  it("sees the flight payload repeated across html, rscData and segments (brotli window, not gzip's 32 KB)", async () => {
    // Non-repetitive text, so only the CROSS-field repeat can be exploited.
    let t = "";
    for (let i = 0; t.length < 300_000; i++) t += `{"h":${i},"temp":${(i * 7.31) % 40},"code":${(i * 13) % 99}},`;
    const rsc = Buffer.from(t);
    const html = Buffer.from("<html><body>" + t + "</body></html>");
    const entry = { value: { kind: "APP_PAGE", html, rscData: rsc, segmentData: new Map([["/", rsc]]) } };
    const { gzipSync } = await import("node:zlib");
    const v1 = gzipSync(JSON.stringify(__codec.pack(entry)), { level: 1 }).length;
    const v2 = (await __codec.encode(entry)).length;
    expect(v2 * 2).toBeLessThan(v1);
  });
});
