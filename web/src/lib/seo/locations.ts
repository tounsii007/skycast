// SERVER-ONLY (ENFORCED): this imports the ~50 MB WORLD_PLACES dataset (the sole
// importer of world-places / world-place-aliases / world-regions). The `server-only`
// guard fails the BUILD if a "use client" module ever imports this — protecting LCP/TBT
// from a catastrophic bundle regression. Client code must use lib/slug.ts instead.
import "server-only";
//
// The location → URL-slug layer for the SEO weather pages. Places come from
// WORLD_PLACES (GeoNames cities500 — EVERY town/village with pop ≥ 500 or an
// admin seat, ~234 k worldwide). The dataset has no admin1, so the canonical city
// URL is 2-level (/weather/<country>/<city>); a 3-level form
// (/weather/<country>/<region>/<city>) also resolves (region is informational).
// On a name collision within a country the most-populous place wins.
import { type City } from "@/lib/world-cities";
import { slugify } from "@/lib/slug";
import { CURATED_CITIES } from "@/lib/seo/curated-cities";
import { WORLD_PLACES as WORLD_CITIES } from "@/lib/seo/world-places";
import { PLACE_ALIASES } from "@/lib/seo/world-place-aliases";
import { REGION_NAMES } from "@/lib/seo/world-regions";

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

// URL-safe slug — canonical impl in lib/slug (client-safe; imported at top). Re-exported
// so existing `import { slugify } from "@/lib/seo/locations"` call sites keep working.
export { slugify };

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
// Exonyms: `${countrySlug}/${aliasSlug}` → canonical citySlug (e.g. germany/cologne
// → koln); and a bare aliasSlug → most-populous {countrySlug, citySlug} worldwide.
let aliasBySlug: Map<string, string> | null = null;
let cityAlias: Map<string, { cs: string; citySlug: string }> | null = null;
// `${countrySlug}/${regionSlug}` for every region that actually has ≥1 city — so a
// region-hub URL only resolves when it has something to show.
let regionsWithCities: Set<string> | null = null;
function build(): void {
  if (bySlug) return;
  bySlug = new Map();
  byCitySlug = new Map();
  countryBySlug = new Map();
  regionsWithCities = new Set();
  for (const c of WORLD_CITIES) {
    const cs = countrySlug(c.countryCode);
    if (!countryBySlug.has(cs)) countryBySlug.set(cs, c.countryCode);
    if (c.region) regionsWithCities.add(`${cs}/${c.region}`);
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

  aliasBySlug = new Map();
  cityAlias = new Map();
  const bestPop = new Map<string, number>(); // aliasSlug → best pop seen
  for (const [aSlug, cs, citS] of PLACE_ALIASES) {
    aliasBySlug.set(`${cs}/${aSlug}`, citS);
    const canon = bySlug.get(`${cs}/${citS}`);
    const pop = canon && canon.length ? canon.reduce((a, b) => Math.max(a, b.pop), 0) : 0;
    if (pop > (bestPop.get(aSlug) ?? -1)) {
      bestPop.set(aSlug, pop);
      cityAlias.set(aSlug, { cs, citySlug: citS });
    }
  }
}

/** Force the (lazy) in-memory index build NOW — called from instrumentation.ts at
 *  server start so the first real request / Googlebot hits a warm server instead of
 *  paying the ~62MB world-places parse + index build on demand (cold /weather TTFB). */
export function warm(): void {
  build();
}

export interface ResolvedCity {
  city: City;
  countrySlug: string;
  citySlug: string;
  /** The region segment if a 3-level URL was used (decorative — not validated). */
  region?: string;
}

/** Resolve a /weather/<…> path's segments to a city. Accepts 2 segments
 *  (country/city) or 3 (country/region/city). On a same-name collision the region
 *  segment disambiguates (germany/hesse/friedberg vs germany/bavaria/friedberg);
 *  with no region, the most-populous wins. A 2-level slug that doesn't match a
 *  canonical name falls back to the exonym table (france/nizza → Nice). */
export function resolveCityPath(segments: string[]): ResolvedCity | null {
  build();
  if (segments.length < 2 || segments.length > 3) return null;
  const citS = segments[segments.length - 1];
  const region = segments.length === 3 ? segments[1] : undefined;
  const cc = countryBySlug!.get(segments[0]);
  if (!cc) return null;
  const cSlug = countrySlug(cc);
  let matches = bySlug!.get(`${cSlug}/${citS}`);
  // Exonym: if an alias for this slug points to a MORE prominent city than any
  // literal match, prefer it — so a famous city's local name (munchen → Munich)
  // wins over a tiny hamlet that happens to be spelled that way, and a pure exonym
  // (france/nizza → Nice) still resolves when there is no literal match at all.
  const aliasCanon = aliasBySlug!.get(`${cSlug}/${citS}`);
  if (aliasCanon) {
    const am = bySlug!.get(`${cSlug}/${aliasCanon}`);
    if (am && am.length) {
      const aTop = am.reduce((a, b) => (b.pop > a.pop ? b : a)).pop;
      const cTop = matches && matches.length ? matches.reduce((a, b) => (b.pop > a.pop ? b : a)).pop : -1;
      if (aTop > cTop) matches = am;
    }
  }
  if (!matches || matches.length === 0) return null;
  // Prefer candidates in the requested region; fall back to all if none match.
  let pool = matches;
  if (region) {
    const inRegion = matches.filter((m) => m.region === region);
    if (inRegion.length) pool = inRegion;
  }
  const city = pool.reduce((a, b) => (b.pop > a.pop ? b : a));
  return { city, countrySlug: cSlug, citySlug: citS, region };
}

/** Canonical path for a city. The most-populous city of a name in its country gets
 *  the clean 2-level URL; a shadowed same-name city (e.g. the smaller Friedberg)
 *  gets a region-qualified 3-level URL so it has a distinct, stable canonical. */
export function cityPath(c: City): string {
  build();
  const cs = countrySlug(c.countryCode);
  const slug = citySlug(c);
  const matches = bySlug!.get(`${cs}/${slug}`);
  const top = matches && matches.length ? matches.reduce((a, b) => (b.pop > a.pop ? b : a)) : null;
  if (top && c.region && (top.lat !== c.lat || top.lon !== c.lon)) {
    return `/weather/${cs}/${c.region}/${slug}`;
  }
  return `/weather/${cs}/${slug}`;
}

/** Disambiguated single-string slug for a city on the loose (bare-slug) verticals like
 *  /best-time-to-visit: the WORLDWIDE most-populous city of a name keeps the clean bare
 *  slug ("cambridge"); every other same-named city is qualified ("united-states/cambridge",
 *  or "…/region/cambridge" when two share a country) so it has a distinct, stable URL.
 *  Mirrors cityPath's canonical philosophy but returns just the path tail. */
export function looseCitySlug(c: City): string {
  build();
  const slug = citySlug(c);
  const all = byCitySlug!.get(slug);
  const top = all && all.length ? all.reduce((a, b) => (b.pop > a.pop ? b : a)) : null;
  if (top && top.lat === c.lat && top.lon === c.lon) return slug; // worldwide winner → bare
  return cityPath(c).replace(/^\/weather\//, ""); // qualified: cs/slug or cs/region/slug
}

/** Resolve an AQI/pollen/compare slug: a BARE city slug (→ most populous city of
 *  that name worldwide, or its exonym) OR the canonical country/city form. */
export function resolveCityLoose(segments: string[]): ResolvedCity | null {
  build();
  if (segments.length === 1) {
    let matches = byCitySlug!.get(segments[0]);
    if (!matches || matches.length === 0) {
      const a = cityAlias!.get(segments[0]); // bare exonym (nizza → Nice)
      if (a) matches = bySlug!.get(`${a.cs}/${a.citySlug}`);
    }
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

// Spatial grid (1° lat/lon buckets) over the ~630 k places, so nearbyCities scans
// only a handful of nearby buckets instead of the whole dataset on every render.
const GRID_DEG = 1;
let geoGrid: Map<string, City[]> | null = null;
const gkey = (lat: number, lon: number) => `${Math.floor(lat / GRID_DEG)},${Math.floor(lon / GRID_DEG)}`;
function buildGrid(): void {
  if (geoGrid) return;
  geoGrid = new Map();
  for (const c of WORLD_CITIES) {
    const k = gkey(c.lat, c.lon);
    const arr = geoGrid.get(k);
    if (arr) arr.push(c);
    else geoGrid.set(k, [c]);
  }
}

/** Nearest other cities to a place (great-circle), for internal linking. O(local
 *  buckets) via the spatial grid, not O(all places). */
export function nearbyCities(c: City, n: number): City[] {
  build();
  buildGrid();
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: City) => {
    const dLat = R(b.lat - c.lat);
    const dLon = R(b.lon - c.lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(c.lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  const blat = Math.floor(c.lat / GRID_DEG);
  const blon = Math.floor(c.lon / GRID_DEG);
  // Widen the bucket ring until there are enough candidates to rank (or we hit the
  // radius cap — handles sparse regions like oceans/deserts).
  let cands: City[] = [];
  for (let r = 1; r <= 8; r++) {
    cands = [];
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const arr = geoGrid!.get(`${blat + dx},${blon + dy}`);
        if (arr) for (const b of arr) if (b !== c && b.name !== c.name) cands.push(b);
      }
    }
    if (cands.length >= n * 3) break;
  }
  return cands
    .map((b) => ({ b, d: dist(b) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n)
    .map((x) => x.b);
}

/** The single nearest city to arbitrary coordinates (e.g. an airport), via the spatial
 *  grid — links the airport family into the city tree instead of dead-ending. */
export function nearestCityToCoord(lat: number, lon: number): City | null {
  build();
  buildGrid();
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: City) => {
    const dLat = R(b.lat - lat);
    const dLon = R(b.lon - lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  const blat = Math.floor(lat / GRID_DEG);
  const blon = Math.floor(lon / GRID_DEG);
  let cands: City[] = [];
  for (let r = 1; r <= 8; r++) {
    cands = [];
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const arr = geoGrid!.get(`${blat + dx},${blon + dy}`);
        if (arr) for (const b of arr) cands.push(b);
      }
    }
    if (cands.length >= 3) break;
  }
  if (!cands.length) return null;
  return cands.reduce((best, b) => (dist(b) < dist(best) ? b : best), cands[0]);
}

/** Resolve a country URL slug (canonical or alias) to its ISO code. */
export function countryCodeFromSlug(slug: string): string | null {
  build();
  return countryBySlug!.get(slug) ?? null;
}

export interface ResolvedPlace {
  lat: number;
  lon: number;
  name: string; // display name (city or country)
  countryCode: string;
  isCountry: boolean;
  slug: string; // canonical slug (citySlug for cities, countrySlug for countries)
  pop: number; // population (countries → MAX, so they always pass the noindex gate)
}

/** Resolve a loose place slug to representative coordinates: a COUNTRY slug first
 *  (→ its largest city's coordinates + country name), else a city (or its exonym).
 *  Country-first so "spain" is the nation, not a same-named US hamlet. Powers
 *  /best-time-to-visit/<place> which accepts cities AND countries. The returned
 *  `slug` is the canonical one, so callers can fold exonym/alias inputs
 *  (nizza→nice, usa→united-states) onto a single canonical URL. */
export function resolvePlaceLoose(slug: string): ResolvedPlace | null {
  // Country-FIRST: a bare country slug ("spain") means the COUNTRY, not an obscure
  // same-named hamlet — there is a village literally called "Spain" in Georgia, USA, and
  // the old city-first order resolved /best-time-to-visit/spain to it (wrong coords, wrong
  // flag). Represent a country by its most-populous city (e.g. Madrid for Spain) so the
  // climate is a meaningful national proxy. Non-country slugs fall through to the city.
  const cc = countryCodeFromSlug(slug);
  if (cc) {
    const top = topCitiesOf(cc, 1)[0];
    if (top) return { lat: top.lat, lon: top.lon, name: countryName(cc), countryCode: cc, isCountry: true, slug: countrySlug(cc), pop: Number.MAX_SAFE_INTEGER };
  }
  const city = resolveCityLoose([slug]);
  if (city) return { lat: city.city.lat, lon: city.city.lon, name: city.city.name, countryCode: city.city.countryCode, isCountry: false, slug: citySlug(city.city), pop: city.city.pop };
  return null;
}

/** The top-N most populous cities worldwide, deduped by canonical slug — the pool
 *  the global activity / best-weather rankings score. */
let topWorld: City[] | null = null;
export function topWorldCities(n: number): City[] {
  if (!topWorld) {
    build();
    const seen = new Set<string>();
    topWorld = [];
    for (const c of [...WORLD_CITIES].sort((a, b) => b.pop - a.pop)) {
      const key = `${countrySlug(c.countryCode)}/${citySlug(c)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      topWorld.push(c);
      if (topWorld.length >= 6000) break; // cache a generous prefix; callers slice
    }
  }
  return topWorld.slice(0, n);
}

/** European country codes (geographic Europe incl. nearby transcontinental states) —
 *  used to carve a Europe pool out of the populous-world list for the city page's
 *  "best weather in Europe today" ranking. */
const EUROPE_CC = new Set([
  "DE", "FR", "IT", "ES", "GB", "PL", "RO", "NL", "BE", "CZ", "GR", "PT", "SE", "HU", "AT",
  "CH", "BG", "DK", "FI", "SK", "NO", "IE", "HR", "RS", "LT", "SI", "LV", "EE", "IS", "LU",
  "MT", "CY", "UA", "BA", "AL", "MK", "ME", "MD", "BY", "RU", "TR", "XK",
]);

/** The top-N most populous European cities, scored for the city-page Europe ranking. */
export function topEuropeCities(n: number): City[] {
  return topWorldCities(200).filter((c) => EUROPE_CC.has(c.countryCode)).slice(0, n);
}

// Per-country city buckets (sorted by population, desc), built in ONE pass over the
// ~3.5M place set and memoized. Before this, topCitiesOf filtered+sorted the whole set on
// EVERY call, so the /cities directory (≈200 countries) did ~200 full scans → ~15s render.
let citiesByCC: Map<string, City[]> | null = null;
function countryCityBucket(countryCode: string): City[] {
  if (!citiesByCC) {
    citiesByCC = new Map();
    for (const c of WORLD_CITIES) {
      let a = citiesByCC.get(c.countryCode);
      if (!a) { a = []; citiesByCC.set(c.countryCode, a); }
      a.push(c);
    }
    for (const a of citiesByCC.values()) a.sort((x, y) => y.pop - x.pop);
  }
  return citiesByCC.get(countryCode) ?? [];
}

/** The top-N most populous cities of a country (for the country hub page). */
export function topCitiesOf(countryCode: string, n: number): City[] {
  const byPop = countryCityBucket(countryCode); // pre-sorted by pop (memoized index)
  const curated = CURATED_CITIES[countryCode];
  if (!curated?.length) return byPop.slice(0, n);
  // Most-populous city for each name (so "Tunis" resolves the real city, not a hamlet).
  const byName = new Map<string, City>();
  for (const c of byPop) {
    const k = c.name.toLowerCase();
    if (!byName.has(k)) byName.set(k, c);
  }
  const seen = new Set<string>();
  const out: City[] = [];
  for (const name of curated) {
    const c = byName.get(name.toLowerCase());
    if (c && !seen.has(c.name.toLowerCase())) {
      out.push(c);
      seen.add(c.name.toLowerCase());
    }
  }
  // Always keep every curated city, then fill the rest with the most populous.
  const target = Math.max(n, out.length);
  for (const c of byPop) {
    if (out.length >= target) break;
    if (!seen.has(c.name.toLowerCase())) {
      out.push(c);
      seen.add(c.name.toLowerCase());
    }
  }
  return out.slice(0, target);
}

// Distinct-place count per country (unique /weather/<country>/<slug> pages), memoized —
// used by the /cities directory to show each country's coverage ("N places").
let cityCountByCC: Map<string, number> | null = null;
export function cityCountOf(countryCode: string): number {
  if (!cityCountByCC) {
    cityCountByCC = new Map();
    const perCountry = new Map<string, Set<string>>();
    for (const c of WORLD_CITIES) {
      let set = perCountry.get(c.countryCode);
      if (!set) { set = new Set(); perCountry.set(c.countryCode, set); }
      set.add(citySlug(c));
    }
    for (const [cc, set] of perCountry) cityCountByCC.set(cc, set.size);
  }
  return cityCountByCC.get(countryCode) ?? 0;
}

export interface ResolvedRegion {
  countryCode: string;
  countrySlug: string;
  regionSlug: string;
  regionName: string;
}

/** Resolve a /weather/<country>/<region> hub URL (2 segments, where the 2nd is an
 *  admin1 region that has cities) — or null. Only called after resolveCityPath
 *  misses, so a real city of that slug always wins. */
export function resolveRegion(segments: string[]): ResolvedRegion | null {
  build();
  if (segments.length !== 2) return null;
  const cc = countryBySlug!.get(segments[0]);
  if (!cc) return null;
  const cs = countrySlug(cc);
  const key = `${cs}/${segments[1]}`;
  if (!regionsWithCities!.has(key)) return null;
  return { countryCode: cc, countrySlug: cs, regionSlug: segments[1], regionName: REGION_NAMES[key] ?? segments[1] };
}

/** Display name for a region slug (English admin1 name), or the slug as fallback. */
export function regionDisplayName(cs: string, regionSlug: string): string {
  return REGION_NAMES[`${cs}/${regionSlug}`] ?? regionSlug;
}

/** Top-N most populous cities of an admin1 region (for the region hub page). */
export function citiesInRegion(countryCode: string, regionSlug: string, n: number): City[] {
  return WORLD_CITIES.filter((c) => c.countryCode === countryCode && c.region === regionSlug)
    .sort((a, b) => b.pop - a.pop)
    .slice(0, n);
}

/** The admin1 regions of a country that have ≥1 city, for the country-hub region tier
 *  (so region pages aren't reachable only via a single city's breadcrumb). */
export function regionsOf(countryCode: string, n = 24): Array<{ slug: string; name: string }> {
  build();
  const cs = countrySlug(countryCode);
  const out: Array<{ slug: string; name: string }> = [];
  for (const key of regionsWithCities!) {
    if (key.startsWith(`${cs}/`)) {
      const slug = key.slice(cs.length + 1);
      out.push({ slug, name: REGION_NAMES[key] ?? slug });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name)).slice(0, n);
}

/** Every region-hub path (regions with ≥1 city) — for the sitemap + SSG. */
export function allRegionPaths(): string[] {
  build();
  return [...regionsWithCities!].map((k) => `/weather/${k}`);
}

/** Distinct canonical country slugs present in the dataset (sitemap + SSG). */
export function allCountrySlugs(): string[] {
  const set = new Set<string>();
  for (const c of WORLD_CITIES) set.add(countrySlug(c.countryCode));
  return [...set];
}

/** Every country present in the dataset as { slug, name }, name-sorted — for the
 *  /countries index hub that flattens the ~200-country long tail. */
export function allCountries(): Array<{ slug: string; name: string }> {
  const seen = new Set<string>();
  const out: Array<{ slug: string; name: string }> = [];
  for (const c of WORLD_CITIES) {
    if (seen.has(c.countryCode)) continue;
    seen.add(c.countryCode);
    out.push({ slug: countrySlug(c.countryCode), name: countryName(c.countryCode) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** Every country as { slug, name, cc, lat, lon } — coords are the country's most
 *  populous city, so the /countries explorer can show a live temperature per country
 *  and a flag. cc is the ISO-2 (for the Flag component + localizedCountry + region filter). */
export function allCountriesDetailed(): Array<{ slug: string; name: string; cc: string; lat: number; lon: number }> {
  build();
  const best = new Map<string, City>();
  for (const c of WORLD_CITIES) {
    const cur = best.get(c.countryCode);
    if (!cur || c.pop > cur.pop) best.set(c.countryCode, c);
  }
  const out: Array<{ slug: string; name: string; cc: string; lat: number; lon: number }> = [];
  for (const [cc, city] of best) out.push({ slug: countrySlug(cc), name: countryName(cc), cc, lat: city.lat, lon: city.lon });
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** The single most-populous city of EVERY country (≈ its capital/primary city), as City
 *  objects — used to give every country a comparison page even when its main city is
 *  outside the global top-N pool. */
export function primaryCityPerCountry(): City[] {
  build();
  const best = new Map<string, City>();
  for (const c of WORLD_CITIES) {
    const cur = best.get(c.countryCode);
    if (!cur || c.pop > cur.pop) best.set(c.countryCode, c);
  }
  return [...best.values()];
}

/** Every DISTINCT canonical city path (deduped by slug). */
export function allCityPaths(): string[] {
  build();
  return [...bySlug!.keys()].map((key) => `/weather/${key}`);
}

// Countries whose ENTIRE settlement long tail is indexed — including the GeoNames
// pop=0 placeholder entries that the worldwide pop>=1 gate would otherwise noindex.
// Opt-in per country (the deep-coverage set); everywhere else the pop>=1 gate still
// bounds the unbounded global tail. Drives BOTH the /weather page robots and the
// sitemap, so the two never disagree.
export const FULL_INDEX_COUNTRIES = new Set<string>([
  "AU",
  "CA",
  "NZ",
  "US",
  "NL",
  "DK",
  "TN",
  "DE",
  "ES",
  "BE",
  "IT",
  "AT",
  "CH",
  "GB",
  "JP",
  "FR",
  "KR",
  "MX",
  "SE",
  "FI",
  "NO",
  "BR",
  "CO",
  "CL",
  "MA",
  "EG",
  "KE",
  "NG",
  "LU",
  "PT",
  "TR",
  "QA",
  "AE",
  "LB",
  "IL",
  // North/Central America + Caribbean — full settlement depth (2026-07 expansion).
  "GT", "BZ", "SV", "HN", "NI", "CR", "PA", "CU", "DO", "HT", "JM", "TT", "BS", "BB", "PR",
  // South America — full settlement depth (2026-07 expansion).
  "AR", "BO", "EC", "GY", "PE", "PY", "SR", "UY", "VE", "GF",
  // Africa / MENA / Southern Europe — full settlement depth (2026-07 expansion).
  "ZA", "LY", "GR", "MT",
  // Eastern Europe — full settlement depth (2026-07 expansion).
  "RU", "UA",
  // North Africa — full settlement depth (2026-07 world expansion).
  "DZ", "SD", "SS",
  // West Africa I — full settlement depth (2026-07 world expansion).
  "GH", "CI", "SN", "BJ", "TG",
  // West Africa II — full settlement depth (2026-07 world expansion).
  "ML", "BF", "NE", "GN", "GW", "GM", "SL", "LR", "MR", "CV",
  // Central Africa I — full settlement depth (2026-07 world expansion).
  "CD", "CM", "TD",
  // Central Africa II — full settlement depth (2026-07 world expansion).
  "CF", "CG", "GA", "GQ", "ST", "AO",
  // East Africa I — full settlement depth (2026-07 world expansion).
  "ET", "TZ", "UG", "RW", "BI",
  // East Africa II — full settlement depth (2026-07 world expansion).
  "SO", "DJ", "ER", "MG", "KM", "MU",
  // Southeast Africa — full settlement depth (2026-07 world expansion).
  "MZ", "MW", "ZM", "ZW",
  // Southern Africa — full settlement depth (2026-07 world expansion).
  "NA", "BW", "LS", "SZ",
  // Eastern Europe I — full settlement depth (2026-07 world expansion).
  "PL", "CZ", "SK",
  // Eastern Europe II — full settlement depth (2026-07 world expansion).
  "HU", "RO", "BG", "MD",
  // Baltics + Belarus — full settlement depth (2026-07 world expansion).
  "LT", "LV", "EE", "BY",
  // Balkans — full settlement depth (2026-07 world expansion).
  "RS", "HR", "SI", "BA", "MK", "AL", "ME", "XK",
  // Arabian Peninsula — full settlement depth (2026-07 world expansion).
  "SA", "YE", "OM", "KW", "BH",
  // Levant / Iraq / Cyprus — full settlement depth (2026-07 world expansion).
  "IQ", "JO", "SY", "PS", "CY",
  // Iran + Caucasus — full settlement depth (2026-07 world expansion).
  "IR", "GE", "AM", "AZ",
  // Central Asia + Mongolia — full settlement depth (2026-07 world expansion).
  "KZ", "UZ", "KG", "TJ", "TM", "MN",
  // South Asia (ex IN/PK/AF) — full settlement depth (2026-07 world expansion).
  "NP", "BD", "LK", "BT", "MV",
  // Pakistan + Afghanistan — full settlement depth (2026-07 world expansion).
  "PK", "AF",
  // Southeast Asia (ex ID) — full settlement depth (2026-07 world expansion).
  "MM", "TH", "KH", "LA", "VN", "MY", "SG", "BN", "TL", "PH",
  // East Asia (ex CN) + rest of Europe — full settlement depth (2026-07 world expansion).
  "KP", "TW", "HK", "MO", "IE", "IS",
  // Remaining missing countries (micro / island / territory states).
  "AD", "AI", "AS", "AW", "AX", "BL", "BM", "BQ", "BV", "CC", "CK", "CX", "DM", "FK",
  "FM", "FO", "GD", "GG", "GI", "GL", "GS", "HM", "IM", "IO", "JE", "KN", "KY", "LC",
  "LI", "MF", "MH", "MS", "NF", "NR", "NU", "PF", "PM", "PN", "PW", "SC", "SH", "SJ",
  "SM", "SX", "TC", "TF", "TK", "TO", "TV", "UM", "VA", "VC", "VG", "WF", "AQ",
]);

/** Is a city allowed in the index? Indexable when population ≥ 1 anywhere, OR for ANY
 *  population (incl. 0) in a full-index country — so those countries' whole settlement
 *  long tail indexes, not just their pop≥1 tier. */
export function cityIsIndexable(countryCode: string, pop: number): boolean {
  return pop >= 1 || FULL_INDEX_COUNTRIES.has(countryCode);
}

/** Distinct city paths that are INDEXABLE — canonical place has population ≥ 1, OR the
 *  city is in a full-index country (then its pop=0 placeholders index too). Drives the
 *  sitemap, so it never submits a URL that carries meta-robots noindex. */
export function indexableCityPaths(): string[] {
  build();
  const out: string[] = [];
  for (const [key, arr] of bySlug!) {
    const maxPop = arr.reduce((m, c) => Math.max(m, c.pop), 0);
    if (cityIsIndexable(arr[0].countryCode, maxPop)) out.push(`/weather/${key}`);
  }
  return out;
}

/** Number of distinct city pages (for sitemap chunking). */
export function cityPathCount(): number {
  build();
  return bySlug!.size;
}

// Distinct city paths ordered by population (cached) — the sitemap lists the
// secondary per-city page types (air-quality/pollen/outdoor/faq) only for the top
// slice to stay a reasonable size; the long-tail villages are ISR + internal-link
// discovered.
let popSortedPaths: string[] | null = null;
export function topCityPaths(n: number): string[] {
  if (!popSortedPaths) {
    build();
    const best = new Map<string, number>();
    for (const c of WORLD_CITIES) {
      const key = `${countrySlug(c.countryCode)}/${citySlug(c)}`;
      const prev = best.get(key);
      if (prev == null || c.pop > prev) best.set(key, c.pop);
    }
    popSortedPaths = [...best.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => `/weather/${k}`);
  }
  return popSortedPaths.slice(0, n);
}

// Pop-sorted (path, pop) pairs — cached so cityPathsAbovePop can apply a population
// floor without rebuilding the per-slug max-pop map.
let popSortedPairs: Array<[string, number]> | null = null;
/** Up to `cap` city paths, sorted by population, ALL with pop >= minPop. Used for the
 *  secondary page types (air-quality/pollen/outdoor/faq/history) whose pages noindex
 *  below pop 500 (seoRobots) — so the sitemap must never list a sub-threshold one. */
export function cityPathsAbovePop(minPop: number, cap: number): string[] {
  if (!popSortedPairs) {
    build();
    const best = new Map<string, number>();
    for (const c of WORLD_CITIES) {
      const key = `${countrySlug(c.countryCode)}/${citySlug(c)}`;
      const prev = best.get(key);
      if (prev == null || c.pop > prev) best.set(key, c.pop);
    }
    popSortedPairs = [...best.entries()].sort((a, b) => b[1] - a[1]);
  }
  const out: string[] = [];
  for (const [k, pop] of popSortedPairs) {
    if (pop < minPop) break;
    out.push(`/weather/${k}`);
    if (out.length >= cap) break;
  }
  return out;
}

/** Region-qualified 3-level paths for SHADOWED same-name cities (the non-most-
 *  populous of a name in a country). allCityPaths() only emits the clean 2-level
 *  slug, which the most-populous owns; these give every shadowed twin (e.g. the
 *  Hessian Friedberg) its own crawlable, region-qualified URL. Deduped. */
export function shadowedCityPaths(): string[] {
  build();
  const out = new Set<string>();
  for (const [key, arr] of bySlug!) {
    if (arr.length < 2) continue;
    const top = arr.reduce((a, b) => (b.pop > a.pop ? b : a));
    const slash = key.indexOf("/");
    const cs = key.slice(0, slash);
    const slug = key.slice(slash + 1);
    for (const c of arr) {
      if (c === top || !c.region) continue;
      out.add(`/weather/${cs}/${c.region}/${slug}`);
    }
  }
  return [...out];
}
