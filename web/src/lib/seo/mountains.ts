// Resolver + queries for the curated global mountain dataset (mountains-data.ts).
// PLAIN module (no server-only dep) so both the hub/detail server components and any
// metadata helper can share it. Slug matching reuses the same self-contained slugifier
// as the ski/beach verticals so behaviour is consistent across the site.
import { curatedSlug } from "@/lib/seo/curated";
import { MOUNTAINS, type Mountain, type MountainTier } from "@/lib/mountains-data";

export type { Mountain, MountainTier } from "@/lib/mountains-data";

// ── Index (built once, lazily) ───────────────────────────────────────────────
let bySlug: Map<string, Mountain> | null = null;

function buildIndex(): Map<string, Mountain> {
  const m = new Map<string, Mountain>();
  for (const mt of MOUNTAINS) {
    // Primary slug wins; register it plus a name-derived slug and every alias.
    const keys = new Set<string>([mt.slug, curatedSlug(mt.name), ...(mt.aliases ?? [])]);
    for (const k of keys) {
      const key = curatedSlug(k);
      if (key && !m.has(key)) m.set(key, mt);
    }
  }
  return m;
}

/** Resolve a URL slug (or alias) to a mountain, or null. Case/diacritic-insensitive. */
export function resolveMountain(slug: string): Mountain | null {
  bySlug ??= buildIndex();
  return bySlug.get(curatedSlug(slug)) ?? null;
}

/** All canonical mountain slugs (the primary `slug` of each entry), highest-first. */
export function mountainSlugs(): string[] {
  return [...MOUNTAINS].sort((a, b) => b.summitM - a.summitM).map((m) => m.slug);
}

/** All mountains, sorted highest-first. */
export function allMountains(): Mountain[] {
  return [...MOUNTAINS].sort((a, b) => b.summitM - a.summitM);
}

/** The `n` highest curated peaks (default all), highest-first. */
export function highestMountains(n = MOUNTAINS.length): Mountain[] {
  return allMountains().slice(0, Math.max(0, n));
}

/** National highpoints (a country's highest curated summit), highest-first. */
export function nationalPeaks(): Mountain[] {
  return MOUNTAINS.filter((m) => m.nationalPeak).sort((a, b) => b.summitM - a.summitM);
}

/** Curated peaks in a country (by primary or additional country code), highest-first. */
export function mountainsByCountry(cc: string): Mountain[] {
  const code = cc.toUpperCase();
  return MOUNTAINS.filter((m) => m.countryCode === code || (m.alsoCountryCodes ?? []).includes(code)).sort((a, b) => b.summitM - a.summitM);
}

/** Curated peaks of a mountain range, highest-first. */
export function mountainsByRange(range: string): Mountain[] {
  const r = curatedSlug(range);
  return MOUNTAINS.filter((m) => m.range && curatedSlug(m.range) === r).sort((a, b) => b.summitM - a.summitM);
}

/** Curated peaks on a continent, highest-first. */
export function mountainsByContinent(continent: Mountain["continent"]): Mountain[] {
  return MOUNTAINS.filter((m) => m.continent === continent).sort((a, b) => b.summitM - a.summitM);
}

/** Peaks of a given detail tier, highest-first. */
export function mountainsByTier(tier: MountainTier): Mountain[] {
  return MOUNTAINS.filter((m) => m.tier === tier).sort((a, b) => b.summitM - a.summitM);
}

// ── Regional sub-hubs (top mountains by continent / by country) ────────────────────────────────
const CONTINENT_SLUG: Record<Mountain["continent"], string> = {
  Europe: "europe",
  Asia: "asia",
  Africa: "africa",
  "North America": "north-america",
  "South America": "south-america",
  Oceania: "oceania",
  Antarctica: "antarctica",
};
const SLUG_CONTINENT: Record<string, Mountain["continent"]> = Object.fromEntries(
  Object.entries(CONTINENT_SLUG).map(([c, s]) => [s, c as Mountain["continent"]]),
) as Record<string, Mountain["continent"]>;

/** Jeder Kontinent-Slug, den die Gipfel-Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste,
 *  nicht die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste
 *  als reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const MOUNTAIN_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_CONTINENT);

export function continentSlug(c: Mountain["continent"]): string {
  return CONTINENT_SLUG[c];
}
export function continentFromSlug(slug: string): Mountain["continent"] | null {
  return SLUG_CONTINENT[slug] ?? null;
}

/** Continents that actually hold curated peaks, with their slug + count (highest first by count). */
export function mountainContinents(): Array<{ continent: Mountain["continent"]; slug: string; count: number }> {
  const by = new Map<Mountain["continent"], number>();
  for (const m of MOUNTAINS) by.set(m.continent, (by.get(m.continent) ?? 0) + 1);
  return [...by.entries()]
    .map(([continent, count]) => ({ continent, slug: CONTINENT_SLUG[continent], count }))
    .sort((a, b) => b.count - a.count);
}

/** Country codes with at least `minPeaks` curated peaks — the quality gate for a country sub-hub. */
export function mountainCountryCodes(minPeaks = 5): string[] {
  const by = new Map<string, number>();
  for (const m of MOUNTAINS) by.set(m.countryCode, (by.get(m.countryCode) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= minPeaks).map(([cc]) => cc);
}

const R = (d: number): number => (d * Math.PI) / 180;

/** Great-circle distance in km between two coordinates. */
export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = R(bLat - aLat);
  const dLon = R(bLon - aLon);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(R(aLat)) * Math.cos(R(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)) * 6371;
}

/** The `n` curated peaks nearest a coordinate, excluding one slug — powers the
 *  "nearby summits" cross-links on a mountain page. Each carries its distance in km. */
export function nearbyMountains(lat: number, lon: number, n: number, excludeSlug?: string): Array<Mountain & { km: number }> {
  return MOUNTAINS.filter((m) => m.slug !== excludeSlug)
    .map((m) => ({ ...m, km: Math.round(haversineKm(lat, lon, m.lat, m.lon)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, Math.max(0, n));
}

/** Group all peaks by continent, each group highest-first — for the hub. */
export function mountainsByContinentGroups(): Array<{ continent: Mountain["continent"]; peaks: Mountain[] }> {
  const order: Mountain["continent"][] = ["Europe", "Asia", "North America", "South America", "Africa", "Oceania", "Antarctica"];
  return order
    .map((continent) => ({ continent, peaks: mountainsByContinent(continent) }))
    .filter((g) => g.peaks.length > 0);
}
