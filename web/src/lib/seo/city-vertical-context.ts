// EVERGREEN per-place paragraph for the sun-driven secondary city verticals (/uv-index,
// /solar-weather).
//
// THE PROBLEM IT SOLVES. Those verticals carry no place-specific text whatsoever. Measured live
// on 21.08.2026, two /uv-index pages for different cities shared 12 of their 18 sentences
// verbatim; everything that differed was the interpolated city name plus today's readings.
// Sibling similarity came out at 0.65 (uv) and 0.70 (solar) against 0.10 for the primary city
// page — 56,912 canonical URLs each, ~228,000 pages apiece once the language twins are counted.
// Live numbers cannot fix that: they are different on the next crawl, so they are not
// distinguishing content.
//
// THE MATERIAL. Solar geometry (place-sun-geometry.ts) is derived from latitude alone, so it is
// exact for every one of those cities without a single extra byte of data — and on a UV or a PV
// page it is the most relevant evergreen fact there is: UV tracks the sun's angle far more
// closely than it tracks temperature, and panel output tracks daylight hours. Two cities a few
// hundred kilometres apart get visibly different numbers, so the paragraph is genuinely per-place
// rather than a template with a name slotted in.
//
// Three variants per view, chosen from a hash of the place, so neighbours on the same vertical
// rarely open with the same sentence. Every variant uses ONLY summer-side and equinox values:
// inside the polar circles the midday winter sun is below the horizon, and a paragraph that
// printed a negative elevation would be both odd and, to a reader, wrong.
import { sunGeometry, solsticeMonthName, windBelt } from "./place-sun-geometry";
import { localizedLatitude } from "./city-page-locales";
import { BCP47, type PageLang } from "./i18n-seo";
import { VERTICAL_CONTEXT_DATA } from "./city-vertical-context-locales";

/** The views this paragraph is written for. */
export type ContextView = "uv" | "solar" | "wind" | "farming";

export interface VerticalContextDict {
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {solsticeMonth}. */
  uv: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {solsticeMonth}. */
  solar: [string, string, string];
  /** Placeholders: {city} {lat} {belt}. The {belt} slot takes one of `belts` below, so each
   *  language writes both halves and can put the noun in whatever case its own sentences need. */
  wind: [string, string, string];
  /** The four prevailing-wind belts, in the grammatical form this language's `wind` templates
   *  expect: [doldrums, trades, westerlies, polar easterlies]. */
  belts: [string, string, string, string];
  /** Placeholders: {city} {lat} {maxDay} {minDay} {solsticeMonth}. Photoperiod is the farming-
   *  relevant half of the same geometry — it decides which crops can flower at this latitude. */
  farming: [string, string, string];
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Latin-digit number formatter for `lang` — the site renders every other figure that way. */
function num(lang: PageLang, value: number, digits: number): string {
  const tag = BCP47[lang] ?? "en";
  let resolved = tag;
  try {
    if (new Intl.NumberFormat(tag).resolvedOptions().numberingSystem !== "latn") resolved = `${tag}-u-nu-latn`;
  } catch {
    resolved = "en";
  }
  return new Intl.NumberFormat(resolved, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * The evergreen sun-geometry paragraph for a place, or null when the language has no native copy
 * yet (the block then stays hidden rather than showing English inside a localized page).
 */
export function cityVerticalContext(
  view: ContextView,
  lang: PageLang,
  place: { name: string; lat: number; countryCode?: string },
): string | null {
  const d = VERTICAL_CONTEXT_DATA[lang];
  if (!d || !Number.isFinite(place.lat)) return null;
  const g = sunGeometry(place.lat);
  const vars: Record<string, string> = {
    city: place.name,
    lat: localizedLatitude(lang, place.lat),
    maxElev: num(lang, Math.round(g.maxNoonElevation), 0),
    eqElev: num(lang, Math.round(g.equinoxNoonElevation), 0),
    maxDay: num(lang, g.maxDaylightHours, 1),
    minDay: num(lang, g.minDaylightHours, 1),
    solsticeMonth: solsticeMonthName(g.summerSolsticeMonth, BCP47[lang] ?? "en"),
    belt: d.belts[{ doldrums: 0, trades: 1, westerlies: 2, polar: 3 }[windBelt(place.lat)]],
  };
  const pool = d[view];
  return fill(pool[hash(`${place.name}|${place.countryCode ?? ""}|${view}`) % pool.length], vars);
}
