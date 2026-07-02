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
import type { City } from "@/lib/world-cities";

interface PlaceRow {
  name: string;
  country_code: string;
  latitude: number | string;
  longitude: number | string;
  population: string | number;
  region_slug: string | null;
}
const COLS = "name, country_code, latitude, longitude, population, region_slug";
const toCity = (r: PlaceRow): City => ({
  name: r.name,
  countryCode: r.country_code,
  lat: Number(r.latitude),
  lon: Number(r.longitude),
  pop: Number(r.population),
  region: r.region_slug || undefined,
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
  if (segments.length === 1) return resolveBareSlug(segments[0]);
  if (segments.length === 2) return resolveCountryCity(segments[0], segments[1]);
  if (segments.length === 3) return resolveCountryCity(segments[0], segments[2], segments[1]);
  return null;
}

/** Top-N most-populous places worldwide (pop-desc). Mirrors topWorldCities. */
export async function topWorldCities(n: number): Promise<City[]> {
  const rows = await query<PlaceRow>(`SELECT ${COLS} FROM places ORDER BY population DESC LIMIT $1`, [n]);
  return rows.map(toCity);
}

/** Top-N most-populous places of a country (pop-desc). Mirrors topCitiesOf. */
export async function topCitiesOf(countryCode: string, n: number): Promise<City[]> {
  const rows = await query<PlaceRow>(
    `SELECT ${COLS} FROM places WHERE country_code = $1 ORDER BY population DESC LIMIT $2`,
    [countryCode, n],
  );
  return rows.map(toCity);
}

/** How many distinct INDEXABLE city pages exist — primary (non-shadowed) places that
 *  are indexable (population >= 1). Drives sitemap chunk counting. */
export async function indexableCityPathCount(): Promise<number> {
  const r = await query<{ n: string }>(
    `SELECT count(*)::bigint AS n FROM places WHERE NOT is_shadowed AND population >= 1`,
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
  const rows = await query<{ country_code: string; slug: string; population: string; id: string }>(
    `SELECT country_code, slug, population, id FROM places
      WHERE (NOT is_shadowed AND population >= 1)
        ${cursor ? "AND (population < $1 OR (population = $1 AND id > $2))" : ""}
      ORDER BY population DESC, id
      LIMIT ${cursor ? "$3" : "$1"}`,
    cursor ? [cursor.pop, cursor.id, limit] : [limit],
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
    p = query<{ population: string; id: string }>(
      `SELECT population, id FROM (
         SELECT population, id, row_number() OVER (ORDER BY population DESC, id) AS rn
           FROM places WHERE NOT is_shadowed AND population >= 1
       ) t WHERE rn % $1 = 0 ORDER BY rn`,
      [chunkSize],
    )
      .then((rows) => rows.map((r) => ({ pop: Number(r.population), id: Number(r.id) })))
      .catch((e) => {
        _boundaries.delete(chunkSize);
        throw e;
      });
    _boundaries.set(chunkSize, p);
  }
  return p;
}

/** Distinct country slugs that have at least one place (for /country, /best-weather …). */
export async function allCountrySlugs(): Promise<string[]> {
  const rows = await query<{ country_code: string }>(`SELECT DISTINCT country_code FROM places`);
  return rows.map((r) => countrySlugFromCode(r.country_code));
}
