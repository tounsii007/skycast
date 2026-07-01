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
    // Prefix + fuzzy match on name/ascii_name, ranked by population. Uses the
    // places_slug / places_pop indexes.
    const like = `${query.toLowerCase()}%`;
    const contains = `%${query.toLowerCase()}%`;
    const { rows } = await p.query(
      `SELECT p.id, p.name, p.ascii_name, p.latitude, p.longitude,
              p.country_code, p.admin1_code, p.timezone, p.population, p.feature_code,
              c.name AS country_name
         FROM places p
         LEFT JOIN countries c ON c.code = p.country_code
        WHERE lower(p.ascii_name) LIKE $1 OR lower(p.name) LIKE $1
           OR lower(p.ascii_name) LIKE $2 OR lower(p.name) LIKE $2
        ORDER BY (CASE WHEN lower(p.name) LIKE $1 OR lower(p.ascii_name) LIKE $1 THEN 0 ELSE 1 END),
                 p.population DESC
        LIMIT $3`,
      [like, contains, limit]
    );
    return rows.map((r: any) => ({
      id: Number(r.id),
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country_name ?? r.country_code,
      countryCode: r.country_code,
      admin1: r.admin1_code ?? "",
      timezone: r.timezone ?? "auto",
      population: r.population ? Number(r.population) : null,
      featureCode: r.feature_code ?? "",
    }));
  } catch {
    disabled = false; // transient; allow retry next call
    return [];
  }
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
      id: Number(r.id), name: r.name, latitude: r.latitude, longitude: r.longitude,
      country: r.country_name ?? r.country_code, countryCode: r.country_code,
      admin1: r.admin1_code ?? "", timezone: r.timezone ?? "auto",
      population: r.population ? Number(r.population) : null, featureCode: r.feature_code ?? "",
    };
  } catch {
    return null;
  }
}
