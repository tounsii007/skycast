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
import { topWorldCities, citySlug, primaryCityPerCountry } from "./locations";
import { comparePairSlug } from "@/lib/slug";
import type { City } from "@/lib/world-cities";

// Established, already-known comparison URLs — kept as the canonical form for their pair.
export const SHOWCASE_PAIRS = [
  "london-vs-paris",
  "new-york-city-vs-los-angeles",
  "tokyo-vs-singapore",
  "dubai-vs-doha",
  "barcelona-vs-rome",
];

// Size of the global city pool that gets paired exhaustively. 180 cities → C(180,2) ≈
// 16 110 indexable comparison pages (plus the showcase + capital-vs-reference pairs).
const POOL = 180;
// The most-COMPARED-against cities (by search demand, not raw population) that every
// country's primary city is also paired with — so even a small capital gets useful pages
// like "Reykjavik vs London". Bare slugs; each is validated for resolvability before use.
const REFERENCE_SLUGS = [
  "london", "paris", "new-york-city", "tokyo", "dubai", "singapore", "los-angeles",
  "hong-kong", "sydney", "rome", "barcelona", "berlin", "madrid", "istanbul", "bangkok", "amsterdam",
];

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

// slug → the globally most-populous city of that slug. A bare slug only resolves
// correctly (resolveCityServer → most populous) if THIS city is that top — so a small
// capital whose bare slug is shadowed by a bigger same-name city is skipped (it would
// otherwise compare the wrong city). Built once over a broad set incl. all primaries.
let topBySlugCache: Map<string, City> | null = null;
function topBySlug(): Map<string, City> {
  if (topBySlugCache) return topBySlugCache;
  const m = new Map<string, City>();
  const add = (c: City) => {
    const s = citySlug(c);
    if (!s) return;
    const cur = m.get(s);
    if (!cur || c.pop > cur.pop) m.set(s, c);
  };
  for (const c of topWorldCities(4000)) add(c);
  for (const c of primaryCityPerCountry()) add(c);
  topBySlugCache = m;
  return m;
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
  // Capital / primary-city × global-reference pairs — so every country (incl. those
  // whose main city is outside the pool) gets comparison pages. Only primaries whose
  // bare slug is globally unambiguous are added (else the bare URL would resolve to a
  // bigger same-name city).
  const poolSet = new Set(slugs);
  const top = topBySlug();
  // Use only reference cities that actually resolve (present in the global slug map).
  const refs = REFERENCE_SLUGS.filter((r) => top.has(r));
  for (const city of primaryCityPerCountry()) {
    const s = citySlug(city);
    if (!s || poolSet.has(s)) continue; // already paired exhaustively in the pool
    if (top.get(s) !== city) continue; // bare slug would resolve to a bigger same-name city → skip
    for (const r of refs) {
      if (s === r) continue;
      const k = key(s, r);
      if (skip.has(k)) continue;
      skip.add(k);
      out.push(comparePairSlug(s, r));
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
