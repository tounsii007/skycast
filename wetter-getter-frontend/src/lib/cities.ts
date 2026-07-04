import type { CityRef } from "./types";
import { imgUrl, CITY_IMAGES } from "./city-images";

// Curated flagship cities used by the dashboard "Weather worldwide" grid and the
// seeded SEO city pages. Postgres (5M places) powers search + the long tail; this
// list gives us premium landmark imagery + guaranteed static routes for the top set.
// Unsplash photo IDs are stable, hot-linkable and delivered as WebP/AVIF (all
// HTTP-verified in src/lib/city-images.ts).
const img = imgUrl;

export const CITIES: CityRef[] = [
  { slug: "berlin", name: "Berlin", country: "Deutschland", countryCode: "DE", countrySlug: "deutschland", lat: 52.52, lon: 13.405, population: 3644826, image: img("photo-1560969184-10fe8719e047") },
  { slug: "muenchen", name: "München", country: "Deutschland", countryCode: "DE", countrySlug: "deutschland", lat: 48.137, lon: 11.575, population: 1471508, image: img("photo-1595867818082-083862f3d630") },
  { slug: "hamburg", name: "Hamburg", country: "Deutschland", countryCode: "DE", countrySlug: "deutschland", lat: 53.551, lon: 9.993, population: 1841179, image: img("photo-1467269204594-9661b134dd2b") },
  { slug: "new-york", name: "New York", country: "USA", countryCode: "US", countrySlug: "usa", lat: 40.7128, lon: -74.006, population: 8336817, image: img("photo-1496442226666-8d4d0e62e6e9") },
  { slug: "london", name: "London", country: "Großbritannien", countryCode: "GB", countrySlug: "grossbritannien", lat: 51.5074, lon: -0.1278, population: 8961989, image: img("photo-1513635269975-59663e0ac1ad") },
  { slug: "paris", name: "Paris", country: "Frankreich", countryCode: "FR", countrySlug: "frankreich", lat: 48.8566, lon: 2.3522, population: 2140526, image: img("photo-1502602898657-3e91760cbb34") },
  { slug: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", countrySlug: "japan", lat: 35.6762, lon: 139.6503, population: 13929286, image: img("photo-1540959733332-eab4deabeeaf") },
  { slug: "dubai", name: "Dubai", country: "VAE", countryCode: "AE", countrySlug: "vae", lat: 25.2048, lon: 55.2708, population: 3331420, image: img("photo-1512453979798-5ea266f8880c") },
  { slug: "sydney", name: "Sydney", country: "Australien", countryCode: "AU", countrySlug: "australien", lat: -33.8688, lon: 151.2093, population: 5312163, image: img("photo-1506973035872-a4ec16b8e8d9") },
  { slug: "rio-de-janeiro", name: "Rio de Janeiro", country: "Brasilien", countryCode: "BR", countrySlug: "brasilien", lat: -22.9068, lon: -43.1729, population: 6748000, image: img("photo-1483729558449-99ef09a8c325") },
  { slug: "nairobi", name: "Nairobi", country: "Kenia", countryCode: "KE", countrySlug: "kenia", lat: -1.2921, lon: 36.8219, population: 4397073, image: img("photo-1580060839134-75a5edca2e99") },
  { slug: "moskau", name: "Moskau", country: "Russland", countryCode: "RU", countrySlug: "russland", lat: 55.7558, lon: 37.6173, population: 12615279, image: img("photo-1547448415-e9f5b28e570d") },
  { slug: "rom", name: "Rom", country: "Italien", countryCode: "IT", countrySlug: "italien", lat: 41.9028, lon: 12.4964, population: 2872800, image: img("photo-1552832230-c0197dd311b5") },
  { slug: "istanbul", name: "Istanbul", country: "Türkei", countryCode: "TR", countrySlug: "tuerkei", lat: 41.0082, lon: 28.9784, population: 15462452, image: img("photo-1541432901042-2d8bd64b4a9b") },
  { slug: "tunis", name: "Tunis", country: "Tunesien", countryCode: "TN", countrySlug: "tunesien", lat: 36.8065, lon: 10.1815, population: 638845, image: img("photo-1518623489648-a173ef7824f3") },
  { slug: "casablanca", name: "Casablanca", country: "Marokko", countryCode: "MA", countrySlug: "marokko", lat: 33.5731, lon: -7.5898, population: 3359818, image: img("photo-1577147443647-81856d5151af") },
  { slug: "marrakesch", name: "Marrakesch", country: "Marokko", countryCode: "MA", countrySlug: "marokko", lat: 31.6295, lon: -7.9811, population: 928850, image: img("photo-1597212618440-806262de4f6b") },
];

// The 8 shown in the dashboard "Weather worldwide" grid (matches the design).
export const WORLD_GRID_SLUGS = [
  "new-york", "london", "tokyo", "dubai", "sydney", "rio-de-janeiro", "nairobi", "moskau",
];

export const DEFAULT_CITY = CITIES[0]; // Berlin

// ── Rotating "Weather worldwide" pool ──────────────────────────────────────────
// A curated set of world capitals + major metropolises, EACH with a confirmed image
// (imageKey → CITY_IMAGES). The dashboard shows a rotating window into this pool, so the
// grid is never the same static eight; only the shown subset has its weather fetched, so it
// stays performant. Compact tuples keep the list readable: [slug, name, cc, lat, lon, imageKey].
type PoolTuple = [string, string, string, number, number, string];
const POOL_RAW: PoolTuple[] = [
  // Europe
  ["berlin", "Berlin", "DE", 52.52, 13.405, "berlin"],
  ["muenchen", "München", "DE", 48.137, 11.575, "muenchen"],
  ["wien", "Wien", "AT", 48.2082, 16.3738, "wien"],
  ["zuerich", "Zürich", "CH", 47.3769, 8.5417, "zuerich"],
  ["london", "London", "GB", 51.5074, -0.1278, "london"],
  ["edinburgh", "Edinburgh", "GB", 55.9533, -3.1883, "edinburgh"],
  ["dublin", "Dublin", "IE", 53.3498, -6.2603, "dublin"],
  ["paris", "Paris", "FR", 48.8566, 2.3522, "paris"],
  ["nizza", "Nizza", "FR", 43.7102, 7.262, "nizza"],
  ["madrid", "Madrid", "ES", 40.4168, -3.7038, "madrid"],
  ["barcelona", "Barcelona", "ES", 41.3851, 2.1734, "barcelona"],
  ["lissabon", "Lissabon", "PT", 38.7223, -9.1393, "lissabon"],
  ["rom", "Rom", "IT", 41.9028, 12.4964, "rom"],
  ["mailand", "Mailand", "IT", 45.4642, 9.19, "mailand"],
  ["venedig", "Venedig", "IT", 45.4408, 12.3155, "venedig"],
  ["athen", "Athen", "GR", 37.9838, 23.7275, "athen"],
  ["amsterdam", "Amsterdam", "NL", 52.3676, 4.9041, "amsterdam"],
  ["bruessel", "Brüssel", "BE", 50.8503, 4.3517, "bruessel"],
  ["stockholm", "Stockholm", "SE", 59.3293, 18.0686, "stockholm"],
  ["kopenhagen", "Kopenhagen", "DK", 55.6761, 12.5683, "kopenhagen"],
  ["helsinki", "Helsinki", "FI", 60.1699, 24.9384, "helsinki"],
  ["prag", "Prag", "CZ", 50.0755, 14.4378, "prag"],
  ["warschau", "Warschau", "PL", 52.2297, 21.0122, "warschau"],
  ["budapest", "Budapest", "HU", 47.4979, 19.0402, "budapest"],
  ["kiew", "Kiew", "UA", 50.4501, 30.5234, "kiew"],
  ["bukarest", "Bukarest", "RO", 44.4268, 26.1025, "bukarest"],
  ["moskau", "Moskau", "RU", 55.7558, 37.6173, "moskau"],
  ["istanbul", "Istanbul", "TR", 41.0082, 28.9784, "istanbul"],
  // Africa & Middle East
  ["dubai", "Dubai", "AE", 25.2048, 55.2708, "dubai"],
  ["kairo", "Kairo", "EG", 30.0444, 31.2357, "kairo"],
  ["nairobi", "Nairobi", "KE", -1.2921, 36.8219, "nairobi"],
  ["lagos", "Lagos", "NG", 6.5244, 3.3792, "lagos"],
  ["kapstadt", "Kapstadt", "ZA", -33.9249, 18.4241, "kapstadt"],
  ["johannesburg", "Johannesburg", "ZA", -26.2041, 28.0473, "johannesburg"],
  ["casablanca", "Casablanca", "MA", 33.5731, -7.5898, "casablanca"],
  ["marrakesch", "Marrakesch", "MA", 31.6295, -7.9811, "marrakesch"],
  // Asia
  ["tokyo", "Tokyo", "JP", 35.6762, 139.6503, "tokyo"],
  ["kyoto", "Kyoto", "JP", 35.0116, 135.7681, "kyoto"],
  ["osaka", "Osaka", "JP", 34.6937, 135.5023, "osaka"],
  ["singapur", "Singapur", "SG", 1.3521, 103.8198, "singapur"],
  ["hongkong", "Hongkong", "HK", 22.3193, 114.1694, "hongkong"],
  ["bangkok", "Bangkok", "TH", 13.7563, 100.5018, "bangkok"],
  ["shanghai", "Shanghai", "CN", 31.2304, 121.4737, "shanghai"],
  ["peking", "Peking", "CN", 39.9042, 116.4074, "peking"],
  ["seoul", "Seoul", "KR", 37.5665, 126.978, "seoul"],
  ["mumbai", "Mumbai", "IN", 19.076, 72.8777, "mumbai"],
  ["delhi", "Delhi", "IN", 28.7041, 77.1025, "delhi"],
  ["jakarta", "Jakarta", "ID", -6.2088, 106.8456, "jakarta"],
  ["taipei", "Taipei", "TW", 25.033, 121.5654, "taipei"],
  // Americas & Oceania
  ["new-york", "New York", "US", 40.7128, -74.006, "california"],
  ["chicago", "Chicago", "US", 41.8781, -87.6298, "chicago"],
  ["toronto", "Toronto", "CA", 43.6532, -79.3832, "toronto"],
  ["vancouver", "Vancouver", "CA", 49.2827, -123.1207, "vancouver"],
  ["bogota", "Bogotá", "CO", 4.711, -74.0721, "bogota"],
  ["rio-de-janeiro", "Rio de Janeiro", "BR", -22.9068, -43.1729, "sydney"],
  ["sydney", "Sydney", "AU", -33.8688, 151.2093, "sydney"],
  ["melbourne", "Melbourne", "AU", -37.8136, 144.9631, "melbourne"],
  ["auckland", "Auckland", "NZ", -36.8485, 174.7633, "auckland"],
];

// ISO-3166 → canonical English country slug (matches the countries table; resolvePlaceBySlug
// also falls back to the most-populous place for the slug, so a major city always resolves).
const CC_SLUG: Record<string, string> = {
  DE: "germany", AT: "austria", CH: "switzerland", GB: "united-kingdom", IE: "ireland",
  FR: "france", ES: "spain", PT: "portugal", IT: "italy", GR: "greece", NL: "netherlands",
  BE: "belgium", SE: "sweden", DK: "denmark", FI: "finland", CZ: "czechia", PL: "poland",
  HU: "hungary", UA: "ukraine", RO: "romania", RU: "russia", TR: "turkey",
  AE: "united-arab-emirates", EG: "egypt", KE: "kenya", NG: "nigeria", ZA: "south-africa",
  MA: "morocco", JP: "japan", SG: "singapore", HK: "hong-kong", TH: "thailand", CN: "china",
  KR: "south-korea", IN: "india", ID: "indonesia", TW: "taiwan", US: "united-states",
  CA: "canada", CO: "colombia", BR: "brazil", AU: "australia", NZ: "new-zealand",
};

export const WORLD_POOL: CityRef[] = POOL_RAW
  .filter(([, , , , , imgKey]) => CITY_IMAGES[imgKey]) // only cities whose curated image exists
  .map(([slug, name, cc, lat, lon, imgKey]) => ({
    slug, name, countryCode: cc, country: cc, countrySlug: CC_SLUG[cc] ?? "",
    lat, lon, image: imgUrl(CITY_IMAGES[imgKey]),
  }));

// Flagship lookup covers BOTH the CITIES set AND the rotating WORLD_POOL: the "Weather
// worldwide" grid links to pool cities by their localized slug ("/de/wetter/poland/warschau",
// "…/austria/wien"), whose German exonym has NO matching DB slug ("warsaw"/"vienna"). Without
// the pool here those grid links 404. Pool entries carry coords + a curated image, so they
// resolve directly. CITIES wins on a slug clash (its richer countrySlug/localized country).
export function findCity(slug: string): CityRef | undefined {
  return CITIES.find((c) => c.slug === slug) ?? WORLD_POOL.find((c) => c.slug === slug);
}
export function findCityByCountry(countrySlug: string, slug: string): CityRef | undefined {
  return CITIES.find((c) => c.countrySlug === countrySlug && c.slug === slug)
    ?? WORLD_POOL.find((c) => c.countrySlug === countrySlug && c.slug === slug);
}

/** A rotating window of `count` cities from the curated world pool. The offset advances with a
 *  slow time bucket (`bucket`, e.g. one step per revalidate window) so the grid keeps changing
 *  without ever repeating a city within one view. Deterministic → SSR-cache-friendly. */
export function worldGrid(count = 8, bucket = 0): CityRef[] {
  const n = WORLD_POOL.length;
  const start = ((bucket % n) + n) % n;
  return Array.from({ length: Math.min(count, n) }, (_, i) => WORLD_POOL[(start + i) % n]);
}

// Localized country display names for the flagship set.
export const COUNTRY_NAMES: Record<string, { de: string; en: string; fr: string }> = {
  DE: { de: "Deutschland", en: "Germany", fr: "Allemagne" },
  US: { de: "USA", en: "USA", fr: "États-Unis" },
  GB: { de: "Großbritannien", en: "United Kingdom", fr: "Royaume-Uni" },
  FR: { de: "Frankreich", en: "France", fr: "France" },
  JP: { de: "Japan", en: "Japan", fr: "Japon" },
  AE: { de: "VAE", en: "UAE", fr: "EAU" },
  AU: { de: "Australien", en: "Australia", fr: "Australie" },
  BR: { de: "Brasilien", en: "Brazil", fr: "Brésil" },
  KE: { de: "Kenia", en: "Kenya", fr: "Kenya" },
  RU: { de: "Russland", en: "Russia", fr: "Russie" },
  IT: { de: "Italien", en: "Italy", fr: "Italie" },
  TR: { de: "Türkei", en: "Turkey", fr: "Turquie" },
  TN: { de: "Tunesien", en: "Tunisia", fr: "Tunisie" },
  MA: { de: "Marokko", en: "Morocco", fr: "Maroc" },
};

export function countryName(code: string, locale: "de" | "en" | "fr"): string {
  return COUNTRY_NAMES[code]?.[locale] ?? code;
}
