import "server-only";
// Server helpers for the regional surf sub-hubs (top breaks by continent / by country). Mirrors
// beach-region.ts / ski-region.ts but on the curated SURF_SPOTS list and the ps() string table.
// Continent labels use surfspot.continent.* (the surf vertical buckets the whole Americas together,
// unlike the mountains table which splits N/S America), and the vertical-agnostic
// summit.byContinent / summit.byCountry chrome — no other new continent copy is needed.
import { SURF_SPOTS } from "@/lib/seo/surf-spots";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { continentOf } from "@/lib/travel";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countryCcFromSlug } from "./country-slug";
import { ps } from "./i18n-seo-pages";
import { buildRelatedHubs, type RelatedHubs } from "./region-related";
import type { PageLang } from "./i18n-seo";

export interface SurfSeed {
  slug: string;
  cc: string;
  name: string;
  /** Static English country name (from the dataset) — safe to render on SSR without Intl. */
  country: string;
  /** Koordinate des Breaks — fuer den gebuendelten Live-Abruf der Sammel-Hubs. */
  lat: number;
  lon: number;
  /** Serverseitig gesetzter, fertig formatierter Live-Wert (Wassertemperatur). */
  now?: string | null;
}

/** Minimum breaks for a COUNTRY sub-hub (quality gate — no thin pages). */
export const SURF_COUNTRY_MIN = 3;
/** Minimum breaks for a CONTINENT sub-hub. */
export const SURF_CONTINENT_MIN = 3;

type Region = "EU" | "AS" | "AF" | "AMER" | "OC";
const REGION_SLUG: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const SLUG_REGION: Record<string, Region> = Object.fromEntries(Object.entries(REGION_SLUG).map(([r, s]) => [s, r as Region])) as Record<string, Region>;
const REGION_KEY: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };

const toSeed = (s: { name: string; countryCode: string; country: string; lat: number; lon: number }): SurfSeed => ({ slug: slugify(s.name), cc: s.countryCode, name: s.name, country: s.country, lat: s.lat, lon: s.lon });

export interface SurfRegionData {
  regionName: string;
  spots: SurfSeed[];
  showCountry: boolean;
  related: RelatedHubs;
}

/** All breaks grouped by continent region (computed once). */
function spotsByRegion(): Map<Region, SurfSeed[]> {
  const by = new Map<Region, SurfSeed[]>();
  for (const s of SURF_SPOTS) {
    const reg = continentOf(s.countryCode);
    if (!reg) continue;
    (by.get(reg) ?? by.set(reg, []).get(reg)!).push(toSeed(s));
  }
  return by;
}

/** Related-hub inventory for the surf vertical (country hubs ≥ gate, continent hubs ≥ gate). */
function surfRelated(ctx: { countryCc?: string; continentKey?: string }): RelatedHubs {
  const cc2n = new Map<string, number>();
  for (const s of SURF_SPOTS) cc2n.set(s.countryCode, (cc2n.get(s.countryCode) ?? 0) + 1);
  const countryHubs = [...cc2n.entries()].filter(([, n]) => n >= SURF_COUNTRY_MIN).map(([cc, count]) => ({ cc, count }));
  const by = spotsByRegion();
  const continentHubs = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= SURF_CONTINENT_MIN)
    .map((c) => ({ key: REGION_KEY[c.region], slug: c.slug, count: c.count }));
  // Dieselbe Einteilung, aus der die Kontinentseite ihre Breaks zaehlt (lib/travel), nicht die
  // von lib/continents — sonst stuende ein Land unter einem Kontinent, dessen Liste es nicht fuehrt.
  return buildRelatedHubs({ countryHubs, continentHubs, ctx, continentKeyOfCc: (cc) => { const r = continentOf(cc); return r ? REGION_KEY[r] : null; } });
}

/** Title + description for a surf region hub. */
export function surfRegionMeta(data: SurfRegionData, lang: PageLang): { title: string; description: string } {
  return {
    title: ps(lang, "surfspot.regionMetaTitle", { region: data.regionName }),
    description: ps(lang, "surfspot.regionMetaDesc", { region: data.regionName, count: data.spots.length }),
  };
}

export function continentSurfHub(slug: string, lang: PageLang): SurfRegionData | null {
  const region = SLUG_REGION[slug];
  if (!region) return null;
  const spots = spotsByRegion().get(region) ?? [];
  if (spots.length < SURF_CONTINENT_MIN) return null;
  const regionName = ps(lang, `surfspot.continent.${REGION_KEY[region]}`);
  return { regionName, spots, showCountry: true, related: surfRelated({ continentKey: REGION_KEY[region] }) };
}

export function countrySurfHub(slug: string, lang: PageLang): SurfRegionData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const spots = SURF_SPOTS.filter((s) => s.countryCode === cc).map(toSeed);
  if (spots.length < SURF_COUNTRY_MIN) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), spots, showCountry: false, related: surfRelated({ countryCc: cc }) };
}

/** Jeder Kontinent-Slug, den diese Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste, nicht
 *  die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste als
 *  reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const SURF_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_REGION);

export function surfContinentParams(): Array<{ continent: string }> {
  const by = spotsByRegion();
  return (Object.keys(SLUG_REGION) as string[])
    .filter((slug) => (by.get(SLUG_REGION[slug])?.length ?? 0) >= SURF_CONTINENT_MIN)
    .map((continent) => ({ continent }));
}

export function surfCountryParams(): Array<{ country: string }> {
  const by = new Map<string, number>();
  for (const s of SURF_SPOTS) by.set(s.countryCode, (by.get(s.countryCode) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= SURF_COUNTRY_MIN).map(([cc]) => ({ country: countrySlugFromCode(cc) }));
}

/** Region-hub cross-links for the main surf hub: continents + gated countries. */
export function surfRegionLinks(lang: PageLang): { continents: Array<{ slug: string; label: string; count: number }>; countries: Array<{ slug: string; cc: string; label: string; count: number }> } {
  const by = spotsByRegion();
  const continents = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= SURF_CONTINENT_MIN)
    .sort((a, b) => b.count - a.count)
    .map((c) => ({ slug: c.slug, label: ps(lang, `surfspot.continent.${REGION_KEY[c.region]}`), count: c.count }));
  const cc2n = new Map<string, number>();
  for (const s of SURF_SPOTS) cc2n.set(s.countryCode, (cc2n.get(s.countryCode) ?? 0) + 1);
  const countries = [...cc2n.entries()]
    .filter(([, n]) => n >= SURF_COUNTRY_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ slug: countrySlugFromCode(cc), cc, label: localizedCountry(cc, lang, countryName(cc)), count: n }));
  return { continents, countries };
}
