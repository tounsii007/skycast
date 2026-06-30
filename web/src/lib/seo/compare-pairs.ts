// The INDEXABLE set of /compare/<a>-vs-<b> pages. The compare space is combinatorial
// (N²), so we index a BOUNDED, high-value slice: every unordered pair among the world's
// most-searched cities (megacities + major capitals), PLUS the top cities WITHIN each
// country (so "Berlin vs Munich", "Osaka vs Tokyo" exist). Each is a real, live-data,
// useful comparison with genuine search demand — not a thin doorway.
//
// Rules that keep this clean for SEO:
//  • bare city slugs, deduped so each slug is unique (resolveCityServer maps a bare slug
//    to the most-populous city of that name) — no ambiguous tokens. A slug is only used
//    if it globally resolves to ITS city (topBySlug guard), so a bare URL never points at
//    a bigger same-name city elsewhere.
//  • CANONICAL alphabetical ordering (a < b) so only ONE URL exists per pair; the reverse
//    b-vs-a stays noindex (handled by the page) → no duplicate content.
//  • the established showcase pairs are kept verbatim (they may already rank); generation
//    skips any pair whose two cities equal a showcase pair, so there is never a duplicate.
import { topWorldCities, citySlug, primaryCityPerCountry, topCitiesOf, resolveCityLoose } from "./locations";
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

// Size of the global city pool that gets paired exhaustively. 1800 cities → C(1800,2) ≈
// 1.62M indexable comparison pages (all are major world cities, pop > ~75k, with real
// demand), plus the within-country pairs, showcase + capital-vs-reference pairs.
const POOL = 2800;
// Top cities WITHIN each country that get paired with each other — so even mid-size
// cities get useful in-country pages ("Lyon vs Marseille"). Pairs are still bare-slug
// and guarded for global resolvability, so only unambiguously-named cities qualify.
const WITHIN_COUNTRY_K = 40;
// How deep to look per country when collecting that country's top cities (and the pool
// for the global topBySlug map). Bounded by the topWorldCities cache prefix.
const COUNTRY_SCAN = 6000;
// DEEP coverage countries: their small + medium towns (far below the global POOL) get
// indexable /compare pages too — paired with each other AND with the global reference
// cities — so the freshly-added settlements for these countries are comparable, not just
// their top handful. Each candidate slug is still validated for global bare-slug
// resolvability (resolveCityLoose → most-populous wins), so a bare URL never points at a
// bigger same-name city elsewhere.
const DEEP_COUNTRIES = ["AU", "CA", "NZ", "US", "NL", "DK", "TN", "DE"];
// Top-N cities per deep country that enter the compare set (by population). C(N,2) within
// pairs + N×references per country — bounded, demand-weighted (all pop≥1, real towns).
const DEEP_WITHIN_K = 300;
// The most-COMPARED-against cities (by search demand, not raw population) that every
// country's primary city is also paired with — so even a small capital gets useful pages
// like "Reykjavik vs London". Bare slugs; each is validated for resolvability before use.
const REFERENCE_SLUGS = [
  "london", "paris", "new-york-city", "tokyo", "dubai", "singapore", "los-angeles",
  "hong-kong", "sydney", "rome", "barcelona", "berlin", "madrid", "istanbul", "bangkok", "amsterdam",
  "moscow", "toronto", "chicago", "miami", "mumbai", "cairo", "shanghai", "sao-paulo",
  "delhi", "beijing", "seoul", "mexico-city", "jakarta", "lagos", "vienna", "munich",
  "zurich", "milan", "lisbon", "athens", "prague", "warsaw", "stockholm", "copenhagen",
  "kuala-lumpur", "manila", "buenos-aires", "santiago",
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
  for (const c of topWorldCities(COUNTRY_SCAN)) add(c);
  for (const c of primaryCityPerCountry()) add(c);
  topBySlugCache = m;
  return m;
}

/** All indexable compare slugs: the showcase pairs first, then every canonical
 *  (alphabetically-ordered) pair of pool cities, the top cities within each country,
 *  and capital × reference pairs — skipping duplicates. */
export function comparePairSlugs(): string[] {
  if (pairsCache) return pairsCache;
  const slugs = poolSlugs();
  const skip = new Set<string>();
  const out: string[] = [];
  const top = topBySlug();
  // helper: add a canonical pair once, if both slugs differ and it's new.
  const addPair = (a: string, b: string): void => {
    if (!a || !b || a === b) return;
    const k = key(a, b);
    if (skip.has(k)) return;
    skip.add(k);
    out.push(comparePairSlug(a, b));
  };
  for (const p of SHOWCASE_PAIRS) {
    out.push(p);
    const [a, b] = p.split("-vs-");
    if (a && b) skip.add(key(a, b));
  }
  // 1) Global megacity pool — every unordered pair.
  for (let i = 0; i < slugs.length; i++) {
    for (let j = i + 1; j < slugs.length; j++) addPair(slugs[i], slugs[j]);
  }
  // 2) Within-country pairs — the top cities of each country paired with each other.
  //    topWorldCities is pop-desc, so grouping preserves per-country pop order.
  const byCountry = new Map<string, string[]>();
  const seenPerCountry = new Map<string, Set<string>>();
  for (const c of topWorldCities(COUNTRY_SCAN)) {
    const s = citySlug(c);
    if (!s || top.get(s) !== c) continue; // only globally-unambiguous bare slugs
    let seen = seenPerCountry.get(c.countryCode);
    if (!seen) seenPerCountry.set(c.countryCode, (seen = new Set()));
    if (seen.has(s)) continue;
    seen.add(s);
    const arr = byCountry.get(c.countryCode) ?? [];
    if (arr.length < WITHIN_COUNTRY_K) {
      arr.push(s);
      byCountry.set(c.countryCode, arr);
    }
  }
  for (const cities of byCountry.values()) {
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) addPair(cities[i], cities[j]);
    }
  }
  // 2b) DEEP per-country coverage — the top DEEP_WITHIN_K cities of each deep country
  //     (well past the global pool + the 40-deep within-country tier) paired with each
  //     other AND with the global reference cities, so their small/medium towns get
  //     useful, indexable comparison pages. Bare slugs only when resolveCityLoose maps
  //     the slug back to THIS exact city (so it never compares a bigger same-name place).
  const drefs = REFERENCE_SLUGS.filter((r) => {
    const m = resolveCityLoose([r]);
    return m != null;
  });
  for (const cc of DEEP_COUNTRIES) {
    const deepSlugs: string[] = [];
    const seenDeep = new Set<string>();
    for (const c of topCitiesOf(cc, DEEP_WITHIN_K)) {
      const s = citySlug(c);
      if (!s || seenDeep.has(s)) continue;
      if (resolveCityLoose([s])?.city !== c) continue; // bare slug must resolve to THIS city
      seenDeep.add(s);
      deepSlugs.push(s);
    }
    for (let i = 0; i < deepSlugs.length; i++) {
      for (let j = i + 1; j < deepSlugs.length; j++) addPair(deepSlugs[i], deepSlugs[j]);
    }
    for (const s of deepSlugs) {
      for (const r of drefs) addPair(s, r);
    }
  }
  // 3) Capital / primary-city × global-reference pairs — so every country (incl. those
  //    whose main city is outside the pool) gets comparison pages. Only primaries whose
  //    bare slug is globally unambiguous are added.
  const poolSet = new Set(slugs);
  const refs = REFERENCE_SLUGS.filter((r) => top.has(r));
  for (const city of primaryCityPerCountry()) {
    const s = citySlug(city);
    if (!s || poolSet.has(s)) continue; // already paired exhaustively in the pool
    if (top.get(s) !== city) continue; // bare slug would resolve to a bigger same-name city → skip
    for (const r of refs) addPair(s, r);
  }
  pairsCache = out;
  return out;
}

// The compare set is combinatorial (~5M pairs once the global pool + within-country +
// deep tiers are expanded). Listing ALL of them in the sitemap made the sitemap ~5M
// URLs and timed out the build's sitemap prerender. So the SITEMAP lists only a bounded,
// highest-value slice (showcase + the most-prominent global-pool pairs); the rest stay
// robots-INDEXABLE (isIndexableComparePair below still uses the full set) and reachable
// via internal links — they're just not sitemap-listed. This generator STOPS at `cap`,
// so it never materialises the full 5M (which is what strained the build).
let sitemapCache: string[] | null = null;
export function sitemapComparePairs(cap = 150_000): string[] {
  if (sitemapCache) return sitemapCache;
  const slugs = poolSlugs();
  const out: string[] = [...SHOWCASE_PAIRS];
  const skip = new Set<string>();
  for (const p of SHOWCASE_PAIRS) {
    const [a, b] = p.split("-vs-");
    if (a && b) skip.add(key(a, b));
  }
  for (let i = 0; i < slugs.length && out.length < cap; i++) {
    for (let j = i + 1; j < slugs.length && out.length < cap; j++) {
      const k = key(slugs[i], slugs[j]);
      if (skip.has(k)) continue;
      skip.add(k);
      out.push(comparePairSlug(slugs[i], slugs[j]));
    }
  }
  sitemapCache = out;
  return out;
}

/** Is this compare slug part of the indexable set (→ allow indexing + in the sitemap)? */
export function isIndexableComparePair(slug: string): boolean {
  if (!pairSet) pairSet = new Set(comparePairSlugs());
  return pairSet.has(slug);
}
