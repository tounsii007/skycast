import { timingSafeEqual } from "node:crypto";

/** Length-safe constant-time string compare (timingSafeEqual throws on unequal length, so guard
 *  first — the length itself is not the secret). Use for every shared-secret / bearer-token check
 *  so a plain `!==` short-circuit can't leak the token byte-by-byte via response timing. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
