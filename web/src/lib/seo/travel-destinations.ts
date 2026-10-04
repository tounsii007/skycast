// A strong, SEO-focused pool of world-famous travel destinations for the /best-time-to-visit
// "popular destinations worldwide" strip: big metros + famous tourist cities + vacation
// islands/spots. Every slug resolves through resolveBestTime (city dataset, vacation aliases
// or curated beaches), so no link 404s. Names are localized for display. The page shuffles a
// subset client-side so each refresh shows a fresh, varied set (SSR renders a deterministic
// slice for crawlers).
import { topWorldCities, looseCitySlug } from "@/lib/db/seo";
import { localizedCity } from "@/lib/place-i18n";
import { localizedDestinationName } from "@/lib/seo/destination-name";

export interface Dest { slug: string; name: string; cc: string }

/**
 * Globally famous tourist cities, in appeal order (so the deterministic SSR slice a crawler sees
 * leads with the marquee names). Matched by name against the world-cities index so the slug +
 * country are always correct; a name that doesn't match just drops out. (No "Bali" here — the
 * island lives in ISLANDS with the correct Indonesia slug.)
 *
 * AN ENTRY MAY LIST SPELLINGS. The index is a gazetteer, and it does not always hold the English
 * exonym: "Munich", "Venice", "Seville", "Cologne" and "Athens" matched nothing at all, so five
 * of Europe's best-known destinations were absent from every hub of this vertical (measured on
 * the live continent hubs, 04.10.2026). The first spelling that matches wins, so the English name
 * stays the preferred key and the endonym is only a fallback. A spelling that matches nothing
 * costs nothing — it simply never fires.
 */
const FAMOUS_ORDER: Array<string | string[]> = [
  "Paris", "London", "New York", "Tokyo", "Barcelona", "Rome", "Dubai", "Istanbul", "Bangkok", "Amsterdam",
  "Singapore", "Hong Kong", "Sydney", "Los Angeles", "San Francisco", ["Vienna", "Wien"], ["Prague", "Praha"], ["Lisbon", "Lisboa"], ["Venice", "Venezia"], ["Marrakesh", "Marrakech"],
  "Madrid", "Berlin", "Kyoto", "Seoul", "Cape Town", "Rio de Janeiro", "Las Vegas", "Miami", ["Florence", "Firenze"], "Milan",
  ["Munich", "München"], ["Athens", "Athína", "Athina"], "Dublin", "Edinburgh", "Budapest", "Abu Dhabi", "Doha", "Kuala Lumpur", "Osaka", "Melbourne",
  "Auckland", "Chicago", "Toronto", "Vancouver", "Mexico City", "Buenos Aires", "Casablanca", "Cairo", "Nairobi", "Mumbai",
  "Delhi", "Jaipur", "Hanoi", ["Reykjavik", "Reykjavík"], ["Copenhagen", "København"], "Stockholm", "Oslo", "Helsinki", ["Zurich", "Zürich"], ["Geneva", "Genève"],
  "Brussels", "Warsaw", ["Krakow", "Kraków"], "Nice", "Marseille", ["Naples", "Napoli"], ["Seville", "Sevilla"], "Valencia", "Porto", "Frankfurt am Main",
  "Hamburg", ["Cologne", "Köln"], "Antalya", "Tbilisi", "Bucharest", "Sofia", "Zagreb",
];

// Famous vacation islands / beach spots. Slugs resolve via vacation aliases or curated beaches.
// Named through localizedDestinationName, not localizedCity: most of these are not settlements,
// and on /ar the city table alone left Koh Samui, Maui, Amalfi and Punta Cana in Latin although
// their own beach pages name them natively.
/** Exported for island-exonyms.guard.test.ts, which checks every one of them renders
 *  natively in the nine non-Latin-script languages. */
export const ISLANDS: Array<{ slug: string; en: string; cc: string }> = [
  { slug: "bali", en: "Bali", cc: "ID" }, { slug: "maldives", en: "Maldives", cc: "MV" }, { slug: "tenerife", en: "Tenerife", cc: "ES" },
  { slug: "mallorca", en: "Mallorca", cc: "ES" }, { slug: "ibiza", en: "Ibiza", cc: "ES" }, { slug: "gran-canaria", en: "Gran Canaria", cc: "ES" },
  { slug: "lanzarote", en: "Lanzarote", cc: "ES" }, { slug: "fuerteventura", en: "Fuerteventura", cc: "ES" }, { slug: "santorini", en: "Santorini", cc: "GR" },
  { slug: "mykonos", en: "Mykonos", cc: "GR" }, { slug: "crete", en: "Crete", cc: "GR" }, { slug: "rhodes", en: "Rhodes", cc: "GR" },
  { slug: "corfu", en: "Corfu", cc: "GR" }, { slug: "phuket", en: "Phuket", cc: "TH" }, { slug: "koh-samui", en: "Koh Samui", cc: "TH" },
  { slug: "krabi", en: "Krabi", cc: "TH" }, { slug: "zanzibar", en: "Zanzibar", cc: "TZ" }, { slug: "mauritius", en: "Mauritius", cc: "MU" },
  { slug: "seychelles", en: "Seychelles", cc: "SC" }, { slug: "sardinia", en: "Sardinia", cc: "IT" }, { slug: "sicily", en: "Sicily", cc: "IT" },
  { slug: "corsica", en: "Corsica", cc: "FR" }, { slug: "madeira", en: "Madeira", cc: "PT" }, { slug: "djerba", en: "Djerba", cc: "TN" },
  { slug: "hammamet", en: "Hammamet", cc: "TN" }, { slug: "sousse", en: "Sousse", cc: "TN" }, { slug: "cancun", en: "Cancún", cc: "MX" },
  { slug: "tulum", en: "Tulum", cc: "MX" }, { slug: "punta-cana", en: "Punta Cana", cc: "DO" }, { slug: "malta", en: "Malta", cc: "MT" },
  { slug: "cyprus", en: "Cyprus", cc: "CY" }, { slug: "goa", en: "Goa", cc: "IN" }, { slug: "bora-bora", en: "Bora Bora", cc: "PF" },
  { slug: "maui", en: "Maui", cc: "US" }, { slug: "waikiki", en: "Waikiki", cc: "US" }, { slug: "algarve", en: "Algarve", cc: "PT" },
  { slug: "amalfi", en: "Amalfi", cc: "IT" }, { slug: "dubrovnik", en: "Dubrovnik", cc: "HR" }, { slug: "bodrum", en: "Bodrum", cc: "TR" },
  { slug: "sharm-el-sheikh", en: "Sharm El Sheikh", cc: "EG" }, { slug: "hurghada", en: "Hurghada", cc: "EG" }, { slug: "boracay", en: "Boracay", cc: "PH" },
];

// Per-language memo. worldDestinations is IDENTICAL for every /best-time-to-visit request of the
// same language (the marquee list + islands never change), yet each call used to re-fetch 6000
// world cities AND run ~137 per-place slug lookups. That per-request cost dominated the (dynamic,
// signal'd-fetch → uncacheable) best-time render. Memoizing the finished pool per lang for a few
// hours collapses it to a Map hit, so the page's warm render drops from ~100 ms toward the ISR
// pages' ~15 ms. Bounded + TTL'd so a long-lived process can't grow it without limit.
interface DestEntry { data: Dest[]; expires: number }
const DEST_TTL_MS = 6 * 60 * 60_000;
const destCache = new Map<string, DestEntry>();

/** The full localized destination pool, de-duped by slug. Memoized per language (see above).
 *  Ordered so a crawler's deterministic slice leads with marquee cities + islands; the client
 *  shuffles the whole set per refresh. */
export async function worldDestinations(lang: string): Promise<Dest[]> {
  const cached = destCache.get(lang);
  if (cached && cached.expires > Date.now()) return cached.data;
  const data = await buildWorldDestinations(lang);
  // Only cache a non-empty result — an empty pool means the DB was momentarily unreachable, and
  // we want the next request to retry rather than serve an empty strip for 6 hours.
  if (data.length) {
    if (destCache.size > 64) destCache.delete(destCache.keys().next().value as string);
    destCache.set(lang, { data, expires: Date.now() + DEST_TTL_MS });
  }
  return data;
}

/**
 * Look up marquee place names in a population-ordered gazetteer.
 *
 * TWO BUGS LIVED IN THE ONE LINE THIS REPLACES, and only one of them had been fixed — in
 * `popularDestinations` below, not in `buildWorldDestinations` above, which is the function that
 * feeds the whole /best-time-to-visit hub tree. Measured on the live continent hubs on
 * 04.10.2026:
 *
 * 1. `new Map(pool.map((c) => [c.name, c]))` keeps the LAST entry for a duplicated key, and the
 *    pool is ordered by population DESCENDING — so every shared name resolved to the SMALLEST
 *    namesake in the top 6000. /best-time-to-visit/continent/americas was therefore offering
 *    `venezuela/barcelona`, `colombia/madrid`, `united-states/athens` and `united-states/valencia`
 *    as world-famous destinations, and /best-time-to-visit/country/spain — whose four marquee
 *    cities those are — listed six islands and not one mainland city.
 * 2. A name the gazetteer spells differently drops out silently. Munich, Venice, Seville, Cologne
 *    and Athens matched nothing, so five of Europe's best-known destinations appeared on no hub
 *    of this vertical at all. An entry may now carry alternative spellings; the first that
 *    matches wins, so the English name stays preferred and the endonym is only a fallback.
 *
 * Pure and unit-tested (travel-destinations.test.ts) — it is the sort of thing that reads as
 * obviously correct and is not.
 */
export function pickByName<T extends { name: string; countryCode: string }>(
  pool: readonly T[],
  names: ReadonlyArray<string | readonly string[]>,
): T[] {
  const byName = new Map<string, T>();
  for (const c of pool) if (!byName.has(c.name)) byName.set(c.name, c);
  const out: T[] = [];
  for (const entry of names) {
    const spellings = typeof entry === "string" ? [entry] : entry;
    for (const sp of spellings) {
      const hit = byName.get(sp);
      if (hit) { out.push(hit); break; }
    }
  }
  return out;
}

async function buildWorldDestinations(lang: string): Promise<Dest[]> {
  const out: Dest[] = [];
  const seen = new Set<string>();
  const add = (slug: string, name: string, cc: string) => { if (slug && !seen.has(slug)) { seen.add(slug); out.push({ slug, name, cc }); } };
  const pool = await topWorldCities(6000);
  const famous = pickByName(pool, FAMOUS_ORDER);
  // looseCitySlug is a per-place DB lookup — resolve the marquee + fill slices in parallel.
  const cities = await Promise.all(famous.map(async (c) => ({ slug: await looseCitySlug(c), name: localizedCity(c.name, lang, c.countryCode), cc: c.countryCode })));
  const islands = ISLANDS.map((i) => ({ slug: i.slug, name: localizedDestinationName(i.en, i.cc, lang, i.slug), cc: i.cc }));
  // Interleave famous cities + holiday islands so even the deterministic SSR slice mixes both.
  for (let k = 0; k < Math.max(cities.length, islands.length); k++) {
    if (cities[k]) add(cities[k].slug, cities[k].name, cities[k].cc);
    if (islands[k]) add(islands[k].slug, islands[k].name, islands[k].cc);
  }
  // Fill out the pool with the biggest global metros for breadth (extra shuffle variety).
  const extra = await Promise.all(pool.slice(0, 60).map(async (c) => ({ slug: await looseCitySlug(c), name: localizedCity(c.name, lang, c.countryCode), cc: c.countryCode })));
  for (const e of extra) add(e.slug, e.name, e.cc);
  return out;
}

// ── The curated "popular destinations worldwide" strip on a per-place best-time page ──────────
// Operator decision, 13.09.2026: this strip shows a CURATED set, not the pool above — Western
// Europe, the USA, Canada, Australia and Japan, plus exactly five named cities elsewhere (Rio de
// Janeiro, Casablanca, Dubai, Istanbul, Tunis). What put Lahore, Guangzhou and Shanghai into the
// strip was the "biggest metros" fill at the end of buildWorldDestinations; the curated set has none.
//
// The /best-time-to-visit HUB keeps worldDestinations on purpose: it is the crawl surface for the
// whole vertical, and narrowing it would remove internal links, not just a suggestion.
const POPULAR_CC = new Set(["FR", "GB", "IE", "NL", "BE", "LU", "DE", "AT", "CH", "ES", "PT", "IT", "MC", "US", "CA", "AU", "JP"]);
/** The five cities outside those countries — keyed by name AND country, so a namesake elsewhere
 *  (there is more than one "Dubai" or "Tunis" in a world gazetteer) never slips through. */
const POPULAR_NAMED: ReadonlyMap<string, string> = new Map([
  ["Rio de Janeiro", "BR"], ["Casablanca", "MA"], ["Dubai", "AE"], ["Istanbul", "TR"], ["Tunis", "TN"],
]);
/** Marquee names in the allowed countries that FAMOUS_ORDER does not carry. A name the world-city
 *  index spells differently simply drops out, as it does there. */
const POPULAR_EXTRA_NAMES = [
  "Tunis", "Montreal", "Montréal", "Quebec City", "Québec", "Brisbane", "Perth", "Gold Coast", "Sapporo", "Fukuoka",
  "Honolulu", "Boston", "Washington", "San Diego", "New Orleans", "Seattle", "Orlando", "Bordeaux", "Lyon", "Salzburg",
];

/** Pure gate (unit-tested): may this place appear in the curated strip? */
export function isPopularPick(name: string, cc: string): boolean {
  return POPULAR_CC.has(cc) || POPULAR_NAMED.get(name) === cc;
}

const popularCache = new Map<string, DestEntry>();

/** The curated pool for the per-place strip. Memoized per language like worldDestinations. */
export async function popularDestinations(lang: string): Promise<Dest[]> {
  const cached = popularCache.get(lang);
  if (cached && cached.expires > Date.now()) return cached.data;
  const { data, complete } = await buildPopularDestinations(lang);
  // Cache only a COMPLETE pool. Without the city index the strip still shows the islands (they need
  // no lookup), but that fallback must not be frozen for six hours after a momentary DB blip.
  if (complete) {
    if (popularCache.size > 64) popularCache.delete(popularCache.keys().next().value as string);
    popularCache.set(lang, { data, expires: Date.now() + DEST_TTL_MS });
  }
  return data;
}

async function buildPopularDestinations(lang: string): Promise<{ data: Dest[]; complete: boolean }> {
  const out: Dest[] = [];
  const seen = new Set<string>();
  const add = (slug: string, name: string, cc: string) => { if (slug && !seen.has(slug)) { seen.add(slug); out.push({ slug, name, cc }); } };
  const pool = await topWorldCities(6000).catch(() => [] as Awaited<ReturnType<typeof topWorldCities>>);
  // Both halves of the lookup live in pickByName — see its header for the two bugs that were
  // fixed here and not, for months, in buildWorldDestinations.
  const picked = pickByName(pool, [...FAMOUS_ORDER, ...POPULAR_EXTRA_NAMES])
    .filter((c) => isPopularPick(c.name, c.countryCode));
  const cities = await Promise.all(picked.map(async (c) => ({ slug: await looseCitySlug(c), name: localizedCity(c.name, lang, c.countryCode), cc: c.countryCode })));
  const islands = ISLANDS.filter((i) => POPULAR_CC.has(i.cc)).map((i) => ({ slug: i.slug, name: localizedDestinationName(i.en, i.cc, lang, i.slug), cc: i.cc }));
  // Two cities per island keeps the deterministic SSR slice city-led while still mixing both.
  let ii = 0;
  cities.forEach((c, k) => {
    add(c.slug, c.name, c.cc);
    if (k % 2 === 1 && islands[ii]) { add(islands[ii].slug, islands[ii].name, islands[ii].cc); ii++; }
  });
  for (; ii < islands.length; ii++) add(islands[ii].slug, islands[ii].name, islands[ii].cc);
  return { data: out, complete: cities.length > 0 };
}
