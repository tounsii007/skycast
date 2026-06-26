// The INDEXABLE set of /compare/<a>-vs-<b> pages. The compare space is combinatorial
// (N²), so we index a BOUNDED, high-value slice: every unordered pair among the world's
// most-searched cities (megacities + major capitals). Each is a real, live-data, useful
// comparison ("Paris vs London weather") with genuine search demand — not a thin doorway.
//
// Rules that keep this clean for SEO:
//  • bare city slugs, deduped so each slug is unique (resolveCityServer maps a bare slug
//    to the most-populous city of that name) — no ambiguous tokens.
//  • CANONICAL alphabetical ordering (a < b) so only ONE URL exists per pair; the reverse
//    b-vs-a stays noindex (handled by the page) → no duplicate content.
//  • the established showcase pairs are kept verbatim (they may already rank); generation
//    skips any pair whose two cities equal a showcase pair, so there is never a duplicate.
import { topWorldCities, citySlug } from "./locations";
import { comparePairSlug } from "@/lib/slug";

// Established, already-known comparison URLs — kept as the canonical form for their pair.
export const SHOWCASE_PAIRS = [
  "london-vs-paris",
  "new-york-city-vs-los-angeles",
  "tokyo-vs-singapore",
  "dubai-vs-doha",
  "barcelona-vs-rome",
];

// Size of the global city pool that gets paired exhaustively. 140 cities → C(140,2) ≈
// 9 730 indexable comparison pages (plus the showcase pairs).
const POOL = 140;

let pairsCache: string[] | null = null;
let pairSet: Set<string> | null = null;

const key = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** The pool's bare city slugs, deduped (highest population wins per slug). */
function poolSlugs(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of topWorldCities(POOL * 3)) {
    const s = citySlug(c);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= POOL) break;
  }
  return out;
}

/** All indexable compare slugs: the showcase pairs first, then every canonical
 *  (alphabetically-ordered) pair of pool cities, skipping any showcase pair. */
export function comparePairSlugs(): string[] {
  if (pairsCache) return pairsCache;
  const slugs = poolSlugs();
  const skip = new Set<string>();
  const out: string[] = [];
  for (const p of SHOWCASE_PAIRS) {
    out.push(p);
    const [a, b] = p.split("-vs-");
    if (a && b) skip.add(key(a, b));
  }
  for (let i = 0; i < slugs.length; i++) {
    for (let j = i + 1; j < slugs.length; j++) {
      const a = slugs[i];
      const b = slugs[j];
      const k = key(a, b);
      if (skip.has(k)) continue;
      skip.add(k);
      out.push(comparePairSlug(a, b));
    }
  }
  pairsCache = out;
  return out;
}

/** Is this compare slug part of the indexable set (→ allow indexing + in the sitemap)? */
export function isIndexableComparePair(slug: string): boolean {
  if (!pairSet) pairSet = new Set(comparePairSlugs());
  return pairSet.has(slug);
}
