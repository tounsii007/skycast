import "server-only";
// Server helpers for the regional event sub-hubs (top events by continent / by top country).
import { buildEventCards } from "./event-cards";
import type { HubCard, RelatedEventHubs, RelatedCountryLink, RelatedContinentLink } from "@/components/seo/EventsHubView";
import { tstr } from "@/lib/i18n-server";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
import { continentOf } from "@/lib/continents";
import { landNeighbors } from "@/lib/geo/country-borders";
import type { PageLang } from "./i18n-seo";

/** A country needs at least this many events for its own hub — "the countries with the most events". */
export const EVENT_COUNTRY_MIN = 8;
/** A continent needs at least this many events for its own hub. */
export const EVENT_CONTINENT_MIN = 4;

// URL slug ↔ the region key the cards carry (and its evh.reg.<key> label). "other" has no hub.
const SLUG_TO_KEY: Record<string, string> = {
  europe: "europe",
  africa: "africa",
  "north-america": "northAmerica",
  "south-america": "southAmerica",
  asia: "asia",
  oceania: "oceania",
};
const KEY_TO_SLUG: Record<string, string> = Object.fromEntries(Object.entries(SLUG_TO_KEY).map(([s, k]) => [k, s]));

export interface EventRegionData {
  regionName: string;
  cards: HubCard[];
  related: RelatedEventHubs;
}

/**
 * Build the three related-hub lists from the FULL event set (a sub-hub only holds its own cards, so
 * these can't be derived client-side). `ctx` names the current hub so it is excluded from its lists
 * and so neighbours are only offered for a non-European country hub.
 */
export function relatedEventHubs(ctx: { countryCc?: string; continentKey?: string }): RelatedEventHubs {
  const cards = buildEventCards();
  const ccCounts = new Map<string, number>();
  const regionCounts = new Map<string, number>();
  for (const c of cards) {
    ccCounts.set(c.countryCode, (ccCounts.get(c.countryCode) ?? 0) + 1);
    regionCounts.set(c.region, (regionCounts.get(c.region) ?? 0) + 1);
  }
  // Use the canonical country name, NOT the card's free-text `country` (a few multi-country events
  // carry strings like "Spain, Portugal & Morocco" that would otherwise leak in as the label).
  const countryLink = (cc: string): RelatedCountryLink => ({
    cc,
    slug: countrySlugFromCode(cc),
    name: countryName(cc),
    count: ccCounts.get(cc) ?? 0,
  });

  const continents: RelatedContinentLink[] = [...regionCounts.entries()]
    .filter(([key, n]) => n >= EVENT_CONTINENT_MIN && key in KEY_TO_SLUG && key !== ctx.continentKey)
    .sort((a, b) => b[1] - a[1])
    .map(([key, n]) => ({ key, slug: KEY_TO_SLUG[key], count: n }));

  const european: RelatedCountryLink[] = [...ccCounts.entries()]
    .filter(([cc, n]) => n >= EVENT_COUNTRY_MIN && continentOf(cc) === "Europe" && cc !== ctx.countryCc)
    .sort((a, b) => b[1] - a[1])
    .map(([cc]) => countryLink(cc));

  let neighbors: RelatedCountryLink[] = [];
  if (ctx.countryCc && continentOf(ctx.countryCc) !== "Europe") {
    const nb = new Set(landNeighbors(ctx.countryCc));
    neighbors = [...ccCounts.entries()]
      .filter(([cc, n]) => n >= EVENT_COUNTRY_MIN && nb.has(cc))
      .sort((a, b) => b[1] - a[1])
      .map(([cc]) => countryLink(cc));
  }
  return { neighbors, european, continents };
}

/** Title + description for an event region hub (app i18n has no {token} interpolation). */
export function eventRegionMeta(data: EventRegionData, lang: PageLang): { title: string; description: string } {
  const fill = (k: string, vars: Record<string, string | number>) => {
    let s = tstr(lang, k);
    for (const [kk, v] of Object.entries(vars)) s = s.split(`{${kk}}`).join(String(v));
    return s;
  };
  return {
    title: fill("evh.regionMetaTitle", { region: data.regionName }),
    description: fill("evh.regionMetaDesc", { region: data.regionName, count: data.cards.length }),
  };
}

export function continentEventHub(slug: string, lang: PageLang): EventRegionData | null {
  const key = SLUG_TO_KEY[slug];
  if (!key) return null;
  const cards = buildEventCards().filter((c) => c.region === key);
  if (cards.length < EVENT_CONTINENT_MIN) return null;
  return { regionName: tstr(lang, `evh.reg.${key}`), cards, related: relatedEventHubs({ continentKey: key }) };
}

export function countryEventHub(slug: string, lang: PageLang): EventRegionData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const cards = buildEventCards().filter((c) => c.countryCode === cc);
  if (cards.length < EVENT_COUNTRY_MIN) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), cards, related: relatedEventHubs({ countryCc: cc }) };
}

/** Jeder Kontinent-Slug, den diese Vertikale UEBERHAUPT bedienen kann — die Vokabel-Liste, nicht
 *  die der Seiten, die das Mengentor passieren. `lib/seo/subhub-vocab.ts` haelt dieselbe Liste als
 *  reine Zeichenketten fuer den Proxy nach; `subhub-vocab.test.ts` haelt beide gleich. */
export const EVENT_CONTINENT_SLUGS: readonly string[] = Object.keys(SLUG_TO_KEY);

export function eventContinentParams(): Array<{ continent: string }> {
  const by = new Map<string, number>();
  for (const c of buildEventCards()) by.set(c.region, (by.get(c.region) ?? 0) + 1);
  return Object.keys(SLUG_TO_KEY)
    .filter((slug) => (by.get(SLUG_TO_KEY[slug]) ?? 0) >= EVENT_CONTINENT_MIN)
    .map((continent) => ({ continent }));
}

export function eventCountryParams(): Array<{ country: string }> {
  const by = new Map<string, number>();
  for (const c of buildEventCards()) by.set(c.countryCode, (by.get(c.countryCode) ?? 0) + 1);
  return [...by.entries()].filter(([, n]) => n >= EVENT_COUNTRY_MIN).map(([cc]) => ({ country: countrySlugFromCode(cc) }));
}

/** Region-hub cross-links for the main event hub: continents + top countries. */
export function eventRegionLinks(lang: PageLang): { continents: Array<{ slug: string; label: string; count: number }>; countries: Array<{ slug: string; cc: string; label: string; count: number }> } {
  const cards = buildEventCards();
  const byRegion = new Map<string, number>();
  const byCc = new Map<string, number>();
  for (const c of cards) {
    byRegion.set(c.region, (byRegion.get(c.region) ?? 0) + 1);
    byCc.set(c.countryCode, (byCc.get(c.countryCode) ?? 0) + 1);
  }
  const continents = Object.keys(KEY_TO_SLUG)
    .map((key) => ({ slug: KEY_TO_SLUG[key], key, count: byRegion.get(key) ?? 0 }))
    .filter((c) => c.count >= EVENT_CONTINENT_MIN)
    .sort((a, b) => b.count - a.count)
    .map((c) => ({ slug: c.slug, label: tstr(lang, `evh.reg.${c.key}`), count: c.count }));
  const countries = [...byCc.entries()]
    .filter(([, n]) => n >= EVENT_COUNTRY_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ slug: countrySlugFromCode(cc), cc, label: localizedCountry(cc, lang, countryName(cc)), count: n }));
  return { continents, countries };
}
