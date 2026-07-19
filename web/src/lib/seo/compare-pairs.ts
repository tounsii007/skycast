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
import { topWorldCities, primaryCityPerCountry, topCitiesOf } from "@/lib/db/seo";
import { citySlug } from "@/lib/seo/place-format";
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

// Some showcase slugs are stored in NON-alphabetical order (e.g. "tokyo-vs-singapore", whose
// canonical alphabetical form is "singapore-vs-tokyo") because that URL may already rank. Their
// alphabetical twin is the SAME comparison and must consolidate onto the showcase URL — otherwise
// BOTH get indexed self-canonical (duplicate content). This maps the alphabetical twin slug →
// its showcase slug so the page canonicalizes the twin to the showcase form + noindexes it, and
// isIndexableComparePair rejects the twin (it is represented by the showcase entry, which the
// generator already emits in its place via the showcase skip-set).
export const SHOWCASE_CANONICAL: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const s of SHOWCASE_PAIRS) {
    const [a, b] = s.split("-vs-");
    if (!a || !b) continue;
    const bare = comparePairSlug(a, b);
    if (bare !== s) m[bare] = s; // non-alphabetical showcase → alphabetical twin maps to it
  }
  return m;
})();

// Size of the global city pool that gets paired exhaustively. Deliberately BOUNDED to the
// most-searched major world cities: 800 cities → C(800,2) ≈ 320k indexable comparison pages
// (all pop > ~150k, internationally known, with real "X vs Y" cross-border demand), plus the
// within-country pairs (mid-size intra-country demand), showcase + capital-vs-reference +
// curated tiers. Lowered from 2800 (which pairwise produced ~3.9M near-templated URLs — a
// scaled-content risk) so every exhaustive-pool pair is a genuinely high-demand comparison,
// not a doorway. The smaller tiers below still cover the mid/small-city long tail on demand.
const POOL = 800;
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
// Caches for the STRUCTURAL isIndexableComparePair predicate (avoids materialising the ~320k pairs).
let poolSetCache: Set<string> | null = null;
let nonPoolSet: Set<string> | null = null;

const key = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** The pool's bare city slugs, deduped (highest population wins per slug). */
async function poolSlugs(): Promise<string[]> {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of await topWorldCities(POOL * 3)) {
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
async function topBySlug(): Promise<Map<string, City>> {
  if (topBySlugCache) return topBySlugCache;
  const m = new Map<string, City>();
  const add = (c: City) => {
    const s = citySlug(c);
    if (!s) return;
    const cur = m.get(s);
    if (!cur || c.pop > cur.pop) m.set(s, c);
  };
  for (const c of await topWorldCities(COUNTRY_SCAN)) add(c);
  for (const c of await primaryCityPerCountry()) add(c);
  topBySlugCache = m;
  return m;
}

/** All indexable compare slugs: the showcase pairs first, then every canonical
 *  (alphabetically-ordered) pair of pool cities, the top cities within each country,
 *  and capital × reference pairs — skipping duplicates. */
async function buildComparePairSlugs(includeGlobalPool: boolean): Promise<string[]> {
  const slugs = await poolSlugs();
  const skip = new Set<string>();
  const out: string[] = [];
  const top = await topBySlug();
  const scan = await topWorldCities(COUNTRY_SCAN);
  const primaries = await primaryCityPerCountry();
  // The old in-memory guard compared object IDENTITY; DB-fetched pools are distinct instances,
  // so compare by VALUE (a slug's globally-top city == this city ⇔ same country + coordinates).
  const sameCity = (a: City | undefined, b: City) => !!a && a.countryCode === b.countryCode && a.lat === b.lat && a.lon === b.lon;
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
  // 1) Global megacity pool — every unordered pair. GATED: isIndexableComparePair tests pool
  //    membership STRUCTURALLY (a Set lookup on both slugs), so this O(n²) ≈ C(POOL,2) ≈ 320k
  //    build runs ONLY for the full-set caller (comparePairSlugs), never on the per-request
  //    indexability check that previously blocked the event loop + pinned hundreds of MB.
  if (includeGlobalPool) {
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) addPair(slugs[i], slugs[j]);
    }
  }
  // 2) Within-country pairs — the top cities of each country paired with each other.
  //    topWorldCities is pop-desc, so grouping preserves per-country pop order.
  const byCountry = new Map<string, string[]>();
  const seenPerCountry = new Map<string, Set<string>>();
  for (const c of scan) {
    const s = citySlug(c);
    if (!s || !sameCity(top.get(s), c)) continue; // only globally-unambiguous bare slugs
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
  const drefs = REFERENCE_SLUGS.filter((r) => top.has(r));
  const deepPools = await Promise.all(DEEP_COUNTRIES.map((cc) => topCitiesOf(cc, DEEP_WITHIN_K)));
  for (let di = 0; di < DEEP_COUNTRIES.length; di++) {
    const deepSlugs: string[] = [];
    const seenDeep = new Set<string>();
    for (const c of deepPools[di]) {
      const s = citySlug(c);
      if (!s || seenDeep.has(s)) continue;
      if (!sameCity(top.get(s), c)) continue; // bare slug must resolve to THIS city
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
  for (const city of primaries) {
    const s = citySlug(city);
    if (!s || poolSet.has(s)) continue; // already paired exhaustively in the pool
    if (!sameCity(top.get(s), city)) continue; // bare slug would resolve to a bigger same-name city → skip
    for (const r of refs) addPair(s, r);
  }
  // 4) Curated picks (DE/UK/US city × holiday spot, world islands, most-searched
  //    metros) — add to the indexable set so /compare-picks pages index. Deduped by
  //    pair key against everything already emitted.
  for (const slug of await curatedComparePairs()) {
    const [a, b] = slug.split("-vs-");
    if (!a || !b) continue;
    const k = key(a, b);
    if (skip.has(k)) continue;
    skip.add(k);
    out.push(slug);
  }
  return out;
}

/** The FULL indexable set (incl. the ~320k global-pool pairs). Only callers that truly need the
 *  whole enumeration should use this; isIndexableComparePair does NOT (it checks structurally). */
export async function comparePairSlugs(): Promise<string[]> {
  if (pairsCache) return pairsCache;
  pairsCache = await buildComparePairSlugs(true);
  return pairsCache;
}

let nonPoolPairsCache: string[] | null = null;
/** Only the SMALL tiers (within-country / deep / primary×ref / curated) — every indexable pair
 *  that is NOT simply "both cities in the global pool". Union with the pool-membership test
 *  reproduces comparePairSlugs() exactly, without building the combinatorial pool set. */
async function nonPoolComparePairSlugs(): Promise<string[]> {
  if (nonPoolPairsCache) return nonPoolPairsCache;
  nonPoolPairsCache = await buildComparePairSlugs(false);
  return nonPoolPairsCache;
}

// ---------------------------------------------------------------------------
// CURATED "picks" — high-intent, audience-targeted comparisons that search
// demand loves but the pool/within-country tiers don't naturally produce (a big
// home city vs a holiday resort that ranks far below the top-800 pool). Every
// slug below was verified to resolve to the INTENDED famous place (its globally
// most-populous bearer) against the live place dataset — ambiguous ones (e.g.
// "tenerife"→Colombia, "rhodes"→Australia, "lanzarote"→Mexico) were replaced by
// an unambiguous slug (santa-cruz-de-tenerife, rodos, arrecife). A runtime
// resolveCityLoose() guard drops any slug that ever falls out of the dataset, so
// the set can never emit a 404 URL. These feed the /compare-picks sitemap.
const DE_CITIES = ["berlin", "hamburg", "munich", "koln", "dusseldorf", "stuttgart"];
const DE_HOLIDAY = [
  "palma", "ibiza", "antalya", "alanya", "side", "bodrum", "marmaris", "kemer", "fethiye",
  "hurghada", "sharm-el-sheikh", "marsa-alam", "dahab", "agadir", "marrakesh",
  "hammamet", "sousse", "monastir", "nabeul", "houmt-souk", "santa-cruz-de-tenerife",
  "arrecife", "malaga", "alicante", "benidorm", "marbella", "faro", "albufeira", "funchal",
  "rodos", "kos", "corfu", "chania", "irakleio", "zakynthos", "mykonos", "naxos", "paros",
  "dubrovnik", "split", "zadar", "rovinj", "rimini", "budva", "kotor", "varna",
  "paphos", "larnaca", "protaras", "westerland", "norderney",
];
const UK_CITIES = ["london", "manchester", "birmingham", "liverpool", "glasgow", "edinburgh"];
const UK_HOLIDAY = [
  "benidorm", "malaga", "alicante", "marbella", "ibiza", "palma", "arrecife",
  "santa-cruz-de-tenerife", "faro", "albufeira", "paphos", "larnaca", "protaras",
  "corfu", "kos", "rodos", "zakynthos", "marmaris", "bodrum", "antalya", "dubrovnik", "funchal",
];
const US_CITIES = ["new-york-city", "los-angeles", "chicago", "miami", "las-vegas", "boston", "san-francisco", "orlando"];
const US_HOLIDAY = [
  "cancun", "playa-del-carmen", "cabo-san-lucas", "puerto-vallarta", "cozumel", "tulum",
  "honolulu", "punta-cana", "san-juan", "nassau", "montego-bay", "oranjestad",
  "bridgetown", "castries", "charlotte-amalie", "road-town",
];
// World islands (each represented by its main city) — paired with each other.
const ISLANDS = [
  "male", "maafushi", "denpasar", "kuta", "phuket", "george-town", "mykonos", "fira",
  "ibiza", "palma", "corfu", "kos", "rodos", "zakynthos", "naxos", "paros", "capri",
  "palermo", "cagliari", "funchal", "ponta-delgada", "santa-cruz-de-tenerife", "arrecife",
  "nadi", "papeete", "nassau", "bridgetown", "castries", "oranjestad", "montego-bay",
  "port-louis", "zanzibar", "colombo", "protaras",
];
// Most-googled destination metros — paired with each other ("Dubai vs Singapore").
const FAMOUS = [
  "dubai", "abu-dhabi", "doha", "singapore", "bangkok", "phuket", "denpasar", "hong-kong",
  "tokyo", "london", "paris", "new-york-city", "los-angeles", "miami", "las-vegas", "rome",
  "barcelona", "istanbul", "amsterdam", "nice", "venice", "lisbon", "marrakesh", "cancun",
  "punta-cana", "male", "palma", "ibiza",
];
// [leftList, rightList] → every left×right pair (home city × holiday spot).
const CURATED_CROSS: Array<[string[], string[]]> = [
  [DE_CITIES, DE_HOLIDAY],
  [UK_CITIES, UK_HOLIDAY],
  [US_CITIES, US_HOLIDAY],
];
// The full holiday-destination pool (all resorts + islands, deduped) — paired with
// EACH OTHER so destination-vs-destination decisions get indexed pages: "Mallorca vs
// Kreta" (palma-vs-irakleio), "Antalya vs Hurghada", "Ibiza vs Mykonos", … These are
// the highest-intent "which holiday spot?" comparisons, not just home-city × spot.
const HOLIDAY_POOL = Array.from(new Set([...DE_HOLIDAY, ...UK_HOLIDAY, ...US_HOLIDAY, ...ISLANDS]));
// pools → every unordered within-pool pair. HOLIDAY_POOL ⊇ ISLANDS (island pairs kept).
const CURATED_POOLS: string[][] = [HOLIDAY_POOL, FAMOUS];

let curatedCache: string[] | null = null;
/** The curated audience/island/most-searched comparison slugs (canonical, deduped,
 *  resolve-guarded). Also folded into comparePairSlugs() so the pages are indexable. */
export async function curatedComparePairs(): Promise<string[]> {
  if (curatedCache) return curatedCache;
  const top = await topBySlug();
  const ok = (s: string) => top.has(s);
  const V = (list: string[]) => list.filter(ok);
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (a: string, b: string): void => {
    if (!a || !b || a === b) return;
    const k = key(a, b);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(comparePairSlug(a, b));
  };
  for (const [left, right] of CURATED_CROSS) {
    const L = V(left);
    const R = V(right);
    for (const a of L) for (const b of R) add(a, b);
  }
  for (const pool of CURATED_POOLS) {
    const P = V(pool);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) add(P[i], P[j]);
  }
  curatedCache = out;
  return out;
}

// The compare set is combinatorial (~345k pairs once the global pool + within-country +
// deep tiers are expanded; it was ~5M before POOL was lowered to 800). Listing ALL of them
// in the sitemap strained the build's sitemap prerender. So the SITEMAP lists only a bounded,
// highest-value slice (showcase + the most-prominent global-pool pairs); the rest stay
// robots-INDEXABLE (isIndexableComparePair below still uses the full set) and reachable
// via internal links — they're just not sitemap-listed. This generator STOPS at `cap`,
// so it never materialises the full 5M (which is what strained the build).
let sitemapCache: string[] | null = null;
export async function sitemapComparePairs(cap = 150_000): Promise<string[]> {
  if (sitemapCache) return sitemapCache;
  const slugs = await poolSlugs();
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
export async function isIndexableComparePair(slug: string): Promise<boolean> {
  // Structural predicate — O(1)-ish membership WITHOUT materialising the ~320k global-pool pairs.
  // Building that set blocked the Node event loop for seconds on the first /compare render after
  // a deploy (every other request stalled behind it) and then pinned hundreds of MB permanently.
  // A pair is indexable iff it is a showcase pair, both its cities are in the global pool, or it
  // is one of the smaller within-country / deep / primary×ref / curated tiers. This reproduces
  // comparePairSlugs() membership exactly (asserted by the equivalence test).
  if (SHOWCASE_PAIRS.includes(slug)) return true;
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return false;
  const [a, b] = parts;
  if (!a || !b || a === b) return false;
  if (comparePairSlug(a, b) !== slug) return false; // only the canonical (alphabetical) URL indexes
  if (slug in SHOWCASE_CANONICAL) return false; // alphabetical twin of a showcase pair → the showcase entry represents it
  if (!poolSetCache) poolSetCache = new Set(await poolSlugs());
  if (poolSetCache.has(a) && poolSetCache.has(b)) return true;
  if (!nonPoolSet) nonPoolSet = new Set(await nonPoolComparePairSlugs());
  return nonPoolSet.has(slug);
}
