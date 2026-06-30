import type { City } from "./world-cities";
import { OUTLOOK_CITIES as WORLD_CITIES } from "./outlook-cities";
import { ISO_A2_TO_NUM } from "./geo/iso-a2-to-num";

// Codes with cities + an ISO mapping but NO usable silhouette in world-atlas
// countries-110m: micro / island states the coarse dataset omits, plus Russia
// and Fiji whose geometry straddles the antimeridian and would frame
// degenerately (a full 360° span). Tied to the 110m dataset; v1 limitation.
const NO_SILHOUETTE = new Set([
  "AG", "BB", "BH", "CV", "CW", "GF", "GP", "GU", "HK", "KI", "KM", "MC",
  "MO", "MP", "MQ", "MT", "MU", "MV", "RE", "SG", "ST", "VI", "WS", "YT",
  "RU", "FJ",
]);

// Distinct country codes that (a) have cities in our dataset, (b) have a
// numeric-ISO silhouette mapping, and (c) actually render — so the picker only
// ever offers a country that produces a map. Computed once at module load.
export const COUNTRY_CODES: string[] = [...new Set(WORLD_CITIES.map((c) => c.countryCode))]
  .filter(
    (cc) => cc && cc.length === 2 && ISO_A2_TO_NUM[cc.toUpperCase()] && !NO_SILHOUETTE.has(cc.toUpperCase()),
  )
  .sort();

const byCountry = new Map<string, City[]>();
for (const c of WORLD_CITIES) {
  const list = byCountry.get(c.countryCode);
  if (list) list.push(c);
  else byCountry.set(c.countryCode, [c]);
}

/** Seed the view: the detected country if it's renderable, else Germany / first. */
export function pickInitialCountry(detected: string | undefined): string {
  const cc = (detected || "").trim().toUpperCase();
  if (COUNTRY_CODES.includes(cc)) return cc;
  return COUNTRY_CODES.includes("DE") ? "DE" : COUNTRY_CODES[0] ?? "DE";
}

/** Cities of a country, sorted by population desc. */
export function citiesOf(countryCode: string): City[] {
  return (byCountry.get(countryCode) ?? []).slice().sort((a, b) => b.pop - a.pop);
}

/** Greedy lat/lon spacing so picks don't visually clump (first-cut; the map
 *  re-thins icon pills against actual pixel positions). */
export function spreadCities(cities: City[], n: number, minDeg: number): City[] {
  const out: City[] = [];
  for (const c of cities) {
    if (out.every((o) => Math.abs(o.lat - c.lat) > minDeg || Math.abs(o.lon - c.lon) > minDeg)) {
      out.push(c);
      if (out.length >= n) break;
    }
  }
  return out;
}
