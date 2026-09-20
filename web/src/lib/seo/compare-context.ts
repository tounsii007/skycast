// EVERGREEN paragraph for the city-comparison pages (/weather-compare/<a>-vs-<b>).
//
// THE PROBLEM. The compare pool is 30,000 canonical URLs — ~1.02 million pages once the 34
// language twins are counted, the second-largest block on the site. Measured live on 21.08.2026
// its sibling similarity was 0.49 and the text unique to one pair, once today's numbers are set
// aside, came to EIGHT words. Everything else was the same table chrome and the same FAQ with two
// names slotted in.
//
// WHAT IS ACTUALLY COMPARABLE WITHOUT LIVE DATA. A pair of coordinates carries more than a single
// place does: the distance between them, how much latitude separates them, whether they even
// share a hemisphere, and — through sun geometry — how differently their years are shaped. Those
// are exact, need no fetch, never change between crawls, and they are the part of a comparison a
// reader cannot get from two columns of numbers.
//
// Three cases, because one template cannot honestly cover them:
//   opposite hemispheres  their seasons run against each other, which reframes the whole table
//   same latitude band    the sun does the same thing over both, so the differences below are
//                         weather rather than astronomy — worth saying plainly
//   a latitude gap        the interesting case: the seasonal SWING in day length, which is not
//                         linear in latitude and is what actually separates the two climates
//
// Two variants per case, chosen from a hash of the pair, so neighbouring pairs do not open alike.
import { sunGeometry } from "./place-sun-geometry";
import { localizedLatitude } from "./city-page-locales";
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { COMPARE_CONTEXT_DATA } from "./compare-context-locales";
import { stableHash } from "./stable-hash";
import { frInterpolate } from "./fr-liaison";

export interface CompareContextDict {
  /** Opposite hemispheres. Placeholders: {a} {b} {km}. */
  oppositeHemisphere: [string, string];
  /** Within SAME_LATITUDE_DEG of each other. Placeholders: {a} {b} {km} {latDiff}. */
  sameLatitude: [string, string];
  /** A real latitude gap. Placeholders: {near} {far} {km} {latDiff} {nearSwing} {farSwing}
   *  {nearMaxElev} {farMaxElev} — `near` is the one closer to the equator. */
  latitudeGap: [string, string];
}

/** Below this latitude difference the two places are treated as sharing a sun. */
export const SAME_LATITUDE_DEG = 2;

/** The pair facts a variant's precondition may inspect. */
export interface GeoFacts {
  /** Highest midday sun over the equator-nearer place, in degrees. */
  nearMaxElev: number;
  /** Highest midday sun over the pole-nearer place, in degrees. */
  farMaxElev: number;
}

/**
 * Preconditions, one per variant, in the SAME ORDER as the locale arrays. A variant whose
 * precondition fails is not eligible for that pair — its sentence would be FALSE, not merely
 * dull, and a false sentence is worse than a repeated one.
 *
 * Variant 0 of every case must stay unconditional: it is the fallback when nothing else is
 * eligible (`compare-context.test.ts` asserts this).
 *
 * The one real precondition so far: latitudeGap's second variant asserts that the equator-nearer
 * place sees the HIGHER solstice sun ("climbs to {nearMaxElev}° over {near} but only
 * {farMaxElev}° over {far}"). Between the tropics that is false — max noon elevation is
 * 90 − |lat − 23.44|, which PEAKS at the tropic rather than at the equator, so a place at 5°
 * sees a lower solstice sun than one at 25°. Measured live on 26.08.2026, 8 of the 43 sampled
 * pages carrying this variant read "climbs to 72° over Abidjan but only 88° over Taipei".
 */
const VARIANT_GUARDS: Record<keyof CompareContextDict, ReadonlyArray<(f: GeoFacts) => boolean>> = {
  oppositeHemisphere: [() => true, () => true],
  sameLatitude: [() => true, () => true],
  latitudeGap: [() => true, (f) => f.nearMaxElev > f.farMaxElev],
};

const RAD = Math.PI / 180;
const EARTH_KM = 6371;

/** Great-circle distance in km — haversine, exact enough to quote to the nearest 10 km. */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = (bLat - aLat) * RAD;
  const dLon = (bLon - aLon) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(aLat * RAD) * Math.cos(bLat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** How many hours a place's day length swings between its longest and shortest day. */
export function daylightSwingHours(lat: number): number {
  const g = sunGeometry(lat);
  return g.maxDaylightHours - g.minDaylightHours;
}

/** Latin-digit number formatter for `lang` — cached; see latin-number.ts. */
const num = (lang: PageLang, value: number, digits: number) => latinNumber(BCP47[lang] ?? "en", value, digits);

const fill = (tpl: string, vars: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot with the name that lands in it —
  // "au-dessus de {city}" has to come out "au-dessus d'Amsterdam". See fr-liaison.
  lang === "fr"
    ? frInterpolate(tpl, vars, false)
    : tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export interface ComparePlace {
  name: string;
  lat: number;
  lon: number;
}

/**
 * The evergreen geometry paragraph for a comparison, or null when the language has no native copy
 * or a coordinate is missing (the block then stays hidden rather than showing English inside a
 * localized page).
 */
export function compareContext(lang: PageLang, a: ComparePlace, b: ComparePlace): string | null {
  const d = COMPARE_CONTEXT_DATA[lang];
  if (!d) return null;
  for (const v of [a.lat, a.lon, b.lat, b.lon]) if (!Number.isFinite(v)) return null;

  const km = distanceKm(a.lat, a.lon, b.lat, b.lon);
  const latDiff = Math.abs(a.lat - b.lat);
  // "Near" is the one closer to the equator — the one with the smaller seasonal swing.
  const [near, far] = Math.abs(a.lat) <= Math.abs(b.lat) ? [a, b] : [b, a];
  const facts: GeoFacts = {
    nearMaxElev: sunGeometry(near.lat).maxNoonElevation,
    farMaxElev: sunGeometry(far.lat).maxNoonElevation,
  };
  const vars: Record<string, string> = {
    a: a.name,
    b: b.name,
    near: near.name,
    far: far.name,
    km: num(lang, Math.round(km / 10) * 10, 0),
    latDiff: num(lang, latDiff, 1),
    nearSwing: num(lang, daylightSwingHours(near.lat), 1),
    farSwing: num(lang, daylightSwingHours(far.lat), 1),
    nearMaxElev: num(lang, Math.round(facts.nearMaxElev), 0),
    farMaxElev: num(lang, Math.round(facts.farMaxElev), 0),
    nearLat: localizedLatitude(lang, near.lat),
    farLat: localizedLatitude(lang, far.lat),
  };

  // The equator counts as neither hemisphere for this purpose: a place AT 0° shares its sun with
  // both sides, so "opposite hemispheres" would be a strange thing to tell a reader.
  const opposite = a.lat * b.lat < 0 && Math.min(Math.abs(a.lat), Math.abs(b.lat)) >= 1;
  const key: keyof CompareContextDict = opposite
    ? "oppositeHemisphere"
    : latDiff < SAME_LATITUDE_DEG
      ? "sameLatitude"
      : "latitudeGap";
  const pool = d[key];
  const guards = VARIANT_GUARDS[key];
  // Choose only among the variants whose sentence is TRUE for this pair. The hash still runs over
  // the eligible set, so neighbouring pairs keep opening differently wherever both variants hold.
  const eligible = pool.filter((_, i) => (guards[i] ?? (() => true))(facts));
  const choices = eligible.length > 0 ? eligible : [pool[0]];
  return fill(choices[stableHash(a.name, b.name) % choices.length], vars, lang);
}
