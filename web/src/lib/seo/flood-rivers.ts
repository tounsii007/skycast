// Curated register of named world rivers → head-term routes like /flood-risk/germany/rhine and
// /river-weather/france/seine. Each entry is a well-known river anchored at a gauge point near a
// major city, so the GloFAS snap (±11 km) lands on the real main channel. The route resolver tries
// this register BEFORE the generic city resolver; if a coordinate ever lands on a dry cell the
// page's hasFloodData gate noindexes it gracefully, so an imperfect anchor can never ship a broken
// page. Country slug matches the URL convention (english-lowercase-hyphenated); countryCode is the
// ISO-3166 alpha-2 used for localisation + warnings.
import type { City } from "@/lib/world-cities";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { RIVER_NAMES } from "@/lib/seo/locales/river-names-locales";

export interface RiverEntry {
  /** URL slug, unique within a country (e.g. "rhine"). */
  slug: string;
  /** Display name (e.g. "Rhine"). */
  name: string;
  /** ISO-3166 alpha-2 country code. */
  countryCode: string;
  /** Country URL slug (e.g. "germany"). */
  country: string;
  /** Gauge anchor on the river near a major city. */
  lat: number;
  lon: number;
}

// ~28 major rivers through major cities. Guadalquivir is deliberately omitted — GloFAS models it
// near zero, so it would never clear the hasFloodData gate.
export const RIVERS: RiverEntry[] = [
  { slug: "rhine", name: "Rhine", countryCode: "DE", country: "germany", lat: 50.94, lon: 6.96 }, // Cologne
  { slug: "elbe", name: "Elbe", countryCode: "DE", country: "germany", lat: 51.05, lon: 13.74 }, // Dresden
  { slug: "main", name: "Main", countryCode: "DE", country: "germany", lat: 50.11, lon: 8.68 }, // Frankfurt
  { slug: "weser", name: "Weser", countryCode: "DE", country: "germany", lat: 53.08, lon: 8.81 }, // Bremen
  { slug: "danube", name: "Danube", countryCode: "AT", country: "austria", lat: 48.21, lon: 16.41 }, // Vienna
  { slug: "danube", name: "Danube", countryCode: "HU", country: "hungary", lat: 47.50, lon: 19.04 }, // Budapest
  { slug: "thames", name: "Thames", countryCode: "GB", country: "united-kingdom", lat: 51.51, lon: -0.12 }, // London
  { slug: "seine", name: "Seine", countryCode: "FR", country: "france", lat: 48.85, lon: 2.35 }, // Paris
  { slug: "rhone", name: "Rhône", countryCode: "FR", country: "france", lat: 45.75, lon: 4.85 }, // Lyon
  { slug: "loire", name: "Loire", countryCode: "FR", country: "france", lat: 47.90, lon: 1.90 }, // Orléans
  { slug: "garonne", name: "Garonne", countryCode: "FR", country: "france", lat: 44.84, lon: -0.57 }, // Bordeaux
  { slug: "po", name: "Po", countryCode: "IT", country: "italy", lat: 45.05, lon: 7.68 }, // Turin
  { slug: "tiber", name: "Tiber", countryCode: "IT", country: "italy", lat: 41.89, lon: 12.48 }, // Rome
  { slug: "ebro", name: "Ebro", countryCode: "ES", country: "spain", lat: 41.65, lon: -0.88 }, // Zaragoza
  { slug: "tagus", name: "Tagus", countryCode: "ES", country: "spain", lat: 39.86, lon: -4.02 }, // Toledo
  { slug: "douro", name: "Douro", countryCode: "PT", country: "portugal", lat: 41.14, lon: -8.61 }, // Porto
  { slug: "vistula", name: "Vistula", countryCode: "PL", country: "poland", lat: 52.23, lon: 21.01 }, // Warsaw
  { slug: "scheldt", name: "Scheldt", countryCode: "BE", country: "belgium", lat: 51.22, lon: 4.40 }, // Antwerp
  { slug: "meuse", name: "Meuse", countryCode: "NL", country: "netherlands", lat: 50.85, lon: 5.69 }, // Maastricht
  { slug: "nile", name: "Nile", countryCode: "EG", country: "egypt", lat: 30.04, lon: 31.23 }, // Cairo
  { slug: "medjerda", name: "Medjerda", countryCode: "TN", country: "tunisia", lat: 36.85, lon: 9.91 }, // Jedeida
  { slug: "ganges", name: "Ganges", countryCode: "IN", country: "india", lat: 25.32, lon: 83.01 }, // Varanasi
  { slug: "yangtze", name: "Yangtze", countryCode: "CN", country: "china", lat: 30.58, lon: 114.30 }, // Wuhan
  { slug: "mekong", name: "Mekong", countryCode: "VN", country: "vietnam", lat: 10.03, lon: 105.78 }, // Can Tho
  { slug: "chao-phraya", name: "Chao Phraya", countryCode: "TH", country: "thailand", lat: 13.75, lon: 100.50 }, // Bangkok
  { slug: "mississippi", name: "Mississippi", countryCode: "US", country: "united-states", lat: 38.63, lon: -90.20 }, // St. Louis
  { slug: "volga", name: "Volga", countryCode: "RU", country: "russia", lat: 48.72, lon: 44.50 }, // Volgograd
  { slug: "vltava", name: "Vltava", countryCode: "CZ", country: "czechia", lat: 50.09, lon: 14.41 }, // Prague
];

const BY_KEY = new Map(RIVERS.map((r) => [`${r.country}/${r.slug}`, r]));

/** Resolve a /flood-risk|/river-weather/<country>/<river> slug to a river "place" (a City whose
 *  name is the river's name, anchored at its gauge). Returns null when the slug is not a named
 *  river, so the route falls through to the generic city resolver. Pop is set above the index
 *  threshold so the page is indexable when it carries real discharge. */
export function resolveRiverPlace(slug: string[]): City | null {
  if (slug.length !== 2) return null;
  const r = BY_KEY.get(`${slug[0].toLowerCase()}/${slug[1].toLowerCase()}`);
  if (!r) return null;
  return { name: r.name, countryCode: r.countryCode, lat: r.lat, lon: r.lon, pop: 500_000, slug: r.slug };
}

/** All named-river paths for a view ("flood-risk" | "river-weather"), for the sitemap. */
export function riverPaths(view: "flood-risk" | "river-weather"): string[] {
  return RIVERS.map((r) => `/${view}/${r.country}/${r.slug}`);
}

// English river name per slug (danube's two entries share a name), for the exonym fallback.
const EN_RIVER_NAME = new Map(RIVERS.map((r) => [r.slug, r.name]));

/** The river's name in the page language — the established exonym (Rhein, Donau, Themse, Nil,
 *  湄公河 …) from river-names-locales, falling back to the English name. `lang` "en" always
 *  returns the English form. */
export function localizedRiverName(slug: string, lang: PageLang): string {
  if (lang !== "en") {
    const localized = RIVER_NAMES[lang]?.[slug];
    if (localized) return localized;
  }
  return EN_RIVER_NAME.get(slug) ?? slug;
}
