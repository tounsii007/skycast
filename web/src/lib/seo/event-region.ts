import "server-only";
// Server helpers for the regional event sub-hubs (top events by continent / by top country).
import { buildEventCards } from "./event-cards";
import type { HubCard } from "@/components/seo/EventsHubView";
import { tstr } from "@/lib/i18n-server";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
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
  return { regionName: tstr(lang, `evh.reg.${key}`), cards };
}

export function countryEventHub(slug: string, lang: PageLang): EventRegionData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const cards = buildEventCards().filter((c) => c.countryCode === cc);
  if (cards.length < EVENT_COUNTRY_MIN) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), cards };
}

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
