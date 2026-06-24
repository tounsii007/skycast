// SERVER-ONLY: Postgres-backed SEO place resolution — the DB counterpart of the
// in-memory lib/seo/locations.ts. Each lookup is an indexed query, so resolution
// scales to the full ~5M-place table without holding it in RAM. Routes migrate to
// these (async) functions one at a time; locations.ts is removed once all have.
import { query } from "./pool";
import { slugify } from "@/lib/slug";
import { countryName, countrySlug, COUNTRY_ALIASES } from "@/lib/seo/country";

export { slugify, countryName, countrySlug };

/** A resolved place. `isShadowed` = a non-most-populous same-name place in its
 *  country, which gets a region-qualified 3-level URL (see cityPath). The default
 *  (false / undefined) owns the clean 2-level URL. */
export interface DbCity {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  pop: number;
  region?: string;
  isShadowed?: boolean;
}

export interface ResolvedCity {
  city: DbCity;
  countrySlug: string;
  citySlug: string;
  region?: string;
}

interface Row {
  name: string;
  country_code: string;
  latitude: number;
  longitude: number;
  population: string | number;
  region_slug: string | null;
  is_shadowed: boolean;
}

const toCity = (r: Row): DbCity => ({
  name: r.name,
  countryCode: r.country_code,
  lat: Number(r.latitude),
  lon: Number(r.longitude),
  pop: Number(r.population),
  region: r.region_slug || undefined,
  isShadowed: r.is_shadowed,
});

const SELECT = "name, country_code, latitude, longitude, population, region_slug, is_shadowed";

/** URL slug for a place's name. */
export function citySlug(c: { name: string }): string {
  return slugify(c.name);
}

/** Canonical path for a place. A shadowed same-name place gets a region-qualified
 *  3-level URL; everything else (the default) gets the clean 2-level URL. Sync —
 *  uses the resolved `isShadowed` flag (no query). */
export function cityPath(c: { countryCode: string; name: string; region?: string; isShadowed?: boolean }): string {
  const cs = countrySlug(c.countryCode);
  const slug = slugify(c.name);
  if (c.isShadowed && c.region) return `/weather/${cs}/${c.region}/${slug}`;
  return `/weather/${cs}/${slug}`;
}

/** Resolve a country URL slug (canonical or alias) to its ISO code. */
export async function countryCodeFromSlug(slug: string): Promise<string | null> {
  const alias = COUNTRY_ALIASES[slug];
  if (alias) return alias;
  const rows = await query<{ code: string }>("SELECT code FROM countries WHERE slug = $1 LIMIT 1", [slug]);
  return rows[0]?.code ?? null;
}

/** Resolve a /weather/<country>/[<region>/]<city> path to a place. On a same-name
 *  collision the region segment disambiguates; otherwise the most-populous wins. A
 *  slug with no literal match falls back to the exonym table (france/nizza → Nice). */
export async function resolveCityPath(segments: string[]): Promise<ResolvedCity | null> {
  if (segments.length < 2 || segments.length > 3) return null;
  const citS = segments[segments.length - 1];
  const region = segments.length === 3 ? segments[1] : undefined;
  const cc = await countryCodeFromSlug(segments[0]);
  if (!cc) return null;

  // Prefer a place in the requested region; else the most-populous of that slug.
  const rows = await query<Row>(
    `SELECT ${SELECT} FROM places
      WHERE country_code = $1 AND slug = $2
      ORDER BY (region_slug = $3) DESC NULLS LAST, population DESC
      LIMIT 1`,
    [cc, citS, region ?? null],
  );
  let city = rows[0];

  if (!city) {
    // Exonym fallback: alias_slug within this country → the canonical place.
    const am = await query<Row>(
      `SELECT ${SELECT} FROM place_aliases a JOIN places p ON p.id = a.place_id
        WHERE a.country_code = $1 AND a.alias_slug = $2
        ORDER BY p.population DESC LIMIT 1`,
      [cc, citS],
    );
    city = am[0];
  }
  if (!city) return null;
  return { city: toCity(city), countrySlug: countrySlug(cc), citySlug: citS, region };
}

/** Resolve a BARE city slug (→ most-populous worldwide, or its exonym) OR the
 *  canonical country/city form. Powers AQI/pollen/compare/etc. */
export async function resolveCityLoose(segments: string[]): Promise<ResolvedCity | null> {
  if (segments.length === 1) {
    const slug = segments[0];
    let rows = await query<Row>(
      `SELECT ${SELECT} FROM places WHERE slug = $1 ORDER BY population DESC LIMIT 1`,
      [slug],
    );
    if (!rows[0]) {
      rows = await query<Row>(
        `SELECT ${SELECT} FROM place_aliases a JOIN places p ON p.id = a.place_id
          WHERE a.alias_slug = $1 ORDER BY p.population DESC LIMIT 1`,
        [slug],
      );
    }
    const city = rows[0];
    if (!city) return null;
    return { city: toCity(city), countrySlug: countrySlug(city.country_code), citySlug: slug };
  }
  return resolveCityPath(segments);
}

export interface ResolvedPlace {
  lat: number;
  lon: number;
  name: string;
  countryCode: string;
  isCountry: boolean;
  slug: string;
  pop: number;
}

/** Resolve a loose place slug to coordinates: a city (or exonym) first, else a
 *  country (→ its largest city's coords). Powers /best-time-to-visit/<place>. */
export async function resolvePlaceLoose(slug: string): Promise<ResolvedPlace | null> {
  const city = await resolveCityLoose([slug]);
  if (city)
    return {
      lat: city.city.lat,
      lon: city.city.lon,
      name: city.city.name,
      countryCode: city.city.countryCode,
      isCountry: false,
      slug: slugify(city.city.name),
      pop: city.city.pop,
    };
  const cc = await countryCodeFromSlug(slug);
  if (cc) {
    const rows = await query<Row>(
      `SELECT ${SELECT} FROM places WHERE country_code = $1 ORDER BY population DESC LIMIT 1`,
      [cc],
    );
    const top = rows[0];
    if (top)
      return {
        lat: Number(top.latitude),
        lon: Number(top.longitude),
        name: countryName(cc),
        countryCode: cc,
        isCountry: true,
        slug: countrySlug(cc),
        pop: Number.MAX_SAFE_INTEGER,
      };
  }
  return null;
}
