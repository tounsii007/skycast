import type { CityRef } from "./types";
import { imgUrl } from "./city-images";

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
  { slug: "nairobi", name: "Nairobi", country: "Kenia", countryCode: "KE", countrySlug: "kenia", lat: -1.2921, lon: 36.8219, population: 4397073, image: img("photo-1611348586804-61bf6c080437") },
  { slug: "moskau", name: "Moskau", country: "Russland", countryCode: "RU", countrySlug: "russland", lat: 55.7558, lon: 37.6173, population: 12615279, image: img("photo-1547448415-e9f5b28e570d") },
  { slug: "rom", name: "Rom", country: "Italien", countryCode: "IT", countrySlug: "italien", lat: 41.9028, lon: 12.4964, population: 2872800, image: img("photo-1552832230-c0197dd311b5") },
  { slug: "istanbul", name: "Istanbul", country: "Türkei", countryCode: "TR", countrySlug: "tuerkei", lat: 41.0082, lon: 28.9784, population: 15462452, image: img("photo-1541432901042-2d8bd64b4a9b") },
  { slug: "tunis", name: "Tunis", country: "Tunesien", countryCode: "TN", countrySlug: "tunesien", lat: 36.8065, lon: 10.1815, population: 638845, image: img("photo-1577147443647-81856d5151af") },
  { slug: "casablanca", name: "Casablanca", country: "Marokko", countryCode: "MA", countrySlug: "marokko", lat: 33.5731, lon: -7.5898, population: 3359818, image: img("photo-1577147443647-81856d5151af") },
  { slug: "marrakesch", name: "Marrakesch", country: "Marokko", countryCode: "MA", countrySlug: "marokko", lat: 31.6295, lon: -7.9811, population: 928850, image: img("photo-1597212618440-806262de4f6b") },
];

// The 8 shown in the dashboard "Weather worldwide" grid (matches the design).
export const WORLD_GRID_SLUGS = [
  "new-york", "london", "tokyo", "dubai", "sydney", "rio-de-janeiro", "nairobi", "moskau",
];

export const DEFAULT_CITY = CITIES[0]; // Berlin

export function findCity(slug: string): CityRef | undefined {
  return CITIES.find((c) => c.slug === slug);
}
export function findCityByCountry(countrySlug: string, slug: string): CityRef | undefined {
  return CITIES.find((c) => c.countrySlug === countrySlug && c.slug === slug);
}
export function worldGrid(): CityRef[] {
  return WORLD_GRID_SLUGS.map((s) => CITIES.find((c) => c.slug === s)!).filter(Boolean);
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
