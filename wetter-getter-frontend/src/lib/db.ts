import "server-only";
import { Pool } from "pg";
import type { GeoPlace } from "./types";
import { codeForCountrySlug } from "./countries";

// Direct read access to the SkyCast worldwide places store (Postgres, ~5M GeoNames
// rows). This is the same DB the weathervio backend uses; here the frontend reads it
// server-side for search/autocomplete and the long-tail SEO city routes. If the DB is
// unreachable we degrade gracefully to the curated flagship city list (see search()).

let pool: Pool | null = null;
let disabled = false;

function getPool(): Pool | null {
  if (disabled) return null;
  if (pool) return pool;
  try {
    pool = new Pool({
      host: process.env.POSTGRES_HOST ?? "localhost",
      port: Number(process.env.POSTGRES_PORT ?? 5432),
      database: process.env.POSTGRES_DB ?? "skycast",
      user: process.env.POSTGRES_USER ?? "skycast",
      password: process.env.POSTGRES_PASSWORD ?? "skycast",
      max: Number(process.env.POSTGRES_POOL_MAX ?? 6),
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 3000,
      ssl: process.env.POSTGRES_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    });
    pool.on("error", () => { /* keep the process alive on idle client errors */ });
    return pool;
  } catch {
    disabled = true;
    return null;
  }
}

const FLAG: Record<string, string> = {};
function flagEmoji(cc: string): string {
  if (FLAG[cc]) return FLAG[cc];
  const f = cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  FLAG[cc] = f;
  return f;
}
export { flagEmoji };

export async function searchPlaces(q: string, limit = 8): Promise<GeoPlace[]> {
  const query = q.trim();
  if (!query) return [];
  const p = getPool();
  if (!p) return [];
  try {
    // SUBSTRING match (≥3 chars) so long/compound names are findable by any part —
    // "am main" → Frankfurt/Hanau/… am Main, "an der lahn" → Marburg/Limburg an der Lahn.
    // Backed by GIN trigram indexes (places_name_trgm / places_ascii_trgm) so the
    // leading-wildcard %…% stays fast on 5M rows. Prefix matches are boosted to the top,
    // so normal typing ("berl" → Berlin) still ranks as before. For 1–2 char queries the
    // trigram index can't help, so keep the plain prefix match there.
    const ql = query.toLowerCase();
    const substr = ql.length >= 3;
    // For ≥3 chars, fold accents/umlauts (f_unaccent: München→munchen, Köln→koln) so
    // "munchen"/"koln"/"luneburg" find their cities — matched via the f_unaccent trigram
    // indexes (places_name_unaccent_trgm / places_ascii_unaccent_trgm). For 1–2 chars keep
    // the plain prefix path (fast via places_l{name,ascii}_prefix; trigram needs ≥3 chars).
    const col = (c: string) => (substr ? `f_unaccent(lower(${c}))` : `lower(${c})`);
    const val = (x: string) => (substr ? `f_unaccent(${x})` : x);
    const where = `${col("ascii_name")} LIKE ${val("$1")} OR ${col("name")} LIKE ${val("$1")}`;
    const isPrefix = `(${col("ascii_name")} LIKE ${val("$2")} OR ${col("name")} LIKE ${val("$2")})`;
    // Exact-name match ranks first: some major cities (München!) have population 0 in this
    // import, so a pure population sort buries them under smaller same-prefix towns.
    const isExact = `(${col("name")} = ${val("$4")} OR ${col("ascii_name")} = ${val("$4")})`;
    const pattern = substr ? `%${ql}%` : `${ql}%`;
    const prefix = `${ql}%`;
    // Relevance score: exact-name boost (so pop-0 major cities like München still win) +
    // prefix boost + population — but WEIGHTED so a big substring match (Frankfurt am Main,
    // pop 650k) still beats a pop-0 exact hamlet ("Am Main").
    const score = `(COALESCE(m.is_exact,false))::int::bigint * 250000 + (COALESCE(m.is_prefix,false))::int::bigint * 60000 + COALESCE(m.population,0)`;
    // Pipeline: (1) rank all matches, keep the top 40 (bounds the per-row parent lookups
    // for broad substrings), (2) attach each row's parent city, (3) dedup by
    // (name, country, PARENT) — so true duplicates ("München" hamlet rows) fold away but
    // same-named places in DIFFERENT cities stay listed ("Cappel · Marburg an der Lahn"
    // AND "Cappel · Langen"). OFFSET 0 = optimization fence (index match first).
    const { rows } = await p.query(
      `SELECT u.id, u.name, u.slug, u.ascii_name, u.latitude, u.longitude, u.country_code,
              u.admin1_code, u.timezone, u.population, u.feature_code, u.country_name, u.parent
         FROM (
           SELECT DISTINCT ON (f_unaccent(lower(t.name)), t.country_code, COALESCE(t.parent, ''))
                  t.*
             FROM (
               SELECT d.*,
                      -- Which city a small place belongs to (nearest prominent, non-district
                      -- place). Skipped when the hit is itself sizeable, and when a metropolis
                      -- sits at the very same coords (that's a duplicate/localised row of the
                      -- city itself — e.g. a pop-0 "München" row — not a district of it).
                      CASE
                        WHEN COALESCE(d.population, 0) >= 15000 THEN NULL
                        WHEN pc.name IS NULL THEN NULL
                        WHEN d.feature_code <> 'PPLX' AND pc.population >= 150000 AND pc.dist2 < 0.000225 THEN NULL
                        ELSE pc.name
                      END AS parent
                 FROM (
                   SELECT m.id, m.name, m.slug, m.ascii_name, m.latitude, m.longitude,
                          m.country_code, m.admin1_code, m.timezone, m.population, m.feature_code,
                          c.name AS country_name, ${score} AS score
                     FROM (
                       SELECT id, name, slug, ascii_name, latitude, longitude, country_code,
                              admin1_code, timezone, population, feature_code,
                              ${isExact} AS is_exact, ${isPrefix} AS is_prefix
                         FROM places
                        WHERE ${where}
                        OFFSET 0
                     ) m
                     LEFT JOIN countries c ON c.code = m.country_code
                    ORDER BY score DESC
                    LIMIT 40
                 ) d
                 LEFT JOIN LATERAL (
                   SELECT b.name, b.population,
                          ( (b.latitude - d.latitude)^2
                            + ((b.longitude - d.longitude) * cos(radians(d.latitude)))^2 ) AS dist2
                     FROM places b
                    WHERE COALESCE(d.population, 0) < 15000
                      AND b.country_code = d.country_code AND b.id <> d.id
                      AND b.population >= 15000 AND b.feature_code <> 'PPLX'
                      AND b.latitude BETWEEN d.latitude - 0.22 AND d.latitude + 0.22
                      AND b.longitude BETWEEN d.longitude - 0.33 AND d.longitude + 0.33
                    ORDER BY dist2 ASC
                    LIMIT 1
                 ) pc ON true
             ) t
            ORDER BY f_unaccent(lower(t.name)), t.country_code, COALESCE(t.parent, ''), t.score DESC
         ) u
        -- Tie-break equal scores: a self-standing place (no parent) beats a same-named
        -- hamlet inside some other city; GeoNames rows beat OSM rows.
        ORDER BY u.score DESC, (u.parent IS NULL) DESC, (u.id > 0) DESC
        LIMIT $3`,
      [pattern, prefix, limit, ql]
    );
    return rows.map((r: any) => ({
      id: Number(r.id),
      name: r.name,
      slug: r.slug,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country_name ?? r.country_code,
      countryCode: r.country_code,
      admin1: r.admin1_code ?? "",
      timezone: r.timezone ?? "auto",
      population: r.population ? Number(r.population) : null,
      featureCode: r.feature_code ?? "",
      parent: r.parent ?? null,
    }));
  } catch {
    disabled = false; // transient; allow retry next call
    return [];
  }
}

// Reverse-geocode GPS coords to the nearest real place (for "detect my location").
// Prefers a settlement of some size within a tight box, then falls back to the nearest
// place of any size — so it resolves to the actual town (e.g. Marburg an der Lahn).
export async function reverseGeocode(lat: number, lon: number): Promise<GeoPlace | null> {
  const p = getPool();
  if (!p) return null;
  const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  const query = async (minPop: number, box: number) => {
    const { rows } = await p.query(
      `SELECT p.id, p.name, p.slug, p.latitude, p.longitude, p.country_code,
              p.admin1_code, p.timezone, p.population, p.feature_code, c.name AS country_name,
              ( (p.latitude - $1) * (p.latitude - $1)
                + (p.longitude - $2) * (p.longitude - $2) * $5 * $5 ) AS dist
         FROM places p
         LEFT JOIN countries c ON c.code = p.country_code
        WHERE p.latitude BETWEEN $1 - $4 AND $1 + $4
          AND p.longitude BETWEEN $2 - ($4 / $5) AND $2 + ($4 / $5)
          AND p.population >= $3
        ORDER BY dist ASC
        LIMIT 1`,
      [lat, lon, minPop, box, cosLat]
    );
    return rows[0];
  };
  try {
    // A sizeable town nearby first; else the closest place of any size.
    const r = (await query(3000, 0.4)) || (await query(200, 0.25)) || (await query(0, 0.6));
    if (!r) return null;
    const pop = r.population ? Number(r.population) : null;
    return {
      id: Number(r.id), name: r.name, slug: r.slug, latitude: r.latitude, longitude: r.longitude,
      country: r.country_name ?? r.country_code, countryCode: r.country_code,
      admin1: r.admin1_code ?? "", timezone: r.timezone ?? "auto",
      population: pop, featureCode: r.feature_code ?? "",
      parent: await parentCityName(r.latitude, r.longitude, pop ?? 0, r.feature_code ?? "", r.country_code, Number(r.id)),
    };
  } catch { return null; }
}

// Which CITY a district/village belongs to: the nearest prominent (pop ≥ 15k, non-PPLX)
// place nearby. NULL for sizeable places themselves, and when a metropolis sits at the
// same coords (that's a duplicate row of the city itself, not its parent).
export async function parentCityName(
  lat: number, lon: number, population: number, featureCode: string, cc?: string, excludeId?: number
): Promise<string | null> {
  if (population >= 15000) return null;
  const p = getPool();
  if (!p) return null;
  try {
    const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const { rows } = await p.query(
      `SELECT b.name, b.population,
              ( (b.latitude - $1)^2 + ((b.longitude - $2) * $3)^2 ) AS dist2
         FROM places b
        WHERE b.population >= 15000 AND b.feature_code <> 'PPLX'
          AND ($4::text IS NULL OR b.country_code = $4)
          AND ($5::bigint IS NULL OR b.id <> $5)
          AND b.latitude BETWEEN $1 - 0.22 AND $1 + 0.22
          AND b.longitude BETWEEN $2 - 0.33 AND $2 + 0.33
        ORDER BY dist2 ASC
        LIMIT 1`,
      [lat, lon, cosLat, cc ?? null, excludeId ?? null]
    );
    const b = rows[0];
    if (!b) return null;
    if (featureCode !== "PPLX" && Number(b.population) >= 150000 && Number(b.dist2) < 0.000225) return null;
    return b.name as string;
  } catch { return null; }
}

// Top districts (PPLX) of a city, for "search the city → see its Stadtteile too".
// Small bbox around the city centre, deduped by name, biggest first.
export async function cityDistricts(
  lat: number, lon: number, cc: string, limit = 3, excludeName?: string
): Promise<GeoPlace[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const dLon = 0.09 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const { rows } = await p.query(
      `SELECT x.* FROM (
         SELECT DISTINCT ON (f_unaccent(lower(name)))
                id, name, slug, latitude, longitude, country_code, admin1_code,
                timezone, population, feature_code
           FROM places
          WHERE country_code = $3 AND feature_code = 'PPLX'
            AND latitude BETWEEN $1::float8 - 0.09 AND $1::float8 + 0.09
            AND longitude BETWEEN $2::float8 - $4::float8 AND $2::float8 + $4::float8
            AND ($5::text IS NULL OR f_unaccent(lower(name)) <> f_unaccent(lower($5::text)))
            -- Not itself a CITY: a same-named prominent non-PPLX row right next to the
            -- candidate means it's a neighbouring town's row (Wetzlar), not a district.
            AND NOT EXISTS (
              SELECT 1 FROM places s
               WHERE s.country_code = $3 AND s.feature_code <> 'PPLX' AND s.population >= 15000
                 AND f_unaccent(lower(s.name)) = f_unaccent(lower(places.name))
                 -- BETWEEN (not abs()<) so the (country, lat, lon) index can range-scan.
                 AND s.latitude BETWEEN places.latitude - 0.05 AND places.latitude + 0.05
                 AND s.longitude BETWEEN places.longitude - 0.05 AND places.longitude + 0.05
            )
          ORDER BY f_unaccent(lower(name)), population DESC NULLS LAST
       ) x
       ORDER BY x.population DESC NULLS LAST, x.id > 0 DESC
       LIMIT $6`,
      [lat, lon, cc, dLon, excludeName ?? null, limit]
    );
    return rows
      .map((r: any) => ({
        id: Number(r.id), name: r.name, slug: r.slug, latitude: r.latitude, longitude: r.longitude,
        country: r.country_code, countryCode: r.country_code, admin1: r.admin1_code ?? "",
        timezone: r.timezone ?? "auto", population: r.population ? Number(r.population) : null,
        featureCode: r.feature_code ?? "",
      }));
  } catch { return []; }
}

export interface NearbyCity { name: string; lat: number; lon: number; population: number }

// Cities near a point, for map labels. Uses the places_lat_lon index over a small
// bounding box, ranked by population. Longitude window is widened by 1/cos(lat) so the
// box is roughly square on the ground.
export async function nearbyCities(lat: number, lon: number, limit = 14): Promise<NearbyCity[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const dLat = 1.35;
    const dLon = Math.min(6, dLat / Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
    const { rows } = await p.query(
      `SELECT name, latitude, longitude, population
         FROM places
        WHERE latitude BETWEEN $1 AND $2 AND longitude BETWEEN $3 AND $4
          AND population > 20000
        ORDER BY population DESC
        LIMIT $5`,
      [lat - dLat, lat + dLat, lon - dLon, lon + dLon, limit]
    );
    return rows.map((r: any) => ({ name: r.name, lat: r.latitude, lon: r.longitude, population: Number(r.population) }));
  } catch { return []; }
}

export async function resolvePlaceBySlug(countrySlug: string, slug: string): Promise<GeoPlace | null> {
  const p = getPool();
  if (!p) return null;
  try {
    // Resolve a localized country segment ("spanien"/"allemagne") to its ISO code so we
    // pick the place in the RIGHT country; then prefer an English slug/name match; then
    // fall back to the most-populous place with this city slug so every URL form resolves.
    const cc = codeForCountrySlug(countrySlug) ?? "";
    const { rows } = await p.query(
      `SELECT p.id, p.name, p.latitude, p.longitude, p.country_code, p.admin1_code,
              p.timezone, p.population, p.feature_code, c.name AS country_name,
              (p.country_code = $3) AS code_match,
              (c.slug = $2 OR lower(c.name) = $2) AS name_match
         FROM places p
         LEFT JOIN countries c ON c.code = p.country_code
        WHERE p.slug = $1
        ORDER BY code_match DESC NULLS LAST, name_match DESC NULLS LAST, p.population DESC
        LIMIT 1`,
      [slug, countrySlug, cc]
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return {
      id: Number(r.id), name: r.name, slug: slug, latitude: r.latitude, longitude: r.longitude,
      country: r.country_name ?? r.country_code, countryCode: r.country_code,
      admin1: r.admin1_code ?? "", timezone: r.timezone ?? "auto",
      population: r.population ? Number(r.population) : null, featureCode: r.feature_code ?? "",
    };
  } catch {
    return null;
  }
}
