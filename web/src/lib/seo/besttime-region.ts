import "server-only";
// Server helpers for the regional best-time-to-visit sub-hubs (top destinations by continent /
// by country). Mirrors ski-region.ts but on the curated best-time destination seeds (async, they
// resolve against the world-cities index). Continent labels reuse the vertical-agnostic
// beach.continent.* keys (already localized in all 34 languages).
import { worldDestinations } from "@/lib/seo/travel-destinations";
import { continentOf } from "@/lib/travel";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
import { hubStrings } from "./hub-i18n";
import { buildRelatedHubs, type RelatedHubs } from "./region-related";
import type { PageLang } from "./i18n-seo";
import type { Dest } from "@/lib/seo/travel-destinations";

/** Minimum destinations for a COUNTRY sub-hub (quality gate — no thin pages). */
export const BT_COUNTRY_MIN = 3;
/** Minimum destinations for a CONTINENT sub-hub. */
export const BT_CONTINENT_MIN = 3;

type Region = "EU" | "AS" | "AF" | "AMER" | "OC";
const REGION_SLUG: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const SLUG_REGION: Record<string, Region> = Object.fromEntries(Object.entries(REGION_SLUG).map(([r, s]) => [s, r as Region])) as Record<string, Region>;
const REGION_KEY: Record<Region, string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };

export interface BestTimeSeed {
  slug: string;
  name: string;
  cc: string;
  /** Static English country name — safe to render on SSR without Intl (client localizes it). */
  country: string;
}
const toSeed = (d: Dest): BestTimeSeed => ({ slug: d.slug, name: d.name, cc: d.cc, country: countryName(d.cc) });

export interface BestTimeRegionData {
  regionName: string;
  dests: BestTimeSeed[];
  showCountry: boolean;
  related: RelatedHubs;
}

/**
 * The pool the COUNTRY and CONTINENT sub-hubs are computed from.
 *
 * NOT `bestTimeSeeds()`. That function caps the pool at 96 entries, and rightly so — it feeds the
 * destination STRIP on /best-time-to-visit, which is a display surface. Using the same capped list
 * to decide which sub-hubs EXIST silently deleted most of Western Europe (measured 23.09.2026):
 *
 *   buildWorldDestinations interleaves famous cities with holiday islands, so FAMOUS_ORDER entry k
 *   lands at pool position ~2k. The cut at 96 therefore falls after roughly the 48th famous city —
 *   and Nice (#63), Marseille (#64), Naples (#65), Seville (#66), Valencia (#67), Porto (#68),
 *   Frankfurt (#69), Hamburg (#70), Cologne (#71), Zurich (#58) and Geneva (#59) all sit behind it.
 *
 * What that cost: France kept only Paris, Germany only Berlin and Munich, Switzerland nothing at
 * all — each below BT_COUNTRY_MIN, so `countryBestTimeHub` returned null and the page called
 * `notFound()`. /best-time-to-visit/country/france looked like an empty list and was in truth a
 * not-found page. Spain and Portugal survived only because their holiday islands are in the pool.
 *
 * The gate itself stays: BT_COUNTRY_MIN keeps genuinely thin hubs out. It just has to count the
 * whole inventory, not the first screenful of it.
 */
async function btRegionPool(): Promise<Dest[]> {
  return worldDestinations("en");
}

/** All destinations grouped by continent region. */
async function destsByRegion(): Promise<Map<Region, Dest[]>> {
  const by = new Map<Region, Dest[]>();
  for (const d of await btRegionPool()) {
    const reg = continentOf(d.cc);
    if (!reg) continue;
    (by.get(reg) ?? by.set(reg, []).get(reg)!).push(d);
  }
  return by;
}

/** Related-hub inventory for the best-time vertical (country hubs ≥ gate, continent hubs ≥ gate). */
async function btRelated(ctx: { countryCc?: string; continentKey?: string }): Promise<RelatedHubs> {
  const seeds = await btRegionPool();
  const cc2n = new Map<string, number>();
  for (const d of seeds) cc2n.set(d.cc, (cc2n.get(d.cc) ?? 0) + 1);
  const countryHubs = [...cc2n.entries()].filter(([, n]) => n >= BT_COUNTRY_MIN).map(([cc, count]) => ({ cc, count }));
  const by = await destsByRegion();
  const continentHubs = (Object.keys(SLUG_REGION) as string[])
    .map((slug) => ({ slug, region: SLUG_REGION[slug], count: by.get(SLUG_REGION[slug])?.length ?? 0 }))
    .filter((c) => c.count >= BT_CONTINENT_MIN)
    .map((c) => ({ key: REGION_KEY[c.region], slug: c.slug, count: c.count }));
  // Dieselbe Einteilung, aus der die Kontinentseite ihre Ziele zaehlt (lib/travel), nicht die
  // von lib/continents — sonst stuende ein Land unter einem Kontinent, dessen Liste es nicht fuehrt.
  return buildRelatedHubs({ countryHubs, continentHubs, ctx, continentKeyOfCc: (cc) => { const r = continentOf(cc); return r ? REGION_KEY[r] : null; } });
}

/** Title + description for a best-time region hub (hubStrings has no {token} interpolation). */
export function bestTimeRegionMeta(data: BestTimeRegionData, lang: PageLang): { title: string; description: string } {
  const t = hubStrings(lang);
  const fill = (k: string, vars: Record<string, string | number>) => {
    let s = t(k);
    for (const [kk, v] of Object.entries(vars)) s = s.split(`{${kk}}`).join(String(v));
    return s;
  };
  return {
    title: t("bt.regionMetaTitle", { region: data.regionName }),
    description: t("bt.regionMetaDesc", { region: data.regionName, count: data.dests.length }),
  };
}

export async function continentBestTimeHub(slug: string, lang: PageLang): Promise<BestTimeRegionData | null> {
  const region = SLUG_REGION[slug];
  if (!region) return null;
  const dests = (await destsByRegion()).get(region) ?? [];
  if (dests.length < BT_CONTINENT_MIN) return null;
  const regionName = hubStrings(lang)(`beach.continent.${REGION_KEY[region]}`);
  return { regionName, dests: dests.map(toSeed), showCountry: true, related: await btRelated({ continentKey: REGION_KEY[region] }) };
}

export async function countryBestTimeHub(slug: string, lang: PageLang): Promise<BestTimeRegionData | null> {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const dests = (await btRegionPool()).filter((d) => d.cc === cc);
  if (dests.length < BT_COUNTRY_MIN) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), dests: dests.map(toSeed), showCountry: false, related: await btRelated({ countryCc: cc }) };
}

/** Jeder Kontinent-Slug, den diese Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste, nicht
 *  die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste als
 *  reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const BT_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_REGION);

export async function bestTimeContinentParams(): Promise<Array<{ continent: string }>> {
  const by = await destsByRegion();
  return (Object.keys(SLUG_REGION) as string[])
    .filter((slug) => (by.get(SLUG_REGION[slug])?.length ?? 0) >= BT_CONTINENT_MIN)
    .map((continent) => ({ continent }));
}

export async function bestTimeCountryParams(): Promise<Array<{ country: string }>> {
  const by = new Map<string, number>();
  for (const d of await btRegionPool()) by.set(d.cc, (by.get(d.cc) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= BT_COUNTRY_MIN).map(([cc]) => ({ country: countrySlugFromCode(cc) }));
}
