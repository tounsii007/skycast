// "Top comparisons" for /weather-compare/<a>-vs-<b> — replaces the per-continent blocks that
// lib/seo/compare-continent-suggest used to feed (removed 14.09.2026).
//
// Operator decision, 14.09.2026: the page suggests comparisons with a FIXED set of popular
// destinations — Western Europe, North America, Turkey, Japan and Dubai — instead of "more
// comparisons in <the primary city's continent>", and it shows three to six of them depending on
// the screen width (`.suggest-row-6` in globals.css) instead of up to thirty. The screenshot that
// prompted it was a Byron Bay page offering Bridgetown, Port of Spain, Oranjestad and Belize City.
//
// THE MIX. Picks go round-robin through the regions, so the three a phone shows already come from
// three different ones. Inside each region a seed-derived rotation (per pair) spreads the links
// over the whole list instead of piling them on its head — a fixed slice is what once left 82 of
// 123 sampled comparison pages with a byte-identical link list (measured 26.08.2026).
//
// Names are canonical English; CompareView turns each into a COUNTRY-SCOPED token
// (`turkey_antalya`) and localizes it for display, exactly as before.
import { stableHash } from "./stable-hash";

/** A suggestion pill: canonical English city name + ISO-3166 alpha-2 country code. */
export type SuggestCity = readonly [name: string, countryCode: string];

/** The regions, in the order the round-robin visits them. */
export const POPULAR_REGIONS: ReadonlyArray<{ id: string; cities: readonly SuggestCity[] }> = [
  {
    id: "west-europe",
    cities: [
      ["Paris", "FR"], ["London", "GB"], ["Barcelona", "ES"], ["Rome", "IT"], ["Amsterdam", "NL"],
      ["Berlin", "DE"], ["Madrid", "ES"], ["Lisbon", "PT"], ["Vienna", "AT"], ["Munich", "DE"],
      ["Milan", "IT"], ["Zurich", "CH"],
    ],
  },
  {
    id: "north-america",
    cities: [
      ["New York City", "US"], ["Los Angeles", "US"], ["Miami", "US"], ["San Francisco", "US"],
      ["Las Vegas", "US"], ["Chicago", "US"], ["Orlando", "US"], ["Toronto", "CA"], ["Vancouver", "CA"],
      ["Montreal", "CA"],
    ],
  },
  { id: "turkey", cities: [["Istanbul", "TR"], ["Antalya", "TR"], ["Izmir", "TR"]] },
  { id: "japan", cities: [["Tokyo", "JP"], ["Osaka", "JP"], ["Kyoto", "JP"], ["Sapporo", "JP"]] },
  { id: "dubai", cities: [["Dubai", "AE"]] },
];

/** Lookup key for a suggestion in the server-resolved target map (compare-suggest-targets.ts). */
export function suggestKey(name: string, countryCode: string): string {
  return `${name}|${countryCode}`;
}

/** Every city the "Top comparisons" block can ever pick, for resolving their targets up front. */
export function allPopularCities(): SuggestCity[] {
  return POPULAR_REGIONS.flatMap((r) => r.cities);
}

/** How many pills the block renders; `.suggest-row-6` shows 3 / 4 / 5 / 6 of them by width. */
export const POPULAR_COUNT = 6;

/** Stable 32-bit hash of the pair, so every page keeps the same suggestions across crawls. */
export function pairSeed(aToken: string, bToken: string): number {
  return stableHash(aToken, bToken);
}

/** The whole list, starting at a seed-derived offset and wrapping around. */
export function rotate<T>(pool: readonly T[], seed: number): T[] {
  const n = pool.length;
  if (n === 0) return [];
  const start = ((seed % n) + n) % n;
  return [...pool.slice(start), ...pool.slice(0, start)];
}

/**
 * Up to `count` picks, round-robin across the regions (each rotated by `seed`), skipping every
 * city `keep` rejects — the compared pair itself and whatever the country block already shows.
 * A rejected pick is replaced from the SAME region, so the mix survives the skip.
 */
export function popularPicks(seed: number, keep: (c: SuggestCity) => boolean, count = POPULAR_COUNT): SuggestCity[] {
  const queues = POPULAR_REGIONS.map((r, i) => rotate(r.cities, seed + i * 7919).filter(keep));
  const out: SuggestCity[] = [];
  for (let round = 0; out.length < count; round++) {
    let added = false;
    for (const q of queues) {
      if (out.length >= count) break;
      if (round < q.length) {
        out.push(q[round]);
        added = true;
      }
    }
    if (!added) break;
  }
  return out;
}
