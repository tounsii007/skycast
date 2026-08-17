import "server-only";
// SERVER-ONLY client for the Java backend's SEO/places tier (/api/v1/places/*). This is the
// PRIMARY source for every place/SEO query: city resolution, rankings, country/region hubs,
// distinct-place counts, geo-proximity and the sitemap path streams — all now computed in Java
// (JdbcTemplate over Postgres) instead of the ~2.3 GB in-memory world-places set or node-postgres.
//
// This is the SOLE data path for the SEO surface: lib/db/seo, lib/db/places and lib/seo/inventory
// call these and nothing else — there is no node-postgres fallback. Best-effort by design: every
// function returns null (or the caller degrades to []/not-found) on ANY failure — backend unset,
// unreachable, timeout, non-200. The base URL is the SERVER-side origin WEATHERVIO_BACKEND_ORIGIN
// (e.g. http://api:8080), NOT the public NEXT_PUBLIC_ one — these calls never leave the private network.
import type { City } from "@/lib/world-cities";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "./internal-auth";

const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const PLACES = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1/places` : "";
// Interactive reads (resolve, top-N, nearby, in-view) must stay snappy so a page never hangs.
const TIMEOUT_MS = 6000;
// Whole-table SSG/sitemap aggregates (indexable count, chunk boundaries, path streams, country
// rollups) scan up to ~7.4M rows and legitimately take several seconds; they run under ISR
// (revalidate 86_400), not on the interactive path, so they get a generous ceiling. Without this
// the count/boundaries calls hit the 6s cap on a cold DB and the sitemap silently drops all city
// chunks (there is no node-postgres fallback to mask it any more).
const BULK_TIMEOUT_MS = 30_000;

// The JSON a place endpoint returns: the City fields PLUS the DB canonical slug + shadow flag
// (used by the front-end cityPath to pick the 2- vs 3-level URL without re-slugifying the name).
export interface PlaceJson extends City {
  slug?: string;
  shadowed?: boolean;
}
export interface ResolvedRegionJson {
  countryCode: string;
  countrySlug: string;
  regionSlug: string;
  regionName: string;
}
export interface ResolvedPlaceJson {
  lat: number;
  lon: number;
  name: string;
  countryCode: string;
  isCountry: boolean;
  slug: string;
  pop: number;
}
export interface CountryDetailJson {
  slug: string;
  name: string;
  cc: string;
  lat: number;
  lon: number;
}
export interface CityCursorJson {
  pop: number;
  id: number;
}
export interface CityPageJson {
  paths: string[];
  next: CityCursorJson | null;
}

type Query = Record<string, string | number | undefined | (string | number)[]>;

function qs(params?: Query): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) for (const item of v) sp.append(k, String(item));
    else sp.append(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** GET a places endpoint, returning the parsed JSON or null on ANY failure (incl. 404, which the
 *  resolve endpoints use for "not found"). `revalidate` sets the Next fetch-cache TTL (seconds). */
async function get<T>(path: string, params?: Query, revalidate = 3600, timeoutMs = TIMEOUT_MS): Promise<T | null> {
  if (!PLACES) return null;
  try {
    const res = await fetch(`${PLACES}${path}${qs(params)}`, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: INTERNAL_ACCEPT_HEADERS,
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ── Resolution ────────────────────────────────────────────────────────────────
/** Resolve /weather or /compare path segments → a place (or null). Mirrors resolveCityDb. */
export function resolveCity(segments: string[]): Promise<PlaceJson | null> {
  return get<PlaceJson>("/resolve", { segments });
}

/** country slug → ISO code, or null. Mirrors countryCodeForSlug. */
export async function countryCodeForSlug(slug: string): Promise<string | null> {
  const r = await get<{ code: string }>("/country-code", { slug });
  return r?.code ?? null;
}

/** Loosely resolve a place slug (country-first, else city). Mirrors resolvePlaceLoose. */
export function resolvePlaceLoose(slug: string): Promise<ResolvedPlaceJson | null> {
  return get<ResolvedPlaceJson>("/resolve-place", { slug });
}

/** Resolve a country/region hub. Mirrors resolveRegion. */
export function resolveRegion(segments: string[]): Promise<ResolvedRegionJson | null> {
  return get<ResolvedRegionJson>("/region", { segments });
}

// ── Rankings ────────────────────────────────────────────────────────────────
export function topWorldCities(n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top-world", { n });
}
export function topCitiesOf(countryCode: string, n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top", { country: countryCode, n });
}
export function topEuropeCities(n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top-europe", { n });
}
/** The most-populous place of every country. Mirrors primaryCityPerCountry. */
export function primaryCityPerCountry(): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/primary-cities", undefined, 86_400, BULK_TIMEOUT_MS);
}

// ── Countries / regions / hubs ──────────────────────────────────────────────
export function allCountriesDetailed(): Promise<CountryDetailJson[] | null> {
  return get<CountryDetailJson[]>("/weather-countries", undefined, 86_400, BULK_TIMEOUT_MS);
}
export function allCountrySlugs(): Promise<string[] | null> {
  return get<string[]>("/country-slugs", undefined, 86_400, BULK_TIMEOUT_MS);
}
export function cityCounts(): Promise<Record<string, number> | null> {
  return get<Record<string, number>>("/city-counts", undefined, 86_400, BULK_TIMEOUT_MS);
}
export async function cityCountOf(countryCode: string): Promise<number | null> {
  const r = await get<{ count: number }>("/city-count", { country: countryCode }, 86_400);
  return r?.count ?? null;
}
export function regionsOf(countryCode: string, n = 24): Promise<Array<{ slug: string; name: string }> | null> {
  return get<Array<{ slug: string; name: string }>>("/regions", { country: countryCode, n }, 86_400);
}
export function citiesInRegion(countryCode: string, regionSlug: string, n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/in-region", { country: countryCode, region: regionSlug, n });
}
export async function regionDisplayName(countryCode: string, regionSlug: string): Promise<string | null> {
  const r = await get<{ name: string }>("/region-name", { country: countryCode, region: regionSlug }, 86_400);
  return r?.name ?? null;
}

// ── Geo proximity ───────────────────────────────────────────────────────────
export function nearbyCities(lat: number, lon: number, excludeName: string, n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/nearby", { lat, lon, name: excludeName, n });
}
export function nearestCityToCoord(lat: number, lon: number): Promise<PlaceJson | null> {
  return get<PlaceJson>("/nearest", { lat, lon });
}
export function nearestNamedPlace(lat: number, lon: number): Promise<PlaceJson | null> {
  return get<PlaceJson>("/nearest-named", { lat, lon });
}

// ── Sitemap path generators ─────────────────────────────────────────────────
// All whole-table scans → BULK_TIMEOUT_MS (a cold count/boundaries pass over ~7.4M rows can take
// several seconds; the interactive 6s cap would drop city chunks from the sitemap).
export function allRegionPaths(): Promise<string[] | null> {
  return get<string[]>("/region-paths", undefined, 86_400, BULK_TIMEOUT_MS);
}
/** Indexable region-hub paths (≥ minCities places, city-slug collisions excluded). Mirrors regionHubPaths. */
export function regionHubPaths(minCities: number): Promise<string[] | null> {
  return get<string[]>("/region-hub-paths", { minCities }, 86_400, BULK_TIMEOUT_MS);
}
export function topCityPaths(n: number): Promise<string[] | null> {
  return get<string[]>("/top-paths", { n }, 86_400, BULK_TIMEOUT_MS);
}
export function topCityParams(n: number): Promise<Array<{ country: string; city: string }> | null> {
  return get<Array<{ country: string; city: string }>>("/top-params", { n }, 86_400, BULK_TIMEOUT_MS);
}
/** `strict` asks for a PURE population floor (no admin-seat exemption) — the micro-niche sitemap
 *  families need it to match their page-level 300k gate. Omitted when false so an older backend,
 *  which ignores unknown params anyway, keeps serving the identical URL and cache key. */
export function cityPathsAbovePop(minPop: number, cap: number, strict = false): Promise<string[] | null> {
  return get<string[]>("/paths-above-pop", { minPop, cap, strict: strict ? 1 : undefined }, 86_400, BULK_TIMEOUT_MS);
}
export function shadowedCityPaths(minPop: number): Promise<string[] | null> {
  return get<string[]>("/shadowed-paths", { minPop }, 86_400, BULK_TIMEOUT_MS);
}
export async function indexableCityPathCount(): Promise<number | null> {
  const r = await get<{ count: number }>("/sitemap/count", undefined, 86_400, BULK_TIMEOUT_MS);
  return r?.count ?? null;
}
export function cityChunkBoundaries(chunkSize: number): Promise<CityCursorJson[] | null> {
  return get<CityCursorJson[]>("/sitemap/boundaries", { chunkSize }, 86_400, BULK_TIMEOUT_MS);
}
export async function cityChunkCount(chunkSize: number): Promise<number | null> {
  const r = await get<{ count: number }>("/sitemap/chunk-count", { chunkSize }, 86_400, BULK_TIMEOUT_MS);
  return r?.count ?? null;
}
export function indexableCityPathsAfter(
  cursor: CityCursorJson | null,
  limit: number,
): Promise<CityPageJson | null> {
  return get<CityPageJson>("/sitemap/paths", {
    limit,
    cursorPop: cursor?.pop,
    cursorId: cursor?.id,
  }, 86_400, BULK_TIMEOUT_MS);
}

// ── Map selection ────────────────────────────────────────────────────────────
export interface CountryAnchorJson {
  cc: string;
  lat: number;
  lon: number;
  pop: number;
}
/** Top-`cap` places in a bbox above `minPop` (map pills). Antimeridian-aware server-side. */
export function placesInView(
  s: number, n: number, w: number, e: number, minPop: number, cap: number,
): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/in-view", { s, n, w, e, minPop, cap }, 300);
}
/** Per-country map label anchors, pop-sorted. */
export function countryAnchors(): Promise<CountryAnchorJson[] | null> {
  return get<CountryAnchorJson[]>("/anchors", undefined, 86_400);
}

// ── SEO inventory (dashboard denominator) ─────────────────────────────────────
export interface CountryCoverageJson {
  total: number;
  top: Array<{ cc: string; slug: string; name: string; urls: number }>;
}
/** Top-N countries by indexable city count + distinct-country total. Mirrors lib/seo/inventory. */
export function countryCoverage(minPop: number, limit: number): Promise<CountryCoverageJson | null> {
  return get<CountryCoverageJson>("/country-coverage", { minPop, limit }, 86_400, BULK_TIMEOUT_MS);
}
