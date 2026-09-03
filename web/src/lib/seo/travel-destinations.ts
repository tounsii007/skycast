// A strong, SEO-focused pool of world-famous travel destinations for the /best-time-to-visit
// "popular destinations worldwide" strip: big metros + famous tourist cities + vacation
// islands/spots. Every slug resolves through resolveBestTime (city dataset, vacation aliases
// or curated beaches), so no link 404s. Names are localized for display. The page shuffles a
// subset client-side so each refresh shows a fresh, varied set (SSR renders a deterministic
// slice for crawlers).
import { topWorldCities, looseCitySlug } from "@/lib/db/seo";
import { localizedCity } from "@/lib/place-i18n";

export interface Dest { slug: string; name: string; cc: string }

// Globally famous tourist cities, in appeal order (so the deterministic SSR slice a crawler
// sees leads with the marquee names). Matched by name against the world-cities index so the
// slug + country are always correct; a name that doesn't match just drops out. (No "Bali"
// here — the island lives in ISLANDS with the correct Indonesia slug.)
const FAMOUS_ORDER = [
  "Paris", "London", "New York", "Tokyo", "Barcelona", "Rome", "Dubai", "Istanbul", "Bangkok", "Amsterdam",
  "Singapore", "Hong Kong", "Sydney", "Los Angeles", "San Francisco", "Vienna", "Prague", "Lisbon", "Venice", "Marrakesh",
  "Madrid", "Berlin", "Kyoto", "Seoul", "Cape Town", "Rio de Janeiro", "Las Vegas", "Miami", "Florence", "Milan",
  "Munich", "Athens", "Dublin", "Edinburgh", "Budapest", "Abu Dhabi", "Doha", "Kuala Lumpur", "Osaka", "Melbourne",
  "Auckland", "Chicago", "Toronto", "Vancouver", "Mexico City", "Buenos Aires", "Casablanca", "Cairo", "Nairobi", "Mumbai",
  "Delhi", "Jaipur", "Hanoi", "Reykjavik", "Copenhagen", "Stockholm", "Oslo", "Helsinki", "Zurich", "Geneva",
  "Brussels", "Warsaw", "Krakow", "Nice", "Marseille", "Naples", "Seville", "Valencia", "Porto", "Frankfurt am Main",
  "Hamburg", "Cologne", "Antalya", "Tbilisi", "Bucharest", "Sofia", "Zagreb",
];

// Famous vacation islands / beach spots. Slugs resolve via vacation aliases or curated beaches.
const ISLANDS: Array<{ slug: string; en: string; cc: string }> = [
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

async function buildWorldDestinations(lang: string): Promise<Dest[]> {
  const out: Dest[] = [];
  const seen = new Set<string>();
  const add = (slug: string, name: string, cc: string) => { if (slug && !seen.has(slug)) { seen.add(slug); out.push({ slug, name, cc }); } };
  const pool = await topWorldCities(6000);
  const byName = new Map(pool.map((c) => [c.name, c] as const));
  const famous = FAMOUS_ORDER.map((nm) => byName.get(nm)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  // looseCitySlug is a per-place DB lookup — resolve the marquee + fill slices in parallel.
  const cities = await Promise.all(famous.map(async (c) => ({ slug: await looseCitySlug(c), name: localizedCity(c.name, lang, c.countryCode), cc: c.countryCode })));
  const islands = ISLANDS.map((i) => ({ slug: i.slug, name: localizedCity(i.en, lang), cc: i.cc }));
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
