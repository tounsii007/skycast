import "server-only";
// Server helpers for the regional ski sub-hubs (top resorts by continent / by country). Mirrors
// beach-region.ts: resolves the quality-gated resort seeds + localized region name for a route
// slug, shared by the EN and /<lang>/ route twins. Continent labels reuse the vertical-agnostic
// beach.continent.* keys (already localized in all 34 languages) so no new continent copy is needed.
import { skiResortSeeds } from "@/lib/seo/ski-hub";
import { continentOf } from "@/lib/travel";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
import { hubStrings } from "./hub-i18n";
import { latSpanOf, type LatSpan } from "./region-lat-span";
import { buildRelatedHubs, type RelatedHubs } from "./region-related";
import type { PageLang } from "./i18n-seo";
import type { ResortSeed } from "@/components/seo/SkiHubView";

/** Minimum resorts for a COUNTRY sub-hub (quality gate — no thin pages). Lower than beaches: the
 *  curated resort list is deliberately smaller, so 3 already makes a meaningful landing page. */
export const SKI_COUNTRY_MIN = 3;
/** Minimum resorts for a CONTINENT sub-hub. */
export const SKI_CONTINENT_MIN = 3;

type Region = "EU" | "AS" | "AF" | "AMER" | "OC";
const REGION_SLUG: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const SLUG_REGION: Record<string, Region> = Object.fromEntries(Object.entries(REGION_SLUG).map(([r, s]) => [s, r as Region])) as Record<string, Region>;
const REGION_KEY: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };

export interface SkiRegionData {
  regionName: string;
  resorts: ResortSeed[];
  showCountry: boolean;
  related: RelatedHubs;
  /** The list's two ends, formatted for `lang` — the ski hub's third answer appeals to latitude
   *  and could not name it. Null when the span is too small to mean anything. */
  latSpan: LatSpan | null;
}

/** All resorts grouped by continent region (computed once). */
function resortsByRegion(): Map<Region, ResortSeed[]> {
  const by = new Map<Region, ResortSeed[]>();
  for (const r of skiResortSeeds()) {
    const reg = continentOf(r.cc);
    if (!reg) continue;
    (by.get(reg) ?? by.set(reg, []).get(reg)!).push(r);
  }
  return by;
}

/** Related-hub inventory for the ski vertical (country hubs ≥ gate, continent hubs ≥ gate). */
function skiRelated(ctx: { countryCc?: string; continentKey?: string }): RelatedHubs {
  const cc2n = new Map<string, number>();
  for (const r of skiResortSeeds()) cc2n.set(r.cc, (cc2n.get(r.cc) ?? 0) + 1);
  const countryHubs = [...cc2n.entries()].filter(([, n]) => n >= SKI_COUNTRY_MIN).map(([cc, count]) => ({ cc, count }));
  const by = resortsByRegion();
  const continentHubs = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= SKI_CONTINENT_MIN)
    .map((c) => ({ key: REGION_KEY[c.region], slug: c.slug, count: c.count }));
  // Dieselbe Einteilung, aus der die Kontinentseite ihre Resorts zaehlt (lib/travel), nicht die
  // von lib/continents — sonst stuende ein Land unter einem Kontinent, dessen Liste es nicht fuehrt.
  return buildRelatedHubs({ countryHubs, continentHubs, ctx, continentKeyOfCc: (cc) => { const r = continentOf(cc); return r ? REGION_KEY[r] : null; } });
}

/** Title + description for a ski region hub (hubStrings has no {token} interpolation). */
export function skiRegionMeta(data: SkiRegionData, lang: PageLang): { title: string; description: string } {
  const t = hubStrings(lang);
  const fill = (k: string, vars: Record<string, string | number>) => {
    let s = t(k);
    for (const [kk, v] of Object.entries(vars)) s = s.split(`{${kk}}`).join(String(v));
    return s;
  };
  return {
    title: t("ski.regionMetaTitle", { region: data.regionName }),
    description: t("ski.regionMetaDesc", { region: data.regionName, count: data.resorts.length }),
  };
}

export function continentSkiHub(slug: string, lang: PageLang): SkiRegionData | null {
  const region = SLUG_REGION[slug];
  if (!region) return null;
  const resorts = resortsByRegion().get(region) ?? [];
  if (resorts.length < SKI_CONTINENT_MIN) return null;
  const regionName = hubStrings(lang)(`beach.continent.${REGION_KEY[region]}`);
  return { regionName, resorts, showCountry: true, related: skiRelated({ continentKey: REGION_KEY[region] }), latSpan: latSpanOf(resorts, lang) };
}

export function countrySkiHub(slug: string, lang: PageLang): SkiRegionData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const resorts = skiResortSeeds().filter((r) => r.cc === cc);
  if (resorts.length < SKI_COUNTRY_MIN) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), resorts, showCountry: false, related: skiRelated({ countryCc: cc }), latSpan: latSpanOf(resorts, lang) };
}

/** Jeder Kontinent-Slug, den diese Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste, nicht
 *  die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste als
 *  reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const SKI_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_REGION);

export function skiContinentParams(): Array<{ continent: string }> {
  const by = resortsByRegion();
  return (Object.keys(SLUG_REGION) as string[])
    .filter((slug) => (by.get(SLUG_REGION[slug])?.length ?? 0) >= SKI_CONTINENT_MIN)
    .map((continent) => ({ continent }));
}

export function skiCountryParams(): Array<{ country: string }> {
  const by = new Map<string, number>();
  for (const r of skiResortSeeds()) by.set(r.cc, (by.get(r.cc) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= SKI_COUNTRY_MIN).map(([cc]) => ({ country: countrySlugFromCode(cc) }));
}

/** Region-hub cross-links for the main ski hub: continents + gated countries. */
export function skiRegionLinks(lang: PageLang): { continents: Array<{ slug: string; label: string; count: number }>; countries: Array<{ slug: string; cc: string; label: string; count: number }> } {
  const by = resortsByRegion();
  const continents = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= SKI_CONTINENT_MIN)
    .sort((a, b) => b.count - a.count)
    .map((c) => ({ slug: c.slug, label: hubStrings(lang)(`beach.continent.${REGION_KEY[c.region]}`), count: c.count }));
  const cc2n = new Map<string, number>();
  for (const r of skiResortSeeds()) cc2n.set(r.cc, (cc2n.get(r.cc) ?? 0) + 1);
  const countries = [...cc2n.entries()]
    .filter(([, n]) => n >= SKI_COUNTRY_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ slug: countrySlugFromCode(cc), cc, label: localizedCountry(cc, lang, countryName(cc)), count: n }));
  return { continents, countries };
}
