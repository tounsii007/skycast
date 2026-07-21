import "server-only";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { GeoPlace } from "./types";
import { codeForCountrySlug } from "./countries";
import { buildPlaceSearchSql, cleanRegionName } from "./utils";
import { indexableSqlWhere } from "./seo/pageQuality";
import type { Verdict } from "./feedback";

// Direct read access to the SkyCast worldwide places store (Postgres, ~5M GeoNames
// rows). This is the same DB the weathervio backend uses; here the frontend reads it
// server-side for search/autocomplete and the long-tail SEO city routes. If the DB is
// unreachable we degrade gracefully to the curated flagship city list (see search()).

let pool: Pool | null = null;
let disabled = false;

type StableCacheEntry = { expiresAt: number; value: Promise<unknown> };
const stableLookupCache = new Map<string, StableCacheEntry>();
const configuredStableCacheMax = Number(process.env.DB_LOOKUP_CACHE_MAX ?? 20000);
const STABLE_CACHE_MAX = Number.isFinite(configuredStableCacheMax)
  ? Math.min(100000, Math.max(100, configuredStableCacheMax))
  : 20000;
const PLACE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const LINK_TTL_MS = 24 * 60 * 60 * 1000;

/** Bounded per-replica LRU/TTL cache. The Promise value also coalesces concurrent cold renders. */
async function stableLookup<T>(
  key: string,
  ttlMs: number,
  load: () => Promise<T>,
  shouldKeep: (value: T) => boolean = () => true,
): Promise<T> {
  const now = Date.now();
  const hit = stableLookupCache.get(key);
  if (hit && hit.expiresAt > now) {
    stableLookupCache.delete(key);
    stableLookupCache.set(key, hit);
    return hit.value as Promise<T>;
  }
  if (hit) stableLookupCache.delete(key);

  const value = load();
  const entry: StableCacheEntry = { expiresAt: now + ttlMs, value };
  stableLookupCache.set(key, entry);
  while (stableLookupCache.size > STABLE_CACHE_MAX) {
    const oldest = stableLookupCache.keys().next().value as string | undefined;
    if (oldest === undefined) break;
    stableLookupCache.delete(oldest);
  }

  try {
    const result = await value;
    if (!shouldKeep(result) && stableLookupCache.get(key) === entry) {
      stableLookupCache.delete(key);
    }
    return result;
  } catch (error) {
    if (stableLookupCache.get(key) === entry) stableLookupCache.delete(key);
    throw error;
  }
}

function getPool(): Pool | null {
  if (disabled) return null;
  if (pool) return pool;
  const isProd = process.env.NODE_ENV === "production";
  // Never connect with the well-known dev default password in production. If POSTGRES_PASSWORD is
  // unset there, disable the pool (degrade to the curated flagship list) instead of silently using
  // "skycast" — a hardcoded credential is a security hole even on a private network.
  const password = process.env.POSTGRES_PASSWORD ?? (isProd ? undefined : "skycast");
  if (isProd && !password) {
    console.error("[db] POSTGRES_PASSWORD is unset in production — refusing to connect with a default password. Set it to enable the places DB.");
    disabled = true;
    return null;
  }
  try {
    pool = new Pool({
      host: process.env.POSTGRES_HOST ?? "localhost",
      port: Number(process.env.POSTGRES_PORT ?? 5432),
      database: process.env.POSTGRES_DB ?? "skycast",
      user: process.env.POSTGRES_USER ?? "skycast",
      password,
      max: Number(process.env.POSTGRES_POOL_MAX ?? 6),
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 3000,
      // Validate the server certificate by default when TLS is on; only skip it when the operator
      // explicitly opts in (POSTGRES_SSL_INSECURE=true) for a self-signed/internal cert.
      ssl: process.env.POSTGRES_SSL === "true"
        ? { rejectUnauthorized: process.env.POSTGRES_SSL_INSECURE !== "true" }
        : undefined,
    });
    pool.on("error", () => { /* keep the process alive on idle client errors */ });
    return pool;
  } catch {
    disabled = true;
    return null;
  }
}

/** Thrown when Postgres is UNREACHABLE (connection refused/timeout/terminated) — distinct
 *  from a query that ran and returned zero rows. Lets the page + sitemap routes return a
 *  5xx "retry later" during a DB outage instead of a 404 / empty sitemap, which Google
 *  would read as mass deletion and deindex the whole gazetteer. */
export class DbUnavailableError extends Error {
  constructor() { super("database unavailable"); this.name = "DbUnavailableError"; }
}

const CONN_CODES = new Set([
  "ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "EHOSTUNREACH", "ECONNRESET", "EPIPE",
  "57P01", "57P02", "57P03", "08000", "08001", "08003", "08004", "08006", "53300", "XX000",
]);
/** Is this error a connection/availability failure (vs. a normal query result)? */
function isConnErr(e: unknown): boolean {
  const err = e as { code?: string; message?: string } | null;
  if (err?.code && CONN_CODES.has(err.code)) return true;
  return /(econn|connect|timeout|terminat|pool|server closed|connection)/i.test(String(err?.message ?? ""));
}

const FLAG: Record<string, string> = {};
function flagEmoji(cc: string): string {
  if (FLAG[cc]) return FLAG[cc];
  const f = cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  FLAG[cc] = f;
  return f;
}
export { flagEmoji };

/** Generic parameterized read against the place store. Throws DbUnavailableError when the
 *  pool can't be created, so callers (SEO dashboard/ingest) can degrade; real query errors
 *  propagate. Mirrors the web/ app's `query` so the ported SEO history store works verbatim. */
export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const p = getPool();
  if (!p) throw new DbUnavailableError();
  const res = await p.query(text, params);
  return res.rows as T[];
}

export async function searchPlaces(q: string, limit = 8, biasCc?: string | null): Promise<GeoPlace[]> {
  const query = q.trim();
  if (!query) return [];
  const p = getPool();
  if (!p) return [];
  const cc = biasCc && /^[A-Za-z]{2}$/.test(biasCc) ? biasCc.toUpperCase() : null;
  try {
    // TOKENISED substring search: word ORDER doesn't matter and EVERY word must appear
    // somewhere in the name. "hammam sousse" and "sousse hammam" both require %hammam% AND
    // %sousse% → both find "Hammam Sousse". Each token matches start / middle / end of the
    // name, accent- and case-folded via f_unaccent(lower()) (München↔munchen, Köln↔koln).
    // ≥3-char tokens ride the GIN trigram indexes (places_name_unaccent_trgm /
    // places_ascii_unaccent_trgm) so the leading-wildcard %…% stays fast on 5M rows; a lone
    // 2-char token has no trigram to index on and falls back to a scan (rare, min is 2).
    // Tokenised, order-independent substring search (see buildPlaceSearchSql for the full
    // rationale): word ORDER doesn't matter and each word must appear somewhere in the name;
    // a lone 1–2 char token is capped to notable places so it stays fast without a 2-gram
    // index. Prefix boost keeps normal typing ("berl" → Berlin) ranked first; exact boost
    // rescues major cities imported with population 0 (München).
    const built = buildPlaceSearchSql(query, limit);
    if (!built) return [];
    const { where, isPrefix, isExact, innerTail, lIdx, xIdx, params } = built;
    const ccIdx = xIdx + 1; // extra placeholder for the home-country bias (may be null → no bias)
    // Relevance score: exact-name boost (so pop-0 major cities like München still win) +
    // prefix boost + population — but WEIGHTED so a big substring match (Frankfurt am Main,
    // pop 650k) still beats a pop-0 exact hamlet ("Am Main").
    // Home-country bias: a place in the visitor's own country gets +3,000,000 "virtual
    // population", so a domestic mid-size city ("sou" → Sousse/TN) outranks a bigger foreign
    // namesake (South Tangerang/ID) — but exact-name and prefix boosts still apply on top, and
    // when no country is passed ($ccIdx = NULL) the term is 0 (COALESCE guards the NULL compare).
    const score = `(COALESCE(m.is_exact,false))::int::bigint * 250000 + (COALESCE(m.is_prefix,false))::int::bigint * 60000 + (COALESCE(m.country_code = $${ccIdx}, false))::int::bigint * 3000000 + COALESCE(m.population,0)`;
    // Pipeline: (1) rank all matches, keep the top 60 (bounds the per-row parent lookups
    // for broad substrings), (2) attach each row's parent city, (3) dedup by
    // (name, country, PARENT) — so true duplicates ("München" hamlet rows) fold away but
    // same-named places in DIFFERENT cities stay listed ("Cappel · Marburg an der Lahn"
    // AND "Cappel · Langen"). OFFSET 0 = optimization fence (index match first).
    const { rows } = await p.query(
      `SELECT v.id, v.name, v.slug, v.ascii_name, v.latitude, v.longitude, v.country_code,
              v.admin1_code, v.timezone, v.population, v.feature_code, v.country_name, v.parent
         FROM (
        SELECT u.*, row_number() OVER (
                 PARTITION BY f_unaccent(lower(u.name))
                 ORDER BY u.score DESC, (u.parent IS NULL) DESC, (u.id > 0) DESC
               ) AS rn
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
                        ${innerTail}
                     ) m
                     LEFT JOIN countries c ON c.code = m.country_code
                    ORDER BY score DESC
                    LIMIT 60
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
         ) v
        -- Cap each distinct name to 2 entries overall so a swarm of same-named hamlets
        -- ("Am Main" ×4) can't crowd real cities (Hanau) out of the top results.
        WHERE v.rn <= 2
        -- Tie-break equal scores: a self-standing place (no parent) beats a same-named
        -- hamlet inside some other city; GeoNames rows beat OSM rows.
        ORDER BY v.score DESC, (v.parent IS NULL) DESC, (v.id > 0) DESC
        LIMIT $${lIdx}`,
      [...params, cc]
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
        ORDER BY dist ASC, (p.id > 0) DESC
        LIMIT 1`,
      [lat, lon, minPop, box, cosLat]
    );
    return rows[0];
  };
  try {
    // Tier 0: the user is STANDING IN a place (≤ ~1.3 km) — that place wins regardless of
    // size, so a pop-0 quarter like Borj Erras resolves to itself ("Borj Erras · Mahdia"),
    // not to the bigger neighbour. Then: a sizeable town nearby; else the closest place of
    // any size. GeoNames beats OSM on equal distance (Latin names, richer attributes).
    const r = (await query(0, 0.012)) || (await query(3000, 0.4)) || (await query(200, 0.25)) || (await query(0, 0.6));
    if (!r) return null;
    const pop = r.population ? Number(r.population) : null;
    return {
      id: Number(r.id), name: r.name, slug: r.slug, latitude: r.latitude, longitude: r.longitude,
      country: r.country_name ?? r.country_code, countryCode: r.country_code,
      admin1: r.admin1_code ?? "", timezone: r.timezone ?? "auto",
      population: pop, featureCode: r.feature_code ?? "",
      parent: await parentCityName(r.latitude, r.longitude, pop ?? 0, r.feature_code ?? "", r.country_code, Number(r.id), r.admin1_code, r.name),
    };
  } catch { return null; }
}

// ── Street-level reverse geocoding (Nominatim) with a persistent cache ─────────────────
// The places table only knows named towns/districts — never STREETS. For "detect my exact
// location" we additionally resolve the actual street via OpenStreetMap Nominatim, so the
// user sees "Neue Kasseler Straße · Marburg" instead of just the district "Waldtal". The
// result is cached permanently in Postgres, keyed by ~11 m rounded coords, so the external
// call happens ONCE per spot globally — not once per user. Fully best-effort: on any
// failure/timeout we return null and the caller keeps the district label.
let revgeoCacheReady = false;
async function ensureRevgeoCache(p: Pool): Promise<void> {
  if (revgeoCacheReady) return;
  await p.query(`CREATE TABLE IF NOT EXISTS revgeo_cache (
    key text PRIMARY KEY, street text, resolved_at timestamptz NOT NULL DEFAULT now())`);
  revgeoCacheReady = true;
}
// Nominatim fair-use: ≤1 req/s and a UA identifying the app. Serialize outbound calls with
// ≥1.1 s spacing (cache HITs skip this entirely, so at real traffic it almost never bites).
let _nomNext = 0;
async function nominatimSpacing(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, _nomNext - now);
  _nomNext = Math.max(now, _nomNext) + 1100;
  if (wait) await new Promise((r) => setTimeout(r, wait));
}

/** The nearest STREET name to these exact coords (or null if none/unreachable). Cached. */
export async function reverseGeocodeAddress(lat: number, lon: number): Promise<string | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`; // ~11 m granularity
  const p = getPool();
  if (p) {
    try {
      await ensureRevgeoCache(p);
      const { rows } = await p.query(
        `SELECT street, extract(epoch from now() - resolved_at) * 1000 AS age_ms FROM revgeo_cache WHERE key = $1`,
        [key]
      );
      const r = rows[0];
      if (r) {
        // A found street is permanent; a "no street" (null) is retried weekly (OSM may fill in).
        const ttl = r.street == null ? 7 * 24 * 3600 * 1000 : Infinity;
        if (Number(r.age_ms) <= ttl) return r.street ?? null;
      }
    } catch { /* fall through to a live lookup */ }
  }
  let street: string | null = null;
  try {
    await nominatimSpacing();
    const base = process.env.NOMINATIM_URL || "https://nominatim.openstreetmap.org";
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`${base}/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`, {
      signal: ctrl.signal,
      // Nominatim rejects requests without a UA; the URL identifies the app per their policy.
      headers: { "User-Agent": "WetterGetter.de/2.2 (+https://wettergetter.de)" },
    }).finally(() => clearTimeout(to));
    if (res.ok) {
      const a = (await res.json())?.address ?? {};
      // Prefer a real street; fall back through finer→coarser named features.
      street = a.road || a.pedestrian || a.footway || a.path || a.neighbourhood || a.suburb || a.hamlet || null;
    }
  } catch { /* network / timeout → cache the miss so we don't hammer OSM */ }
  if (p) {
    try {
      await p.query(
        `INSERT INTO revgeo_cache (key, street, resolved_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET street = EXCLUDED.street, resolved_at = now()`,
        [key, street]
      );
    } catch { /* best-effort */ }
  }
  return street;
}

// Validate a dashboard/section coordinate + name against the real place store. The overview
// and section pages are reached with ?lat&lon&name (from geolocation / a shared link). Without
// this, ANY name in the URL was shown verbatim as a city ("Ridha007"), and any cc as a country
// ("test"). Returns the REAL place iff one whose name matches sits at those coords (so the
// display is always DB truth, never client-supplied text); null → the caller must 404. With no
// name, falls back to the nearest real place (plain reverse-geocode).
export async function resolveCoordPlace(lat: number, lon: number, name?: string | null): Promise<GeoPlace | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  const q = (name ?? "").trim();
  if (!q) return reverseGeocode(lat, lon); // no name to verify → nearest real place
  const p = getPool();
  if (!p) return null;
  try {
    const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    // A place with THIS name must exist within ~22 km of these coords; else it's made up → null.
    const { rows } = await p.query(
      `SELECT p.id, p.name, p.slug, p.latitude, p.longitude, p.country_code, p.admin1_code,
              p.timezone, p.population, p.feature_code, c.name AS country_name, c.slug AS country_slug
         FROM places p LEFT JOIN countries c ON c.code = p.country_code
        WHERE (f_unaccent(lower(p.name)) = f_unaccent(lower($3)) OR f_unaccent(lower(p.ascii_name)) = f_unaccent(lower($3)))
          AND p.latitude BETWEEN $1::float8 - 0.2 AND $1::float8 + 0.2
          AND p.longitude BETWEEN $2::float8 - $4::float8 AND $2::float8 + $4::float8
        ORDER BY ((p.latitude - $1::float8)^2 + ((p.longitude - $2::float8) * $5::float8)^2) ASC
        LIMIT 1`,
      [lat, lon, q, 0.2 / cosLat, cosLat]
    );
    const r = rows[0];
    if (!r) return null;
    return {
      id: Number(r.id), name: r.name, slug: r.slug, latitude: r.latitude, longitude: r.longitude,
      country: r.country_name ?? r.country_code, countryCode: r.country_code,
      admin1: r.admin1_code ?? "", timezone: r.timezone ?? "auto",
      population: r.population ? Number(r.population) : null, featureCode: r.feature_code ?? "",
      countrySlug: r.country_slug ?? null,
      parent: await parentCityName(r.latitude, r.longitude, r.population ?? 0, r.feature_code ?? "", r.country_code, Number(r.id), r.admin1_code, r.name),
    };
  } catch { return null; }
}

// admin1 region (governorate / state / province) display name for a GeoNames code like
// 'TN.15' → "Mahdia". Cached (~4k rows). The fallback "parent" for a remote village that
// has no prominent city nearby, so it still gets geographic context. Names are CLEANED of
// administrative boilerplate ("Mahdia Governorate" → "Mahdia") so the context reads like
// an address: "Chebba, Mahdia, Tunesien" — never "Chebba, Mahdia Governorate, Tunesien".
const _admin1Cache = new Map<string, string | null>();
export async function admin1Name(code?: string | null): Promise<string | null> {
  if (!code) return null;
  if (_admin1Cache.has(code)) return _admin1Cache.get(code)!;
  const p = getPool();
  if (!p) return null;
  try {
    const { rows } = await p.query(`SELECT name FROM regions WHERE code = $1 LIMIT 1`, [code]);
    const raw = (rows[0]?.name as string) ?? null;
    const n = raw ? cleanRegionName(raw) : null;
    _admin1Cache.set(code, n);
    return n;
  } catch { return null; }
}

// Which CITY a district/village belongs to: the nearest prominent (pop ≥ 15k, non-PPLX)
// place nearby. When there is none (a remote village), fall back to the admin1 REGION
// (governorate/state) so the place still shows context ("Zouila · Mahdia" when Mahdia is
// near; "Village · Gouvernement Monastir" when no city is). NULL for sizeable places
// themselves, and when a metropolis sits at the same coords (a duplicate row of the city).
export async function parentCityName(
  lat: number, lon: number, population: number, featureCode: string, cc?: string, excludeId?: number,
  admin1Code?: string | null, placeName?: string
): Promise<string | null> {
  // A sizeable place is self-standing — EXCEPT districts (PPLX): even a 44k-inhabitant
  // district like Zouila still belongs to its city ("Zouila · Mahdia"), so size alone
  // must not skip the parent lookup for them.
  const sameName = (s: string) => Boolean(placeName) && s.toLowerCase() === placeName!.toLowerCase();
  if (population >= 15000 && featureCode !== "PPLX") {
    // Tunisia convention: a self-standing town still shows its GOVERNORATE as context —
    // "Chebba, Mahdia, Tunesien", "Teboulba, Monastir, Tunesien" (names cleaned by
    // admin1Name). NOT the nearest big city (that would wrongly show "Chebba · Ksour
    // Essef"). Suppressed when it repeats the town's own name (Mahdia city in Mahdia gov).
    if (cc === "TN") {
      const region = await admin1Name(admin1Code);
      return region && !sameName(region) ? region : null;
    }
    return null;
  }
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
    const cityOk = b && !(featureCode !== "PPLX" && Number(b.population) >= 150000 && Number(b.dist2) < 0.000225);
    if (cityOk && !sameName(b.name)) return b.name as string;
    // No prominent city nearby → the admin1 region (unless it repeats the place's name).
    const region = await admin1Name(admin1Code);
    return region && !sameName(region) ? region : null;
  } catch { return null; }
}

// Parent city for ARBITRARY coordinates (the home "Mein Standort" card, whose place
// comes from the URL/geolocation and carries no population/featureCode). The nearest
// prominent city (pop ≥ 15k, non-PPLX) within the parent bbox — UNLESS one sits
// essentially AT the coords (< ~1.5 km), meaning the location IS that city, so it has no
// parent. Mirrors parentCityName; server-side fallback so the card shows "Ort · Stadt"
// even when the client didn't pass ?parent= (stale cache, shared link, direct URL).
export async function parentCityForCoords(lat: number, lon: number, cc?: string, placeName?: string): Promise<string | null> {
  const p = getPool();
  if (!p) return null;
  try {
    const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const { rows } = await p.query(
      `SELECT b.name, ((b.latitude - $1::float8)^2 + ((b.longitude - $2::float8) * $3::float8)^2) AS dist2
         FROM places b
        WHERE b.population >= 15000 AND b.feature_code <> 'PPLX'
          AND ($4::text IS NULL OR b.country_code = $4)
          AND b.latitude BETWEEN $1::float8 - 0.22 AND $1::float8 + 0.22
          AND b.longitude BETWEEN $2::float8 - 0.33 AND $2::float8 + 0.33
        ORDER BY dist2 ASC LIMIT 1`,
      [lat, lon, cosLat, cc ?? null]
    );
    const b = rows[0];
    const same = (s: string) => Boolean(placeName) && s.toLowerCase() === placeName!.toLowerCase();
    // A nearby city — but suppress it only when the location IS that city (same name); a
    // distinct nearby locality (Zouila 1 km from Mahdia) still shows its parent, so distance
    // alone is NOT the criterion.
    if (b && !same(b.name)) return b.name as string;
    // No prominent city nearby → the admin1 REGION (governorate/state) of the nearest place,
    // so a remote village still gets context ("Village · Gouvernement Monastir, Tunesien").
    const { rows: nr } = await p.query(
      `SELECT admin1_code FROM places
        WHERE ($3::text IS NULL OR country_code = $3)
          AND latitude BETWEEN $1::float8 - 0.2 AND $1::float8 + 0.2
          AND longitude BETWEEN $2::float8 - 0.3 AND $2::float8 + 0.3
        ORDER BY (latitude - $1::float8)^2 + ((longitude - $2::float8) * $4::float8)^2 ASC
        LIMIT 1`,
      [lat, lon, cc ?? null, cosLat]
    );
    const region = await admin1Name(nr[0]?.admin1_code);
    return region && !same(region) ? region : null;
  } catch { return null; }
}

// Top districts (PPLX) of a city, for "search the city → see its Stadtteile too".
// Small bbox around the city centre, deduped by name, biggest first.
async function queryCityDistricts(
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
  } catch (e) {
    if (isConnErr(e)) throw new DbUnavailableError();
    return [];
  }
}

export function cityDistricts(
  lat: number, lon: number, cc: string, limit = 3, excludeName?: string
): Promise<GeoPlace[]> {
  const key = `districts:${lat.toFixed(4)}:${lon.toFixed(4)}:${cc}:${limit}:${excludeName ?? ""}`;
  return stableLookup(key, LINK_TTL_MS,
    () => queryCityDistricts(lat, lon, cc, limit, excludeName)).catch(() => []);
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

async function queryPlaceBySlug(countrySlug: string, slug: string): Promise<GeoPlace | null> {
  const p = getPool();
  if (!p) throw new DbUnavailableError(); // DB unavailable → caller returns 5xx (retry), not 404
  try {
    // Resolve a localized country segment ("spanien"/"allemagne") to its ISO code so we
    // pick the place in the RIGHT country; then prefer an English slug/name match; then
    // fall back to the most-populous place with this city slug so every URL form resolves.
    const cc = codeForCountrySlug(countrySlug) ?? "";
    const { rows } = await p.query(
      `SELECT p.id, p.name, p.latitude, p.longitude, p.country_code, p.admin1_code,
              p.timezone, p.population, p.feature_code, c.name AS country_name,
              c.slug AS country_slug,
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
      countrySlug: r.country_slug ?? null,
    };
  } catch (e) {
    if (isConnErr(e)) throw new DbUnavailableError(); // outage → 5xx; genuine miss → null (404)
    return null;
  }
}

export function resolvePlaceBySlug(countrySlug: string, slug: string): Promise<GeoPlace | null> {
  const key = `place:${countrySlug.toLowerCase()}:${slug.toLowerCase()}`;
  return stableLookup(key, PLACE_TTL_MS, () => queryPlaceBySlug(countrySlug, slug), (place) => place !== null);
}

// ---------------------------------------------------------------------------
// Internal linking (SEO): neighbouring places with routable slugs, so every city
// page links into the long tail and Google can crawl the whole place graph.
// ---------------------------------------------------------------------------

export interface LinkedPlace {
  name: string;
  slug: string;
  countrySlug: string;
  population: number;
}

// Nearest places around a city that have their own weather page. Population floor
// keeps the links meaningful (villages yes, pop-0 duplicate rows no); the bbox is
// served by the places_lat_lon index.
async function queryNearbyLinkedPlaces(
  lat: number, lon: number, excludeSlug: string, limit = 12
): Promise<LinkedPlace[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const dLat = 0.45;
    const dLon = Math.min(4, dLat / cosLat);
    const { rows } = await p.query(
      `SELECT x.name, x.slug, x.country_slug, x.population FROM (
         SELECT DISTINCT ON (f_unaccent(lower(p.name)))
                p.name, p.slug, c.slug AS country_slug, COALESCE(p.population, 0) AS population,
                ( (p.latitude - $1)^2 + ((p.longitude - $2) * $5)^2 ) AS dist2
           FROM places p
           JOIN countries c ON c.code = p.country_code
          WHERE p.latitude BETWEEN $1 - $3 AND $1 + $3
            AND p.longitude BETWEEN $2 - $4 AND $2 + $4
            AND NOT p.is_shadowed
            AND p.population >= 500
            AND p.slug <> $6
          ORDER BY f_unaccent(lower(p.name)), p.population DESC
       ) x
       ORDER BY x.dist2 ASC
       LIMIT $7`,
      [lat, lon, dLat, dLon, cosLat, excludeSlug, limit]
    );
    return rows.map((r: any) => ({
      name: r.name, slug: r.slug, countrySlug: r.country_slug,
      population: Number(r.population),
    }));
  } catch (e) {
    if (isConnErr(e)) throw new DbUnavailableError();
    return [];
  }
}

export function nearbyLinkedPlaces(
  lat: number, lon: number, excludeSlug: string, limit = 12
): Promise<LinkedPlace[]> {
  const key = `nearby:${lat.toFixed(4)}:${lon.toFixed(4)}:${excludeSlug}:${limit}`;
  return stableLookup(key, LINK_TTL_MS,
    () => queryNearbyLinkedPlaces(lat, lon, excludeSlug, limit)).catch(() => []);
}

// ---------------------------------------------------------------------------
// Country hubs (SEO): /{locale}/wetter/{country} listing the top places.
// ---------------------------------------------------------------------------

export interface CountryInfo { code: string; name: string; slug: string }

export async function countryBySlug(slug: string): Promise<CountryInfo | null> {
  const p = getPool();
  if (!p) return null;
  try {
    // Accept the canonical English slug AND the localized aliases from countries.ts
    // ("deutschland"/"allemagne" → DE) so every URL form resolves to one hub.
    const cc = codeForCountrySlug(slug) ?? "";
    const { rows } = await p.query(
      `SELECT code, name, slug FROM countries WHERE slug = $1 OR code = $2 LIMIT 1`,
      [slug.toLowerCase(), cc]
    );
    if (!rows[0]) return null;
    return { code: rows[0].code, name: rows[0].name, slug: rows[0].slug };
  } catch { return null; }
}

export async function topPlacesByCountry(cc: string, limit = 60): Promise<LinkedPlace[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const { rows } = await p.query(
      `SELECT x.name, x.slug, x.population FROM (
         SELECT DISTINCT ON (f_unaccent(lower(name)))
                name, slug, COALESCE(population, 0) AS population
           FROM places
          WHERE country_code = $1 AND NOT is_shadowed AND population >= 1
          ORDER BY f_unaccent(lower(name)), population DESC
       ) x
       ORDER BY x.population DESC
       LIMIT $2`,
      [cc, limit]
    );
    return rows.map((r: any) => ({
      name: r.name, slug: r.slug, countrySlug: "", population: Number(r.population),
    }));
  } catch { return []; }
}

export async function countryPlaceCount(cc: string): Promise<number> {
  const p = getPool();
  if (!p) return 0;
  try {
    const { rows } = await p.query(
      `SELECT count(*)::bigint AS n FROM places WHERE country_code = $1 AND NOT is_shadowed`,
      [cc]
    );
    return Number(rows[0]?.n ?? 0);
  } catch { return 0; }
}

export async function allCountries(): Promise<CountryInfo[]> {
  const p = getPool();
  if (!p) return [];
  try {
    const { rows } = await p.query(
      `SELECT c.code, c.name, c.slug FROM countries c
        WHERE c.slug IS NOT NULL
          AND EXISTS (SELECT 1 FROM places p WHERE p.country_code = c.code AND NOT p.is_shadowed)
        ORDER BY c.name`
    );
    return rows.map((r: any) => ({ code: r.code, name: r.name, slug: r.slug }));
  } catch { return []; }
}

// ---------------------------------------------------------------------------
// Sitemap over the full place store (~4.7M shadow-free places). The index route
// computes id boundaries once per revalidate window; each chunk then range-scans
// the primary key (fast, stateless — the bounds live in the sitemap URL itself).
// ---------------------------------------------------------------------------

export interface SitemapPlace { slug: string; countrySlug: string; population: number }

export async function sitemapChunkBounds(chunkSize: number): Promise<{ lo: number; hi: number }[]> {
  const p = getPool();
  if (!p) throw new DbUnavailableError(); // outage → 5xx sitemap (Google retries), not an empty one
  try {
    const { rows } = await p.query(
      // DEDUPE by (country_code, slug): same-named indexable places collapse to ONE
      // sitemap URL (the page folds them to the most-populous), so a place is never listed
      // twice across chunks. Keep only the lowest-id row of each name group. Bounds and
      // placesForIdRange apply the IDENTICAL dedupe so the id ranges never split a group.
      `SELECT min(id) AS lo, max(id) AS hi FROM (
         SELECT id, ((row_number() OVER (ORDER BY id)) - 1) / $1::bigint AS bucket
           FROM places WHERE NOT is_shadowed AND ${indexableSqlWhere("places")}
             AND NOT EXISTS (SELECT 1 FROM places p2
                   WHERE p2.country_code = places.country_code AND p2.slug = places.slug
                     AND NOT p2.is_shadowed AND ${indexableSqlWhere("p2")} AND p2.id < places.id)
       ) t GROUP BY bucket ORDER BY lo`,
      [chunkSize]
    );
    return rows.map((r: any) => ({ lo: Number(r.lo), hi: Number(r.hi) }));
  } catch (e) { if (isConnErr(e)) throw new DbUnavailableError(); return []; }
}

/** Sitemap population floor — the minimum population a place needs to enter the XML
 *  sitemap. Env-configurable (`SITEMAP_MIN_POP`, default 0 = include the whole tail,
 *  the current behaviour) so the long tail can be RELEASED IN STAGES as the domain's
 *  crawl budget / authority grows: start high (e.g. 1000), lower over time toward 0.
 *  Applied inside the id-range chunk scan; the id boundaries stay unchanged so chunks
 *  just get sparser, never invalid. */
export function sitemapMinPop(): number {
  const v = Number(process.env.SITEMAP_MIN_POP);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

export async function placesForIdRange(lo: number, hi: number): Promise<SitemapPlace[]> {
  const p = getPool();
  if (!p) throw new DbUnavailableError();
  try {
    const { rows } = await p.query(
      `SELECT p.slug, c.slug AS country_slug, COALESCE(p.population, 0) AS population
         FROM places p
         JOIN countries c ON c.code = p.country_code
        WHERE p.id BETWEEN $1 AND $2 AND NOT p.is_shadowed
          AND ${indexableSqlWhere("p")}
          AND COALESCE(p.population, 0) >= $3
          AND NOT EXISTS (SELECT 1 FROM places p2
                WHERE p2.country_code = p.country_code AND p2.slug = p.slug
                  AND NOT p2.is_shadowed AND ${indexableSqlWhere("p2")} AND p2.id < p.id)
        ORDER BY p.id`,
      [lo, hi, sitemapMinPop()]
    );
    return rows.map((r: any) => ({
      slug: r.slug, countrySlug: r.country_slug, population: Number(r.population),
    }));
  } catch (e) { if (isConnErr(e)) throw new DbUnavailableError(); return []; }
}

// ── Newsletter subscribers ─────────────────────────────────────────────────────────────
// A recurring, first-party distribution channel (the analysis' "wiederkehrender Kanal").
// Capture is CONSENT-gated + double-opt-in structured: a signup stores a `pending` row with
// a confirm token; a click on the confirm link flips it to `confirmed`. Actually SENDING the
// confirmation + the newsletter needs an email provider (ESP) wired later — this is the
// storage + double-opt-in scaffold, so no email is used before confirmation.
let newsletterReady = false;
async function ensureNewsletter(p: Pool): Promise<void> {
  if (newsletterReady) return;
  await p.query(`CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    email text PRIMARY KEY, locale text, status text NOT NULL DEFAULT 'pending',
    token text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), confirmed_at timestamptz)`);
  newsletterReady = true;
}

/** Store a pending subscriber (idempotent). Returns the confirm token, or null on bad input. */
export async function addNewsletterSubscriber(email: string, locale: string): Promise<string | null> {
  const p = getPool();
  if (!p) return null;
  const clean = email.trim().toLowerCase();
  if (clean.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return null;
  try {
    await ensureNewsletter(p);
    const token = randomUUID();
    await p.query(
      `INSERT INTO newsletter_subscribers (email, locale, status, token) VALUES ($1, $2, 'pending', $3)
       ON CONFLICT (email) DO UPDATE SET locale = EXCLUDED.locale
         WHERE newsletter_subscribers.status <> 'confirmed'`,
      [clean, (locale || "de").slice(0, 8), token]
    );
    return token;
  } catch { return null; }
}

/** Flip a subscriber to confirmed via their token (double opt-in). */
export async function confirmNewsletterSubscriber(token: string): Promise<boolean> {
  const p = getPool();
  if (!p || !token) return false;
  try {
    await ensureNewsletter(p);
    const { rowCount } = await p.query(
      `UPDATE newsletter_subscribers SET status = 'confirmed', confirmed_at = now()
        WHERE token = $1 AND status <> 'confirmed'`,
      [token]
    );
    return (rowCount ?? 0) > 0;
  } catch { return false; }
}

// ---------------------------------------------------------------------------
// Core Web Vitals field collection — the client beacons each metric to /api/vitals,
// which calls this. A tiny additive aggregate per (metric, rating) makes the real-user
// LCP/INP/CLS distribution queryable without storing per-event rows. Best-effort: a DB
// hiccup never surfaces (the page has already rendered).
// ---------------------------------------------------------------------------
let vitalsTableReady = false;
export async function recordVital(metric: string, rating: string, value: number): Promise<void> {
  const p = getPool();
  if (!p) return;
  try {
    if (!vitalsTableReady) {
      await p.query(`
        CREATE TABLE IF NOT EXISTS web_vitals (
          metric       TEXT             NOT NULL,
          rating       TEXT             NOT NULL,
          sample_count BIGINT           NOT NULL DEFAULT 0,
          value_sum    DOUBLE PRECISION NOT NULL DEFAULT 0,
          last_seen    TIMESTAMPTZ      NOT NULL DEFAULT now(),
          PRIMARY KEY (metric, rating)
        )`);
      vitalsTableReady = true;
    }
    await p.query(
      `INSERT INTO web_vitals (metric, rating, sample_count, value_sum, last_seen)
         VALUES ($1, $2, 1, $3, now())
       ON CONFLICT (metric, rating) DO UPDATE SET
         sample_count = web_vitals.sample_count + 1,
         value_sum    = web_vitals.value_sum + EXCLUDED.value_sum,
         last_seen    = now()`,
      [metric, rating, value]
    );
  } catch { /* best-effort */ }
}

// ── Persistent hero-image cache (place_images) ─────────────────────────────────────────
// Resolving a town's Wikipedia/Wikidata photo is a long sequential chain of API calls (up
// to ~18 round-trips) and is the dominant cost of a COLD city-page render (2–10 s). Caching
// the resolved URL in Postgres makes that happen ONCE globally instead of once per cold
// render / cache window / deploy — every later visitor gets the photo instantly. `url = NULL`
// is a NEGATIVE cache ("no photo exists") so we don't re-run the chain for photo-less towns.
let placeImagesReady = false;
async function ensurePlaceImages(p: Pool): Promise<void> {
  if (placeImagesReady) return;
  await p.query(`CREATE TABLE IF NOT EXISTS place_images (
    key text PRIMARY KEY, url text, resolved_at timestamptz NOT NULL DEFAULT now())`);
  placeImagesReady = true;
}
// TTLs: a found photo is cached PERMANENTLY (a town's landmark photo doesn't change) — never
// re-resolved. A "no photo" is retried weekly, since Wikipedia may have just been down or the
// article may since have gained a picture.
const IMG_TTL_POS_MS = Infinity;
const IMG_TTL_NEG_MS = 7 * 24 * 3600 * 1000;

/** Cache lookup. Returns `undefined` on MISS (caller must resolve), `{ url }` on HIT where
 *  url is the photo URL or null (cached "no photo"). Stale rows (past their TTL) read as miss. */
export async function getPlaceImage(key: string): Promise<{ url: string | null } | undefined> {
  const p = getPool();
  if (!p) return undefined;
  try {
    await ensurePlaceImages(p);
    const { rows } = await p.query(
      `SELECT url, extract(epoch from now() - resolved_at) * 1000 AS age_ms FROM place_images WHERE key = $1`,
      [key]
    );
    const r = rows[0];
    if (!r) return undefined;
    const ttl = r.url == null ? IMG_TTL_NEG_MS : IMG_TTL_POS_MS;
    if (Number(r.age_ms) > ttl) return undefined; // stale → re-resolve
    return { url: r.url ?? null };
  } catch { return undefined; }
}

/** Persist a resolved hero image (url or null = "no photo"). Best-effort. */
export async function putPlaceImage(key: string, url: string | null): Promise<void> {
  const p = getPool();
  if (!p) return;
  try {
    await ensurePlaceImages(p);
    await p.query(
      `INSERT INTO place_images (key, url, resolved_at) VALUES ($1, $2, now())
       ON CONFLICT (key) DO UPDATE SET url = EXCLUDED.url, resolved_at = now()`,
      [key, url]
    );
  } catch { /* best-effort */ }
}

// Server-side render errors (from instrumentation.ts → onRequestError), aggregated per
// (route, message). Turns the transient white "Application error" screen into a queryable
// record — so a one-off cold-render blip is distinguishable from a recurring real bug, with
// the route and message right here. The full stack goes to docker logs. Best-effort.
let serverErrorsReady = false;
export async function recordServerError(route: string, message: string): Promise<void> {
  const p = getPool();
  if (!p) return;
  try {
    if (!serverErrorsReady) {
      await p.query(`
        CREATE TABLE IF NOT EXISTS server_errors (
          route        TEXT        NOT NULL,
          message      TEXT        NOT NULL,
          sample_count BIGINT      NOT NULL DEFAULT 0,
          first_seen   TIMESTAMPTZ NOT NULL DEFAULT now(),
          last_seen    TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (route, message)
        )`);
      serverErrorsReady = true;
    }
    await p.query(
      `INSERT INTO server_errors (route, message, sample_count)
         VALUES ($1, $2, 1)
       ON CONFLICT (route, message) DO UPDATE SET
         sample_count = server_errors.sample_count + 1, last_seen = now()`,
      [route.slice(0, 200), message.slice(0, 300)]
    );
  } catch { /* best-effort */ }
}

// INP attribution: the CSS-ish selector of the element behind the slowest interaction on a
// page, aggregated per target. Turns "INP tail = 326 ms" into "which control is slow" so the
// next optimization is targeted, not a guess. Best-effort; lazily created like web_vitals.
let inpTargetsReady = false;
export async function recordInpTarget(target: string, value: number): Promise<void> {
  const p = getPool();
  if (!p) return;
  try {
    if (!inpTargetsReady) {
      await p.query(`
        CREATE TABLE IF NOT EXISTS inp_targets (
          target       TEXT             NOT NULL,
          sample_count BIGINT           NOT NULL DEFAULT 0,
          max_ms       DOUBLE PRECISION NOT NULL DEFAULT 0,
          value_sum    DOUBLE PRECISION NOT NULL DEFAULT 0,
          last_seen    TIMESTAMPTZ      NOT NULL DEFAULT now(),
          PRIMARY KEY (target)
        )`);
      inpTargetsReady = true;
    }
    await p.query(
      `INSERT INTO inp_targets (target, sample_count, max_ms, value_sum, last_seen)
         VALUES ($1, 1, $2, $2, now())
       ON CONFLICT (target) DO UPDATE SET
         sample_count = inp_targets.sample_count + 1,
         max_ms       = GREATEST(inp_targets.max_ms, EXCLUDED.max_ms),
         value_sum    = inp_targets.value_sum + EXCLUDED.value_sum,
         last_seen    = now()`,
      [target.slice(0, 120), value]
    );
  } catch { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Per-place forecast-accuracy feedback (👍/👎) → a small additive Postgres aggregate,
// one row per (slug, country_code). A user-generated engagement signal per city page.
// No per-vote rows, no PII. Lazily created; best-effort throughout.
// ---------------------------------------------------------------------------
let feedbackTableReady = false;
async function ensureFeedbackTable(p: Pool): Promise<void> {
  if (feedbackTableReady) return;
  await p.query(`
    CREATE TABLE IF NOT EXISTS place_feedback (
      slug           TEXT        NOT NULL,
      country_code   TEXT        NOT NULL DEFAULT '',
      accurate_count BIGINT      NOT NULL DEFAULT 0,
      off_count      BIGINT      NOT NULL DEFAULT 0,
      last_vote      TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (slug, country_code)
    )`);
  feedbackTableReady = true;
}

export async function recordFeedback(slug: string, cc: string, verdict: Verdict): Promise<void> {
  const p = getPool();
  if (!p) return;
  try {
    await ensureFeedbackTable(p);
    // ${col} is interpolated into the SQL text (a column name can't be a $N placeholder), so it
    // MUST come from a fixed allowlist — never from the caller. Map through a literal table and
    // bail on anything unexpected, so the interpolation is provably one of two constants.
    const col = ({ accurate: "accurate_count", off: "off_count" } as const)[verdict];
    if (!col) return;
    await p.query(
      `INSERT INTO place_feedback (slug, country_code, ${col}, last_vote)
         VALUES ($1, $2, 1, now())
       ON CONFLICT (slug, country_code) DO UPDATE SET
         ${col} = place_feedback.${col} + 1, last_vote = now()`,
      [slug, cc]
    );
  } catch { /* best-effort */ }
}

// Which country owns the PRIMARY (most-populous) place of a slug worldwide. The slug-
// keyed baked/curated image maps and a bare-name Wikipedia lookup both resolve to THAT
// place — so if a resolved place is in a different country, it's a same-name namesake and
// those images belong elsewhere (Monastir/IT must not get Monastir/TN's photo). Cached.
const _primaryCc = new Map<string, string | null>();
export async function primaryCountryForSlug(slug: string): Promise<string | null> {
  if (_primaryCc.has(slug)) return _primaryCc.get(slug)!;
  const p = getPool();
  if (!p) return null;
  try {
    const { rows } = await p.query(
      `SELECT country_code FROM places WHERE slug = $1 ORDER BY population DESC, id LIMIT 1`,
      [slug]
    );
    const cc = rows.length ? (rows[0].country_code as string) : null;
    _primaryCc.set(slug, cc);
    return cc;
  } catch { return null; }
}

export async function getFeedback(slug: string, cc: string): Promise<{ accurate: number; off: number }> {
  const p = getPool();
  if (!p) return { accurate: 0, off: 0 };
  try {
    await ensureFeedbackTable(p);
    const { rows } = await p.query(
      `SELECT accurate_count, off_count FROM place_feedback WHERE slug = $1 AND country_code = $2`,
      [slug, cc]
    );
    if (!rows.length) return { accurate: 0, off: 0 };
    return { accurate: Number(rows[0].accurate_count), off: Number(rows[0].off_count) };
  } catch { return { accurate: 0, off: 0 }; }
}
