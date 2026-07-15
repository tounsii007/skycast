import "server-only";
// DB-backed SEO data access — async equivalents of the hot reads in lib/seo/locations.ts,
// querying the Postgres places/countries/regions/place_aliases tables instead of the
// ~62 MB in-memory WORLD_PLACES array. Lets the SEO surface (sitemap, city pages,
// compare, hubs) scale to ~5M places without shipping/parsing a giant file or holding
// 1.3M objects in every server instance.
//
// MIGRATION NOTE: additive. Callers are switched over per surface (sitemap → pages →
// compare/hubs) in later iterations; once nothing imports lib/seo/world-places.ts the
// giant generated files are deleted. Semantics mirror locations.ts: most-populous wins
// a same-name collision (the loader's is_shadowed marks the non-primary same-(country,
// slug) places), exonyms via place_aliases, region disambiguation via region_slug.
import { query } from "./pool";
import { countrySlugFromCode } from "@/lib/slug";
import { countryName, cityPath } from "@/lib/seo/place-format";
import type { City } from "@/lib/world-cities";
import * as placesApi from "@/lib/api/places";
// PRIMARY = the Java backend's /api/v1/places tier (placesApi.*). Each exported function tries
// Java first and falls back to the node-postgres query below ONLY when the backend is unset or
// unreachable (client returns null) — ADR-0003: the app must still resolve/render without it.

interface PlaceRow {
  name: string;
  country_code: string;
  latitude: number | string;
  longitude: number | string;
  population: string | number;
  region_slug: string | null;
  slug?: string | null;
  is_shadowed?: boolean | null;
}
// slug + is_shadowed carry the DB canonical URL slug and shadow flag onto the City, so the pure
// lib/seo/place-format cityPath builds the exact canonical (2- vs 3-level) without a dataset lookup.
const COLS = "name, country_code, latitude, longitude, population, region_slug, slug, is_shadowed";
const toCity = (r: PlaceRow): City => ({
  name: r.name,
  countryCode: r.country_code,
  lat: Number(r.latitude),
  lon: Number(r.longitude),
  pop: Number(r.population),
  region: r.region_slug || undefined,
  slug: r.slug || undefined,
  shadowed: r.is_shadowed ?? undefined,
});

// Common short-form country aliases → ISO code (mirror lib/seo/locations.ts).
const COUNTRY_ALIASES: Record<string, string> = {
  usa: "US", us: "US", uk: "GB", uae: "AE", "south-korea": "KR",
  "north-korea": "KP", russia: "RU", czechia: "CZ", "czech-republic": "CZ",
};

// country slug → ISO code, cached once per process (~250 rows + aliases).
let _ccBySlug: Promise<Map<string, string>> | null = null;
function ccBySlug(): Promise<Map<string, string>> {
  if (!_ccBySlug) {
    _ccBySlug = query<{ slug: string; code: string }>("SELECT slug, code FROM countries")
      .then((rows) => {
        const m = new Map(rows.map((r) => [r.slug, r.code]));
        for (const [a, cc] of Object.entries(COUNTRY_ALIASES)) m.set(a, cc);
        return m;
      })
      .catch((e) => {
        _ccBySlug = null; // a failed load is not cached
        throw e;
      });
  }
  return _ccBySlug;
}

/** country slug ('germany', 'usa') → ISO code ('DE', 'US'), or undefined. */
export async function countryCodeForSlug(slug: string): Promise<string | undefined> {
  return (await ccBySlug()).get(slug);
}

/** Resolve a BARE city slug → the most-populous city of that name worldwide, with an
 *  exonym (place_aliases) fallback. Mirrors resolveCityLoose([slug]). */
export async function resolveBareSlug(slug: string): Promise<City | null> {
  const rows = await query<PlaceRow>(
    `SELECT ${COLS} FROM places WHERE slug = $1 ORDER BY population DESC LIMIT 1`,
    [slug],
  );
  if (rows.length) return toCity(rows[0]);
  const alias = await query<PlaceRow>(
    `SELECT ${COLS.split(", ").map((c) => `p.${c}`).join(", ")}
       FROM place_aliases a JOIN places p ON p.id = a.place_id
      WHERE a.alias_slug = $1 ORDER BY p.population DESC LIMIT 1`,
    [slug],
  );
  return alias.length ? toCity(alias[0]) : null;
}

/** Resolve country/city (+ optional region) → a city. Mirrors resolveCityPath. */
export async function resolveCountryCity(
  countrySlug: string,
  citySlug: string,
  regionSlug?: string,
): Promise<City | null> {
  const cc = await countryCodeForSlug(countrySlug);
  if (!cc) return null;
  if (regionSlug) {
    const r = await query<PlaceRow>(
      `SELECT ${COLS} FROM places WHERE country_code = $1 AND slug = $2 AND region_slug = $3
        ORDER BY population DESC LIMIT 1`,
      [cc, citySlug, regionSlug],
    );
    if (r.length) return toCity(r[0]);
  }
  const rows = await query<PlaceRow>(
    `SELECT ${COLS} FROM places WHERE country_code = $1 AND slug = $2 ORDER BY population DESC LIMIT 1`,
    [cc, citySlug],
  );
  if (rows.length) return toCity(rows[0]);
  const alias = await query<PlaceRow>(
    `SELECT ${COLS.split(", ").map((c) => `p.${c}`).join(", ")}
       FROM place_aliases a JOIN places p ON p.id = a.place_id
      WHERE a.country_code = $1 AND a.alias_slug = $2 ORDER BY p.population DESC LIMIT 1`,
    [cc, citySlug],
  );
  return alias.length ? toCity(alias[0]) : null;
}

/** Resolve a /weather or /compare path's segments → a city, via the DB. Mirrors
 *  lib/seo/locations.ts resolveCityLoose semantics: 1 segment = bare slug (most-
 *  populous of that name worldwide, exonym fallback); 2 = country/city; 3 =
 *  country/region/city (region disambiguates a same-name collision). */
export async function resolveCityDb(segments: string[]): Promise<City | null> {
  if (placesApi.placesApiConfigured()) {
    const viaJava = await placesApi.resolveCity(segments);
    if (viaJava) return viaJava; // Java resolved it (PlaceJson ⊇ City)
    // null = backend down OR genuine miss; fall through to the SQL twin (same data) to be safe.
  }
  if (segments.length === 1) return resolveBareSlug(segments[0]);
  if (segments.length === 2) return resolveCountryCity(segments[0], segments[1]);
  if (segments.length === 3) return resolveCountryCity(segments[0], segments[2], segments[1]);
  return null;
}

/** ResolvedCity wrapper (mirrors lib/seo/locations) so callers keep using r.city / r.countrySlug /
 *  r.citySlug / r.region unchanged after switching to the async DB resolver. */
export interface ResolvedCity {
  city: City;
  countrySlug: string;
  citySlug: string;
  region?: string;
}

/** Resolve loose path segments → a ResolvedCity (Java-primary via resolveCityDb). Mirrors
 *  lib/seo/locations resolveCityLoose: 1 seg = bare slug; 2 = country/city; 3 = country/region/city.
 *  citySlug is the input tail; region only for the 3-level form (decorative). */
export async function resolveCityLoose(segments: string[]): Promise<ResolvedCity | null> {
  const city = await resolveCityDb(segments);
  if (!city) return null;
  return {
    city,
    countrySlug: countrySlugFromCode(city.countryCode),
    citySlug: segments[segments.length - 1] ?? city.slug ?? "",
    region: segments.length === 3 ? segments[1] : undefined,
  };
}

/** Top-N most-populous places worldwide (pop-desc). Mirrors topWorldCities. */
export async function topWorldCities(n: number): Promise<City[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.topWorldCities(n);
    if (j) return j;
  }
  const rows = await query<PlaceRow>(`SELECT ${COLS} FROM places ORDER BY population DESC LIMIT $1`, [n]);
  return rows.map(toCity);
}

/** Top-N most-populous places of a country (pop-desc). Mirrors topCitiesOf. */
export async function topCitiesOf(countryCode: string, n: number): Promise<City[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.topCitiesOf(countryCode, n);
    if (j) return j;
  }
  const rows = await query<PlaceRow>(
    `SELECT ${COLS} FROM places WHERE country_code = $1 ORDER BY population DESC LIMIT $2`,
    [countryCode, n],
  );
  return rows.map(toCity);
}

/** Sitemap population floor — the minimum population a primary place needs to enter the
 *  XML sitemap. Env-configurable (`SITEMAP_MIN_POP`, default 1) so the long tail can be
 *  RELEASED IN STAGES as the domain's crawl budget / authority grows: start high (e.g.
 *  1000) to submit only substantial places, lower over time toward 1. Must be applied
 *  IDENTICALLY across the count, the keyset page and the chunk boundaries or the chunks
 *  disagree. Values < 1 are clamped to 1 (pop=0 placeholders are noindex regardless). */
export function sitemapMinPop(): number {
  const v = Number(process.env.SITEMAP_MIN_POP);
  return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

/** How many distinct INDEXABLE city pages exist — primary (non-shadowed) places at/above
 *  the sitemap population floor. Drives sitemap chunk counting. */
export async function indexableCityPathCount(): Promise<number> {
  if (placesApi.placesApiConfigured()) {
    const n = await placesApi.indexableCityPathCount();
    if (n != null) return n;
  }
  const r = await query<{ n: string }>(
    // DEDUPE by (country_code, slug): same-named places in one country collapse to ONE
    // /weather/<c>/<slug> URL (the page folds them to the most-populous anyway), so the
    // sitemap never lists a place twice. Keep only the lowest-id row of each name group.
    `SELECT count(*)::bigint AS n FROM places p
       WHERE NOT p.is_shadowed AND p.population >= $1
         AND NOT EXISTS (SELECT 1 FROM places p2
               WHERE p2.country_code = p.country_code AND p2.slug = p.slug
                 AND NOT p2.is_shadowed AND p2.population >= $1 AND p2.id < p.id)`,
    [sitemapMinPop()],
  );
  return Number(r[0].n);
}

/** A KEYSET cursor into the indexable-places ordering (population DESC, id ASC). */
export interface CityCursor {
  pop: number;
  id: number;
}

/** The next page of indexable city paths `/weather/<countrySlug>/<slug>` — primary
 *  (non-shadowed) places with population >= 1 — after `cursor` (null = first page),
 *  ordered population DESC, id ASC. KEYSET pagination (NOT offset): O(limit) at ANY
 *  depth via the `places_indexable` partial index, so deep sitemap chunks stay fast
 *  (offset pagination was O(offset) → 25s+ for late chunks). Returns the paths plus the
 *  cursor to pass for the following page (null when exhausted). */
export async function indexableCityPathsAfter(
  cursor: CityCursor | null,
  limit: number,
): Promise<{ paths: string[]; next: CityCursor | null }> {
  if (placesApi.placesApiConfigured()) {
    const page = await placesApi.indexableCityPathsAfter(cursor, limit);
    if (page) return { paths: page.paths, next: page.next };
  }
  // The floor ($4/$2) is a bound param so a raised SITEMAP_MIN_POP applies to every page.
  const floor = sitemapMinPop();
  const floorP = cursor ? "$4" : "$2";
  const rows = await query<{ country_code: string; slug: string; population: string; id: string }>(
    // DEDUPE by (country_code, slug) — one URL per same-named place group (lowest id),
    // matching indexableCityPathCount + cityChunkBoundaries so counts/bounds/pages agree.
    `SELECT p.country_code, p.slug, p.population, p.id FROM places p
      WHERE (NOT p.is_shadowed AND p.population >= ${floorP})
        ${cursor ? "AND (p.population < $1 OR (p.population = $1 AND p.id > $2))" : ""}
        AND NOT EXISTS (SELECT 1 FROM places p2
              WHERE p2.country_code = p.country_code AND p2.slug = p.slug
                AND NOT p2.is_shadowed AND p2.population >= ${floorP} AND p2.id < p.id)
      ORDER BY p.population DESC, p.id
      LIMIT ${cursor ? "$3" : "$1"}`,
    cursor ? [cursor.pop, cursor.id, limit, floor] : [limit, floor],
  );
  const paths = rows.map((r) => `/weather/${countrySlugFromCode(r.country_code)}/${r.slug}`);
  const last = rows[rows.length - 1];
  const next = rows.length === limit && last ? { pop: Number(last.population), id: Number(last.id) } : null;
  return { paths, next };
}

/** Number of city sitemap chunks of `chunkSize` (ceil of the indexable count). */
export async function cityChunkCount(chunkSize: number): Promise<number> {
  return Math.ceil((await indexableCityPathCount()) / chunkSize);
}

/** cityChunkCount, degrading to 0 when the place store is unreachable (ADR-0003:
 *  the app must boot — and BUILD — without Postgres; the SEO surface shrinks to
 *  the static + non-city chunks instead of failing the whole sitemap family).
 *  Used by the sitemap chunk enumerator AND the /sitemap-index.xml route so the
 *  two can't disagree when the DB is down. */
export async function cityChunkCountSafe(chunkSize: number): Promise<number> {
  try {
    return await cityChunkCount(chunkSize);
  } catch (e) {
    console.warn(
      "[sitemap] place store unavailable — city chunks omitted:",
      e instanceof Error ? e.message : e,
    );
    return 0;
  }
}

/** Keyset START cursors for sitemap city chunks of size `chunkSize`. Returns the
 *  cursor BEFORE each chunk k≥1 (chunk 0 starts at null), i.e. the last indexable row
 *  of the previous chunk. One window pass over the `places_indexable` partial index
 *  (~362k rows) → cheap; cached per chunkSize. Lets sitemap(id) fetch chunk k via
 *  indexableCityPathsAfter(boundaries[k-1], chunkSize) with NO offset. */
const _boundaries = new Map<number, Promise<CityCursor[]>>();
export function cityChunkBoundaries(chunkSize: number): Promise<CityCursor[]> {
  let p = _boundaries.get(chunkSize);
  if (!p) {
    p = (async () => {
      if (placesApi.placesApiConfigured()) {
        const b = await placesApi.cityChunkBoundaries(chunkSize);
        if (b) return b;
      }
      const rows = await query<{ population: string; id: string }>(
        // Boundaries over the DEDUPED set (one row per country_code+slug, lowest id) so the
        // chunk edges line up with indexableCityPathsAfter's deduped stream.
        `SELECT population, id FROM (
           SELECT p.population, p.id, row_number() OVER (ORDER BY p.population DESC, p.id) AS rn
             FROM places p WHERE NOT p.is_shadowed AND p.population >= $2
               AND NOT EXISTS (SELECT 1 FROM places p2
                     WHERE p2.country_code = p.country_code AND p2.slug = p.slug
                       AND NOT p2.is_shadowed AND p2.population >= $2 AND p2.id < p.id)
         ) t WHERE rn % $1 = 0 ORDER BY rn`,
        [chunkSize, sitemapMinPop()],
      );
      return rows.map((r) => ({ pop: Number(r.population), id: Number(r.id) }));
    })().catch((e) => {
      _boundaries.delete(chunkSize);
      throw e;
    });
    _boundaries.set(chunkSize, p);
  }
  return p;
}

/** Distinct country slugs that have at least one place (for /country, /best-weather …). */
export async function allCountrySlugs(): Promise<string[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.allCountrySlugs();
    if (j) return j;
  }
  const rows = await query<{ country_code: string }>(`SELECT DISTINCT country_code FROM places`);
  return rows.map((r) => countrySlugFromCode(r.country_code));
}

// ── Geo proximity (internal linking) ─────────────────────────────────────────
const DEG = Math.PI / 180;
function haversine(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = (bLat - aLat) * DEG;
  const dLon = (bLon - aLon) * DEG;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * DEG) * Math.cos(bLat * DEG) * Math.sin(dLon / 2) ** 2;
  return 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/** Nearest OTHER cities to a place (great-circle), for internal linking. Mirrors
 *  locations.ts nearbyCities: a bbox window (widened once if sparse) fetched via the
 *  places_lat_lon index, then haversine-ranked in JS; same-name places excluded. The
 *  longitude window/proxy is cos-lat-corrected so the km-window stays ~square at any
 *  latitude. */
export async function nearbyCities(c: City, n: number): Promise<City[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.nearbyCities(c.lat, c.lon, c.name, n);
    if (j) return j;
  }
  const cosLat = Math.max(0.05, Math.cos(c.lat * DEG));
  for (const d of [1.6, 5]) {
    const rows = await query<PlaceRow>(
      `SELECT ${COLS} FROM places
        WHERE latitude BETWEEN $1::float8 AND $2::float8
          AND longitude BETWEEN $3::float8 AND $4::float8
          AND name <> $5
        ORDER BY (latitude - $6::float8) ^ 2 + ((longitude - $7::float8) * $8::float8) ^ 2 ASC
        LIMIT 300`,
      [c.lat - d, c.lat + d, c.lon - d / cosLat, c.lon + d / cosLat, c.name, c.lat, c.lon, cosLat],
    );
    if (rows.length >= n || d === 5) {
      return rows
        .map(toCity)
        .map((b) => ({ b, dist: haversine(c.lat, c.lon, b.lat, b.lon) }))
        .sort((x, y) => x.dist - y.dist)
        .slice(0, n)
        .map((x) => x.b);
    }
  }
  return [];
}

/** The single nearest city to arbitrary coordinates (e.g. an airport). Mirrors
 *  locations.ts nearestCityToCoord. */
export async function nearestCityToCoord(lat: number, lon: number): Promise<City | null> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.nearestCityToCoord(lat, lon);
    if (j) return j;
  }
  const cosLat = Math.max(0.05, Math.cos(lat * DEG));
  for (const d of [1.2, 6]) {
    const rows = await query<PlaceRow>(
      `SELECT ${COLS} FROM places
        WHERE latitude BETWEEN $1::float8 AND $2::float8
          AND longitude BETWEEN $3::float8 AND $4::float8
        ORDER BY (latitude - $5::float8) ^ 2 + ((longitude - $6::float8) * $7::float8) ^ 2 ASC
        LIMIT 60`,
      [lat - d, lat + d, lon - d / cosLat, lon + d / cosLat, lat, lon, cosLat],
    );
    if (rows.length) {
      const cities = rows.map(toCity);
      return cities.reduce((best, b) => (haversine(lat, lon, b.lat, b.lon) < haversine(lat, lon, best.lat, best.lon) ? b : best), cities[0]);
    }
  }
  return null;
}

/** Nearest REAL town/city (population ≥ 1000 AND admin1-tagged) to a coordinate — for
 *  ENRICHING a detected / clicked place with its full official name + region. A raw
 *  nearest-place query surfaces the micro districts/neighbourhoods that sit closer than
 *  the city centre (e.g. "Oberstadt" instead of "Marburg an der Lahn"); the population +
 *  region_slug filter skips those and returns the actual town. */
export async function nearestNamedPlace(lat: number, lon: number): Promise<City | null> {
  if (placesApi.placesApiConfigured()) {
    const viaJava = await placesApi.nearestNamedPlace(lat, lon);
    if (viaJava) return viaJava;
  }
  const cosLat = Math.max(0.05, Math.cos(lat * DEG));
  for (const d of [0.25, 1.0, 3.0]) {
    const rows = await query<PlaceRow>(
      `SELECT ${COLS} FROM places
        WHERE latitude BETWEEN $1::float8 AND $2::float8
          AND longitude BETWEEN $3::float8 AND $4::float8
          AND region_slug IS NOT NULL AND population >= 1000
        ORDER BY (latitude - $5::float8) ^ 2 + ((longitude - $6::float8) * $7::float8) ^ 2 ASC
        LIMIT 30`,
      [lat - d, lat + d, lon - d / cosLat, lon + d / cosLat, lat, lon, cosLat],
    );
    if (rows.length) {
      const cities = rows.map(toCity);
      return cities.reduce((best, b) => (haversine(lat, lon, b.lat, b.lon) < haversine(lat, lon, best.lat, best.lon) ? b : best), cities[0]);
    }
  }
  return null;
}

// ── Region hierarchy (admin1 hubs) ───────────────────────────────────────────
export interface ResolvedRegion {
  countryCode: string;
  countrySlug: string;
  regionSlug: string;
  regionName: string;
}

/** Resolve a /weather/<country>/<region> hub URL (2 segments, 2nd is an admin1 region
 *  that has cities) — or null. Mirrors locations.ts resolveRegion; only called after a
 *  real city of that slug misses. */
export async function resolveRegion(segments: string[]): Promise<ResolvedRegion | null> {
  if (segments.length !== 2) return null;
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.resolveRegion(segments);
    if (j) return j;
  }
  const cc = await countryCodeForSlug(segments[0]);
  if (!cc) return null;
  const rows = await query<{ name: string }>(
    `SELECT r.name FROM regions r
      WHERE r.country_code = $1 AND r.slug = $2
        AND EXISTS (SELECT 1 FROM places p WHERE p.country_code = $1 AND p.region_slug = $2)
      LIMIT 1`,
    [cc, segments[1]],
  );
  if (!rows.length) return null;
  return { countryCode: cc, countrySlug: countrySlugFromCode(cc), regionSlug: segments[1], regionName: rows[0].name || segments[1] };
}

/** English admin1 display name for a region slug, or the slug as fallback. */
export async function regionDisplayName(countryCode: string, regionSlug: string): Promise<string> {
  if (placesApi.placesApiConfigured()) {
    const viaJava = await placesApi.regionDisplayName(countryCode, regionSlug);
    if (viaJava != null) return viaJava;
  }
  const rows = await query<{ name: string }>(
    `SELECT name FROM regions WHERE country_code = $1 AND slug = $2 LIMIT 1`,
    [countryCode, regionSlug],
  );
  return rows[0]?.name || regionSlug;
}

/** Top-N most populous cities of an admin1 region (region hub page). Mirrors citiesInRegion. */
export async function citiesInRegion(countryCode: string, regionSlug: string, n: number): Promise<City[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.citiesInRegion(countryCode, regionSlug, n);
    if (j) return j;
  }
  const rows = await query<PlaceRow>(
    `SELECT ${COLS} FROM places WHERE country_code = $1 AND region_slug = $2 ORDER BY population DESC LIMIT $3`,
    [countryCode, regionSlug, n],
  );
  return rows.map(toCity);
}

/** Admin1 regions of a country that have ≥1 place, name-sorted, top-N (country hub). */
export async function regionsOf(countryCode: string, n = 24): Promise<Array<{ slug: string; name: string }>> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.regionsOf(countryCode, n);
    if (j) return j;
  }
  const rows = await query<{ slug: string; name: string }>(
    `SELECT DISTINCT r.slug, r.name
       FROM places p JOIN regions r ON r.country_code = p.country_code AND r.slug = p.region_slug
      WHERE p.country_code = $1 AND p.region_slug <> ''
      ORDER BY r.name LIMIT $2`,
    [countryCode, n],
  );
  return rows;
}

/** Every region-hub path (`/weather/<country>/<region>`) with ≥1 place — sitemap + SSG. */
export async function allRegionPaths(): Promise<string[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.allRegionPaths();
    if (j) return j;
  }
  const rows = await query<{ country_code: string; region_slug: string }>(
    `SELECT DISTINCT country_code, region_slug FROM places WHERE region_slug IS NOT NULL AND region_slug <> ''`,
  );
  return rows.map((r) => `/weather/${countrySlugFromCode(r.country_code)}/${r.region_slug}`);
}

/** Every country as { slug, name, cc, lat, lon } — coords from the country's most
 *  populous place, name-sorted. Mirrors allCountriesDetailed (for the /countries hub). */
export async function allCountriesDetailed(): Promise<Array<{ slug: string; name: string; cc: string; lat: number; lon: number }>> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.allCountriesDetailed();
    if (j) return j;
  }
  const rows = await query<{ country_code: string; latitude: number | string; longitude: number | string; name: string; slug: string }>(
    `SELECT DISTINCT ON (p.country_code) p.country_code, p.latitude, p.longitude, c.name, c.slug
       FROM places p JOIN countries c ON c.code = p.country_code
      ORDER BY p.country_code, p.population DESC`,
  );
  return rows
    .map((r) => ({ slug: r.slug, name: r.name, cc: r.country_code, lat: Number(r.latitude), lon: Number(r.longitude) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Geographic Europe (incl. transcontinental) — mirrors locations.ts EUROPE_CC. */
const EUROPE_CC = new Set([
  "DE", "FR", "IT", "ES", "GB", "PL", "RO", "NL", "BE", "CZ", "GR", "PT", "SE", "HU", "AT",
  "CH", "BG", "DK", "FI", "SK", "NO", "IE", "HR", "RS", "LT", "SI", "LV", "EE", "IS", "LU",
  "MT", "CY", "UA", "BA", "AL", "MK", "ME", "MD", "BY", "RU", "TR", "XK",
]);

/** Top-N most populous European cities (city-page "best weather in Europe" ranking). */
export async function topEuropeCities(n: number): Promise<City[]> {
  return (await topWorldCities(200)).filter((c) => EUROPE_CC.has(c.countryCode)).slice(0, n);
}

// ── Sitemap path generators ──────────────────────────────────────────────────
/** Top-N canonical city paths `/weather/<country>/<slug>` by population — the primary
 *  (non-shadowed) place per (country, slug). Mirrors topCityPaths: drives the sitemap's
 *  secondary per-city page types (air-quality/pollen/outdoor/faq) for the top slice. */
export async function topCityPaths(n: number): Promise<string[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.topCityPaths(n);
    if (j) return j;
  }
  const rows = await query<{ country_code: string; slug: string }>(
    `SELECT country_code, slug FROM places WHERE NOT is_shadowed ORDER BY population DESC, id LIMIT $1`,
    [n],
  );
  return rows.map((r) => `/weather/${countrySlugFromCode(r.country_code)}/${r.slug}`);
}

/** Up to `cap` canonical city paths, pop-desc, ALL with population >= minPop. Mirrors
 *  cityPathsAbovePop — the secondary page types noindex below their pop threshold, so
 *  the sitemap must never list a sub-threshold one. */
export async function cityPathsAbovePop(minPop: number, cap: number): Promise<string[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.cityPathsAbovePop(minPop, cap);
    if (j) return j;
  }
  const rows = await query<{ country_code: string; slug: string }>(
    `SELECT country_code, slug FROM places WHERE NOT is_shadowed AND population >= $1
      ORDER BY population DESC, id LIMIT $2`,
    [minPop, cap],
  );
  return rows.map((r) => `/weather/${countrySlugFromCode(r.country_code)}/${r.slug}`);
}

/** Region-qualified 3-level paths for SHADOWED same-name places (the non-most-populous
 *  twin of a name in a country) that carry a region — so each shadowed twin gets its
 *  own crawlable URL. Mirrors shadowedCityPaths. Deduped. */
export async function shadowedCityPaths(): Promise<string[]> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.shadowedCityPaths();
    if (j) return j;
  }
  const rows = await query<{ country_code: string; region_slug: string; slug: string }>(
    `SELECT country_code, region_slug, slug FROM places
      WHERE is_shadowed AND region_slug IS NOT NULL AND region_slug <> ''`,
  );
  const out = new Set<string>();
  for (const r of rows) out.add(`/weather/${countrySlugFromCode(r.country_code)}/${r.region_slug}/${r.slug}`);
  return [...out];
}

// ── Distinct-place counts (cities directory) ─────────────────────────────────
/** Distinct-place count per country (ISO-2 → count), whole set. Java-first. */
export async function cityCounts(): Promise<Record<string, number>> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.cityCounts();
    if (j) return j;
  }
  const rows = await query<{ country_code: string; n: string }>(
    `SELECT country_code, count(DISTINCT slug) AS n FROM places GROUP BY country_code`,
  );
  const m: Record<string, number> = {};
  for (const r of rows) m[r.country_code] = Number(r.n);
  return m;
}

/** Distinct-place count for one country. Java-first. Mirrors cityCountOf. */
export async function cityCountOf(countryCode: string): Promise<number> {
  if (placesApi.placesApiConfigured()) {
    const n = await placesApi.cityCountOf(countryCode);
    if (n != null) return n;
  }
  const r = await query<{ n: string }>(
    `SELECT count(DISTINCT slug) AS n FROM places WHERE country_code = $1`,
    [countryCode],
  );
  return Number(r[0]?.n ?? 0);
}

// ── generateStaticParams ─────────────────────────────────────────────────────
/** Top-N canonical city path params {slug:[country,city]} for generateStaticParams. Java-first.
 *  Mirrors topCityParams (deduped top-N by population). */
export async function topCityParams(n: number): Promise<Array<{ slug: string[] }>> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.topCityParams(n);
    if (j) return j.map((p) => ({ slug: [p.country, p.city] }));
  }
  const rows = await query<{ country_code: string; slug: string }>(
    `SELECT country_code, slug FROM places WHERE NOT is_shadowed ORDER BY population DESC, id LIMIT $1`,
    [n],
  );
  return rows.map((r) => ({ slug: [countrySlugFromCode(r.country_code), r.slug] }));
}

// ── Loose place resolution (best-time-to-visit: country-first, else city) ─────
export interface ResolvedPlace {
  lat: number;
  lon: number;
  name: string;
  countryCode: string;
  isCountry: boolean;
  slug: string;
  pop: number;
}
/** Country-first loose place resolution. Java-first; the SQL fallback composes country → largest
 *  city, else bare city (exonym). Mirrors locations.ts resolvePlaceLoose. */
export async function resolvePlaceLoose(slug: string): Promise<ResolvedPlace | null> {
  if (placesApi.placesApiConfigured()) {
    const j = await placesApi.resolvePlaceLoose(slug);
    if (j) return j;
  }
  const cc = await countryCodeForSlug(slug);
  if (cc) {
    const top = await topCitiesOf(cc, 1);
    if (top[0]) {
      return { lat: top[0].lat, lon: top[0].lon, name: countryName(cc), countryCode: cc, isCountry: true, slug: countrySlugFromCode(cc), pop: Number.MAX_SAFE_INTEGER };
    }
  }
  const city = await resolveBareSlug(slug);
  if (city) {
    return { lat: city.lat, lon: city.lon, name: city.name, countryCode: city.countryCode, isCountry: false, slug: city.slug ?? slug, pop: city.pop };
  }
  return null;
}

/** The single most-populous place of EVERY country (≈ its primary city), as City objects.
 *  Mirrors locations.ts primaryCityPerCountry. Used by the compare-pairs sitemap builder. */
export async function primaryCityPerCountry(): Promise<City[]> {
  const rows = await query<PlaceRow>(
    `SELECT DISTINCT ON (country_code) ${COLS} FROM places ORDER BY country_code, population DESC`,
  );
  return rows.map(toCity);
}

/** Every country as {slug,name}, name-sorted. Derived from allCountriesDetailed (Java-first). */
export async function allCountries(): Promise<Array<{ slug: string; name: string }>> {
  const detailed = await allCountriesDetailed();
  return detailed.map((c) => ({ slug: c.slug, name: c.name }));
}

/** Disambiguated single-string slug for the loose verticals (/best-time-to-visit): the WORLDWIDE
 *  most-populous city of a name keeps the bare slug; every other same-named city is qualified
 *  (cs/slug or cs/region/slug). Java-first (resolve the bare slug worldwide, compare coords).
 *  Mirrors locations.ts looseCitySlug. */
export async function looseCitySlug(c: City): Promise<string> {
  const slug = c.slug;
  if (!slug) return cityPath(c).replace(/^\/weather\//, "");
  const top = placesApi.placesApiConfigured()
    ? await placesApi.resolveCity([slug])
    : await resolveBareSlug(slug);
  if (top && top.lat === c.lat && top.lon === c.lon) return slug; // worldwide winner → bare slug
  return cityPath(c).replace(/^\/weather\//, ""); // qualified: cs/slug or cs/region/slug
}
