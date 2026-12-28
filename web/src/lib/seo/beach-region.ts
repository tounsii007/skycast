import "server-only";
// Server helpers for the regional beach sub-hubs (top beaches by continent / by country).
// Resolves the quality-gated beach seeds + localized region name for a route slug, shared by the
// EN and /<lang>/ route twins.
import { beachSeeds } from "@/lib/seo/beach-hub";
import { continentOf } from "@/lib/travel";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
import { hubStrings } from "./hub-i18n";
import { latSpanOf, type LatSpan } from "./region-lat-span";
import { buildRelatedHubs, type RelatedHubs } from "./region-related";
import type { PageLang } from "./i18n-seo";
import type { BeachSeed } from "@/components/seo/BeachRegionHub";

/** Minimum beaches for a COUNTRY sub-hub (quality gate — no thin pages). */
export const BEACH_COUNTRY_MIN = 4;
/** Minimum beaches for a CONTINENT sub-hub. */
export const BEACH_CONTINENT_MIN = 4;

type Region = "EU" | "AS" | "AF" | "AMER" | "OC";
const REGION_SLUG: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const SLUG_REGION: Record<string, Region> = Object.fromEntries(Object.entries(REGION_SLUG).map(([r, s]) => [s, r as Region])) as Record<string, Region>;
const REGION_KEY: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };

const toSeed = (b: { slug: string; cc: string; name: string; country: string; lat: number; lon: number }): BeachSeed => ({ slug: b.slug, cc: b.cc, name: b.name, country: b.country, lat: b.lat, lon: b.lon });

export interface BeachRegionData {
  regionName: string;
  beaches: BeachSeed[];
  showCountry: boolean;
  related: RelatedHubs;
  /** The list's southern and northern ends, already formatted for `lang`. Computed HERE and not
   *  in the hub, because the hub is a client component and `localizedLatitude` drags the whole
   *  34-language climate-prose module in with it — the same weight the comparison view spent a
   *  campaign getting out of its bundle. Null when the span is too small to say anything. */
  latSpan: LatSpan | null;
}


/** All beaches grouped by continent region (computed once). */
function beachesByRegion(): Map<Region, ReturnType<typeof beachSeeds>> {
  const by = new Map<Region, ReturnType<typeof beachSeeds>>();
  for (const b of beachSeeds()) {
    const r = continentOf(b.cc);
    if (!r) continue;
    (by.get(r) ?? by.set(r, []).get(r)!).push(b);
  }
  return by;
}

/** Related-hub inventory for the beach vertical (country hubs ≥ gate, continent hubs ≥ gate). */
function beachRelated(ctx: { countryCc?: string; continentKey?: string }): RelatedHubs {
  const cc2n = new Map<string, number>();
  for (const b of beachSeeds()) cc2n.set(b.cc, (cc2n.get(b.cc) ?? 0) + 1);
  const countryHubs = [...cc2n.entries()].filter(([, n]) => n >= BEACH_COUNTRY_MIN).map(([cc, count]) => ({ cc, count }));
  const by = beachesByRegion();
  const continentHubs = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= BEACH_CONTINENT_MIN)
    .map((c) => ({ key: REGION_KEY[c.region], slug: c.slug, count: c.count }));
  // Dieselbe Einteilung, aus der die Kontinentseite ihre Straende zaehlt (lib/travel), nicht die
  // von lib/continents — sonst stuende ein Land unter einem Kontinent, dessen Liste es nicht fuehrt.
  return buildRelatedHubs({ countryHubs, continentHubs, ctx, continentKeyOfCc: (cc) => { const r = continentOf(cc); return r ? REGION_KEY[r] : null; } });
}

/** Title + description for a beach region hub (hubStrings has no {token} interpolation). */
export function beachRegionMeta(data: BeachRegionData, lang: PageLang): { title: string; description: string } {
  const t = hubStrings(lang);
  const fill = (k: string, vars: Record<string, string | number>) => {
    let s = t(k);
    for (const [kk, v] of Object.entries(vars)) s = s.split(`{${kk}}`).join(String(v));
    return s;
  };
  return {
    title: fill("beach.regionMetaTitle", { region: data.regionName }),
    description: fill("beach.regionMetaDesc", { region: data.regionName, count: data.beaches.length }),
  };
}

export function continentBeachHub(slug: string, lang: PageLang): BeachRegionData | null {
  const region = SLUG_REGION[slug];
  if (!region) return null;
  const beaches = beachesByRegion().get(region) ?? [];
  if (beaches.length < BEACH_CONTINENT_MIN) return null;
  const regionName = hubStrings(lang)(`beach.continent.${REGION_KEY[region]}`);
  const seeds = beaches.map(toSeed);
  return { regionName, beaches: seeds, showCountry: true, related: beachRelated({ continentKey: REGION_KEY[region] }), latSpan: latSpanOf(seeds, lang) };
}

export function countryBeachHub(slug: string, lang: PageLang): BeachRegionData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const beaches = beachSeeds().filter((b) => b.cc === cc);
  if (beaches.length < BEACH_COUNTRY_MIN) return null;
  const seeds = beaches.map(toSeed);
  return { regionName: localizedCountry(cc, lang, countryName(cc)), beaches: seeds, showCountry: false, related: beachRelated({ countryCc: cc }), latSpan: latSpanOf(seeds, lang) };
}

/** Jeder Kontinent-Slug, den diese Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste, nicht
 *  die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste als
 *  reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const BEACH_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_REGION);

export function beachContinentParams(): Array<{ continent: string }> {
  const by = beachesByRegion();
  return (Object.keys(SLUG_REGION) as string[])
    .filter((slug) => (by.get(SLUG_REGION[slug])?.length ?? 0) >= BEACH_CONTINENT_MIN)
    .map((continent) => ({ continent }));
}

export function beachCountryParams(): Array<{ country: string }> {
  const by = new Map<string, number>();
  for (const b of beachSeeds()) by.set(b.cc, (by.get(b.cc) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= BEACH_COUNTRY_MIN).map(([cc]) => ({ country: countrySlugFromCode(cc) }));
}

/** Region-hub cross-links for the main beach hub: continents + gated countries. */
export function beachRegionLinks(lang: PageLang): { continents: Array<{ slug: string; label: string; count: number }>; countries: Array<{ slug: string; cc: string; label: string; count: number }> } {
  const by = beachesByRegion();
  const continents = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= BEACH_CONTINENT_MIN)
    .sort((a, b) => b.count - a.count)
    .map((c) => ({ slug: c.slug, label: hubStrings(lang)(`beach.continent.${REGION_KEY[c.region]}`), count: c.count }));
  const cc2n = new Map<string, number>();
  for (const b of beachSeeds()) cc2n.set(b.cc, (cc2n.get(b.cc) ?? 0) + 1);
  const countries = [...cc2n.entries()]
    .filter(([, n]) => n >= BEACH_COUNTRY_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ slug: countrySlugFromCode(cc), cc, label: localizedCountry(cc, lang, countryName(cc)), count: n }));
  return { continents, countries };
}
