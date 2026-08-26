// One deterministic string hash for the SEO layer.
//
// Several places need "pick a variant / a slice for THIS page, and pick the same one on every
// crawl": the comparison geometry paragraph rotates its template, the continent suggestion block
// rotates its window, the holiday strip samples its pairs. Each had grown its own copy of the
// same djb2-ish loop, which is how two of them ended up seeded from something that was NOT
// per-page — the holiday strip drew from a clock bucket alone, so all 123 sampled comparison
// pages served the identical 20 links.
//
// Deliberately NOT a cryptographic hash: it must be cheap, synchronous, dependency-free and
// identical on the server and in the browser (the compare view hydrates), and nothing here is a
// security decision.
//
// `>>> 0` after each step keeps the value an unsigned 32-bit int, so the result is safe to use
// with `%` and never goes negative — a negative modulo is what turns a "pick a variant" into an
// out-of-bounds `undefined`.
const FNV_LIKE_MULTIPLIER = 31;

/** Stable unsigned 32-bit hash of the given parts, joined with a separator they cannot contain. */
export function stableHash(...parts: string[]): number {
  const s = parts.join("|");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * FNV_LIKE_MULTIPLIER + s.charCodeAt(i)) >>> 0;
  return h;
}
