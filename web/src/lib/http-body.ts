// Dependency-free request-body helper shared by the public write/beacon routes.
// Kept standalone (no server-only, no ioredis) so light routes like the analytics
// beacon can bound their body without pulling the paid-guard's Redis client in.

/**
 * Stream a request body with a hard byte cap, returning the text or null if the cap
 * is exceeded. Closes the Content-Length-only gap: a chunked request omits
 * Content-Length, so a header check alone is skipped and an unbounded body would
 * otherwise stream fully into memory. Never throws on a well-formed stream.
 */
export async function readBodyCapped(req: Request, maxBytes: number): Promise<string | null> {
  const stream = req.body;
  if (!stream) {
    const t = await req.text();
    return new TextEncoder().encode(t).byteLength > maxBytes ? null : t;
  }
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        try {
          await reader.cancel();
        } catch {}
        return null;
      }
      chunks.push(value);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {}
  }
  const dec = new TextDecoder();
  let out = "";
  for (const c of chunks) out += dec.decode(c, { stream: true });
  return out + dec.decode();
}
