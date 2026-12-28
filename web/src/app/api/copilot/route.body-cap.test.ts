import { describe, it, expect } from "vitest";
import { readBodyCapped } from "@/lib/http-body";

// Security regression (CWE-770/1284): the request-body size cap must hold even when
// content-length is missing or forged (chunked / streamed bodies), where the header
// check `Number(null) === 0` would otherwise pass. readBodyCapped streams with a
// running byte cap and returns null past the limit.

function streamOf(str: string): Request {
  const bytes = new TextEncoder().encode(str);
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      c.enqueue(bytes);
      c.close();
    },
  });
  // A stream body has no content-length; undici requires `duplex: "half"`.
  const init = { method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half" } as unknown as RequestInit;
  return new Request("http://test/api/copilot", init);
}

describe("readBodyCapped", () => {
  it("returns the full text for a streamed body within the cap", async () => {
    const text = await readBodyCapped(streamOf("hello world"), 1024);
    expect(text).toBe("hello world");
  });

  it("returns null for a streamed body that exceeds the cap (no/forged content-length)", async () => {
    const big = "x".repeat(40 * 1024);
    expect(await readBodyCapped(streamOf(big), 32 * 1024)).toBeNull();
  });

  it("preserves multibyte content exactly when under the cap", async () => {
    const s = "Grüße — Wetterübersicht — 北京 — ☀️";
    expect(await readBodyCapped(streamOf(s), 1024)).toBe(s);
  });

  it("counts BYTES not chars: a short multibyte string can still exceed a small byte cap", async () => {
    // 10 emoji ≈ 40 bytes but only ~20 UTF-16 units / fewer code points.
    const emoji = "☀️".repeat(20);
    const bytes = new TextEncoder().encode(emoji).byteLength;
    expect(bytes).toBeGreaterThan(20);
    expect(await readBodyCapped(streamOf(emoji), 16)).toBeNull();
  });
});
