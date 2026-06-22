// SERVER-ONLY (by convention — keep out of client bundles): this imports the
// ~8 MB WORLD_PLACES dataset. Only import from server components, route
// handlers, sitemap.ts, and metadata — never from a "use client" module.
//
// The location → URL-slug layer for the SEO weather pages. Places come from
// WORLD_PLACES (GeoNames cities500 — EVERY town/village with pop ≥ 500 or an
// admin seat, ~234 k worldwide). The dataset has no admin1, so the canonical city
// URL is 2-level (/weather/<country>/<city>); a 3-level form
// (/weather/<country>/<region>/<city>) also resolves (region is informational).
// On a name collision within a country the most-populous place wins.
import { type City } from "@/lib/world-cities";
import { WORLD_PLACES as WORLD_CITIES } from "@/lib/seo/world-places";

const enRegion: Intl.DisplayNames | null = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null;
  }
})();

/** Stable ENGLISH country name from an ISO-3166 alpha-2 code (for slugs/SEO). */
export function countryName(cc: string): string {
  return enRegion?.of(cc.toUpperCase()) ?? cc;
}

/** URL-safe slug: diacritics folded, lowercased, non-alphanumerics → single dash. */
export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function countrySlug(cc: string): string {
  return slugify(countryName(cc));
}
export function citySlug(c: City): string {
  return slugify(c.name);
}

// Common short-form country aliases that resolve to the canonical slug.
const COUNTRY_ALIASES: Record<string, string> = {
  usa: "US",
  us: "US",
  uk: "GB",
  uae: "AE",
  "south-korea": "KR",
  "north-korea": "KP",
  russia: "RU",
  czechia: "CZ",
  "czech-republic": "CZ",
};

let bySlug: Map<string, City[]> | null = null;
let byCitySlug: Map<string, City[]> | null = null;
let countryBySlug: Map<string, string> | null = null;
function build(): void {
  if (bySlug) return;
  bySlug = new Map();
  byCitySlug = new Map();
  countryBySlug = new Map();
  for (const c of WORLD_CITIES) {
    const cs = countrySlug(c.countryCode);
    if (!countryBySlug.has(cs)) countryBySlug.set(cs, c.countryCode);
    const cit = citySlug(c);
    const key = `${cs}/${cit}`;
    const arr = bySlug.get(key);
    if (arr) arr.push(c);
    else bySlug.set(key, [c]);
    const carr = byCitySlug.get(cit);
    if (carr) carr.push(c);
    else byCitySlug.set(cit, [c]);
  }
  for (const [alias, cc] of Object.entries(COUNTRY_ALIASES)) countryBySlug.set(alias, cc);
}

export interface ResolvedCity {
  city: City;
  countrySlug: string;
  citySlug: string;
  /** The region segment if a 3-level URL was used (decorative — not validated). */
  region?: string;
}

/** Resolve a /weather/<…> path's segments to a city (most populous on a name
 *  collision), or null if it doesn't match. Accepts 2 or 3 segments. */
export function resolveCityPath(segments: string[]): ResolvedCity | null {
  build();
  if (segments.length < 2 || segments.length > 3) return null;
  const citS = segments[segments.length - 1];
  const region = segments.length === 3 ? segments[1] : undefined;
  const cc = countryBySlug!.get(segments[0]);
  if (!cc) return null;
  const cSlug = countrySlug(cc);
  const matches = bySlug!.get(`${cSlug}/${citS}`);
  if (!matches || matches.length === 0) return null;
  const city = matches.reduce((a, b) => (b.pop > a.pop ? b : a));
  return { city, countrySlug: cSlug, citySlug: citS, region };
}

/** Canonical 2-level path for a city. */
export function cityPath(c: City): string {
  return `/weather/${countrySlug(c.countryCode)}/${citySlug(c)}`;
}

/** Resolve an AQI/pollen slug: a BARE city slug (→ most populous city of that name
 *  worldwide) OR the canonical country/city form. */
export function resolveCityLoose(segments: string[]): ResolvedCity | null {
  build();
  if (segments.length === 1) {
    const matches = byCitySlug!.get(segments[0]);
    if (!matches || matches.length === 0) return null;
    const city = matches.reduce((a, b) => (b.pop > a.pop ? b : a));
    return { city, countrySlug: countrySlug(city.countryCode), citySlug: segments[0] };
  }
  return resolveCityPath(segments);
}

/** The top-N cities by population — for generateStaticParams (SSG); the long
 *  tail renders on-demand via ISR. De-duped by slug so Next gets unique params. */
export function topCityParams(n: number): { slug: string[] }[] {
  build();
  const seen = new Set<string>();
  const out: { slug: string[] }[] = [];
  for (const c of [...WORLD_CITIES].sort((a, b) => b.pop - a.pop)) {
    const cs = countrySlug(c.countryCode);
    const key = `${cs}/${citySlug(c)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ slug: [cs, citySlug(c)] });
    if (out.length >= n) break;
  }
  return out;
}

/** Nearest other cities to a place (great-circle), for internal linking. */
export function nearbyCities(c: City, n: number): City[] {
  build();
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: City) => {
    const dLat = R(b.lat - c.lat);
    const dLon = R(b.lon - c.lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(c.lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  return WORLD_CITIES.filter((b) => b !== c && b.name !== c.name)
    .map((b) => ({ b, d: dist(b) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n)
    .map((x) => x.b);
}

/** Resolve a country URL slug (canonical or alias) to its ISO code. */
export function countryCodeFromSlug(slug: string): string | null {
  build();
  return countryBySlug!.get(slug) ?? null;
}

/** The top-N most populous cities of a country (for the country hub page). */
export function topCitiesOf(countryCode: string, n: number): City[] {
  return WORLD_CITIES.filter((c) => c.countryCode === countryCode)
    .sort((a, b) => b.pop - a.pop)
    .slice(0, n);
}

/** Distinct canonical country slugs present in the dataset (sitemap + SSG). */
export function allCountrySlugs(): string[] {
  const set = new Set<string>();
  for (const c of WORLD_CITIES) set.add(countrySlug(c.countryCode));
  return [...set];
}

/** Every DISTINCT canonical city path (deduped by slug) — drives the sitemap. */
export function allCityPaths(): string[] {
  build();
  return [...bySlug!.keys()].map((key) => `/weather/${key}`);
}

/** Number of distinct city pages (for sitemap chunking). */
export function cityPathCount(): number {
  build();
  return bySlug!.size;
}
