// Dependency-free body reader shared by the public write routes and the weather cache.
// Kept standalone (no server-only, no ioredis) so light routes like the analytics
// beacon can bound their body without pulling the paid-guard's Redis client in.

/**
 * Stream a body with a hard byte cap, returning text or null if the cap is exceeded.
 * The limit applies independently of Content-Length.
 */
export async function readBodyCapped(message: Request | Response, maxBytes: number): Promise<string | null> {
  const stream = message.body;
  if (!stream) return "";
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
        // A cloned response's cancellation can stay pending until the client reads the original.
        void reader.cancel().catch(() => {});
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
