import "server-only";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  ISLANDS,
  MIDDLE_EAST,
  type Destination,
} from "@/lib/travel-data";
import { interleaveByContinent } from "@/lib/continents";

/**
 * The homepage TravelCard's "Worldwide" and "Europe" destination pools, built HERE
 * (server-only) so the large `travel-data` arrays never enter the client bundle.
 *
 * Previously TravelCard (a "use client" component, shipped to every homepage via
 * TravelCardLazy) imported CITIES/BEACHES/AFRICA/ASIA/ISLANDS/MIDDLE_EAST and built
 * these two pools at MODULE scope. That pulled the whole ~536 KB `travel-data` file —
 * BEACHES alone is ~3k rows / ~63 % of it — into the client chunk to use ~270 rows,
 * the single largest "unused JS" item on the page. Computing the pools on the server
 * and passing only the minimal {@link TravelPoolItem} rows across the RSC boundary
 * removes those arrays from the browser entirely while keeping the exact same data.
 *
 * The pool CONTENTS and ORDER are identical to the old client-side constants — the
 * only change is where they are built and that `blurb` (unused by the card) is dropped.
 */

/** Exactly the fields the client TravelCard reads — no `blurb`. Structurally a
 *  `Destination` (blurb is optional), so it flows straight into the card's existing
 *  Destination-typed props and `useDestinationBriefs`. */
export interface TravelPoolItem {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
}

export interface TravelPools {
  worldwide: TravelPoolItem[];
  europe: TravelPoolItem[];
}

// Europe by ISO alpha-2 — used to build the "Europe" pool from the global lists.
const EUROPEAN_CC = new Set([
  "PT", "ES", "IT", "GR", "FR", "GB", "IE", "NL", "BE", "DE", "AT", "CH", "CZ", "HU", "PL",
  "DK", "SE", "NO", "FI", "IS", "RO", "BG", "HR", "RS", "SI", "SK", "LT", "LV", "EE", "UA",
  "LU", "MT", "CY", "AL", "MK", "BA", "ME",
]);

/** Drop duplicate destinations by name, keeping first occurrence. */
function dedupeByName(list: Destination[]): Destination[] {
  const seen = new Set<string>();
  return list.filter((d) => (seen.has(d.name) ? false : (seen.add(d.name), true)));
}

/** Reduce a curated Destination to the minimal row the client card needs. */
function strip(d: Destination): TravelPoolItem {
  return { name: d.name, country: d.country, countryCode: d.countryCode, lat: d.lat, lon: d.lon };
}

// Worldwide pool — TRULY global, EVERY continent INCLUDING Europe, drawn generously
// from all the lists so the client's continent round-robin has a deep field to spread
// across. Deduped by name, interleaved by continent, capped at 180. (Identical to the
// former client-side WORLDWIDE constant.)
const WORLDWIDE: TravelPoolItem[] = interleaveByContinent(
  dedupeByName([
    ...CITIES,
    ...MIDDLE_EAST.slice(0, 24),
    ...AFRICA,
    ...ASIA,
    ...ISLANDS.slice(0, 24),
  ]),
  (d) => d.countryCode,
)
  .slice(0, 180)
  .map(strip);

// Europe pool — the European subset across the city + beach lists (identical to the
// former client-side EUROPE constant).
const EUROPE: TravelPoolItem[] = dedupeByName([
  ...CITIES.filter((d) => EUROPEAN_CC.has(d.countryCode)),
  ...BEACHES.filter((d) => EUROPEAN_CC.has(d.countryCode)).slice(0, 30),
])
  .slice(0, 90)
  .map(strip);

/** Server-computed pools passed to the client TravelCard as plain-data props. */
export const HOME_TRAVEL_POOLS: TravelPools = { worldwide: WORLDWIDE, europe: EUROPE };
