// EVERGREEN per-summit paragraph for /mountains/<slug>.
//
// THE PROBLEM. 1,550 curated summits, sibling similarity 0.64 measured live on 21.08.2026 — the
// worst of the four entity verticals after ski. Only 120 peaks carry a hand-written description
// (mountain-desc-overrides.ts); the other 1,430 open with a generated lead and a three-word
// tagline, and everything else on the page is the same activity-score chrome with a name in it.
// Everest, K2 and Kangchenjunga are among the 1,430.
//
// WHAT MAKES A SUMMIT PAGE DIFFERENT FROM THE NEXT ONE. Unlike a city, a curated summit carries
// real per-entity data already: elevation, prominence, a representative valley height, its range
// and whether it is its country's highest point. Those numbers are unique to the peak, exact, and
// never change — everything a live forecast is not. Two of them can be turned into a fact a
// reader actually wants:
//
//   RELIEF   summit minus valley, and what the standard atmospheric lapse rate (6.5 °C/1,000 m)
//            makes of that difference — the temperature gap between trailhead and top, which is
//            the number that decides what goes in the pack.
//   PROMINENCE  how far the peak rises above the highest col connecting it to anything taller.
//            It is what separates a mountain from a shoulder of a bigger one, and it varies
//            enormously between peaks of the same height.
//
// Peaks whose record carries neither fall back to the daylight window at their latitude, which is
// always computable — so every one of the 1,550 gets a paragraph, not just the well-documented
// ones.
import { sunGeometry } from "./place-sun-geometry";
import { localizedLatitude } from "./city-page-locales";
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { rangePhraseIn, isSingleMountainRange } from "./range-locatives";
import { SUMMIT_CONTEXT_DATA } from "./summit-context-locales";
import { MOUNTAINS } from "../mountains-data";
import { frInterpolate } from "./fr-liaison";
import { LAPSE_C_PER_KM } from "./mountain-bands";

/**
 * Standard atmospheric lapse rate, °C per 1,000 m — the textbook figure the prose names.
 *
 * Die Zahl steht in `mountain-bands.ts`, weil sie von BEIDEN Seiten gebraucht wird und dieses
 * Modul den ganzen Gipfeldatensatz mitzieht — eine Client-Komponente darf es nicht importieren.
 * Der Regions-Hub rechnete seinen Lapse-Rate-Satz deshalb mit einer EIGENEN Konstante von 6,0,
 * waehrend die Antwort darueber "etwa 6,5 Grad je 1.000 m" sagte (siehe MountainRegionHub).
 */
export const LAPSE_RATE_C_PER_KM = LAPSE_C_PER_KM;

export interface SummitContextDict {
  /** Needs a valley height. Placeholders: {name} {summitM} {valleyM} {relief} {lapse}. */
  relief: [string, string];
  /** Needs a prominence. Placeholders: {name} {prominenceM} {summitM} {range} {rangePhrase}.
   *  {range} is the ENGLISH range name; {rangePhrase} is the range with its preposition in the
   *  page's language (range-locatives), for a language whose prose must not carry a Latin name. */
  prominence: [string, string];
  /** Always available. Placeholders: {name} {lat} {maxDay} {minDay}. */
  daylight: [string, string];
  /** Appended (with a leading space) when the peak is its country's highest. Placeholder: {country}. */
  nationalPeak: string;
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Latin-digit number formatter for `lang` — cached; see latin-number.ts. */
const num = (lang: PageLang, value: number, digits: number) => latinNumber(BCP47[lang] ?? "en", value, digits);

const fill = (tpl: string, vars: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot with the name that lands in it —
  // "au-dessus de {city}" has to come out "au-dessus d'Amsterdam". See fr-liaison.
  lang === "fr"
    ? frInterpolate(tpl, vars, false)
    : tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export interface SummitLike {
  name: string;
  lat: number;
  summitM: number;
  valleyM?: number;
  prominenceM?: number;
  range?: string;
  country: string;
  nationalPeak?: boolean;
}

// The first prominence sentence says the col links the peak "to anything taller in the {range}".
// For the highest summit of its range there is nothing taller in it: Everest's page claimed a taller
// Himalayan peak, K2's a taller Karakoram one, Mont Blanc's a taller one in the Alps. 546 of the 1,550
// summits top their range in the dataset (16.09.2026) — most ranges are curated with few peaks. A range
// the dataset does not know (test fixtures) counts as not topped, which is what the sentence assumed.
let rangeTops: Map<string, number> | null = null;
function topsItsRange(m: SummitLike): boolean {
  if (!m.range) return false;
  if (!rangeTops) {
    rangeTops = new Map();
    for (const x of MOUNTAINS) if (x.range) rangeTops.set(x.range, Math.max(rangeTops.get(x.range) ?? -Infinity, x.summitM));
  }
  const top = rangeTops.get(m.range);
  return top != null && m.summitM >= top;
}

/**
 * The evergreen paragraph for a summit, or null when the language has no native copy yet.
 * Which fact it leads with depends on what the peak's record actually carries — a page never
 * claims a prominence or a valley height that is not in the dataset.
 */
export function summitContext(lang: PageLang, m: SummitLike, localizedName?: string, localizedCountry?: string): string | null {
  const d = SUMMIT_CONTEXT_DATA[lang];
  if (!d || !Number.isFinite(m.summitM)) return null;
  const g = sunGeometry(m.lat);
  const relief = m.valleyM != null && Number.isFinite(m.valleyM) ? m.summitM - m.valleyM : null;
  const rangePhrase = m.range ? rangePhraseIn(m.range, lang) : null;
  const vars: Record<string, string> = {
    name: localizedName ?? m.name,
    country: localizedCountry ?? m.country,
    range: m.range ?? "",
    // The Arabic and Persian sentences printed "في سلسلة Himalaya" / "در رشته‌کوه Himalaya": a bare
    // English name after a hard-coded head word. The phrase table already says it natively.
    rangePhrase: rangePhrase ?? "",
    lat: localizedLatitude(lang, m.lat),
    summitM: num(lang, Math.round(m.summitM), 0),
    valleyM: m.valleyM != null ? num(lang, Math.round(m.valleyM), 0) : "",
    prominenceM: m.prominenceM != null ? num(lang, Math.round(m.prominenceM), 0) : "",
    relief: relief != null ? num(lang, Math.round(relief), 0) : "",
    lapse: relief != null ? num(lang, Math.round((relief * LAPSE_RATE_C_PER_KM) / 100) / 10, 1) : "",
    maxDay: num(lang, g.maxDaylightHours, 1),
    minDay: num(lang, g.minDaylightHours, 1),
  };

  // Only offer a case the peak's own record can support. Relief needs a valley height AND enough
  // of a gap to be worth a sentence; prominence needs a real figure and a range to name.
  const pool: string[] = [];
  if (relief != null && relief >= 300) pool.push(...d.relief);
  // A language whose sentence takes the phrase gets it only where the table has one — 304 of the
  // 621 ranges have none — and not where the "range" is the peak's own mountain (Ben Lomond); it
  // then tells the relief or the daylight fact instead.
  const needsPhrase = d.prominence.some((t) => t.includes("{rangePhrase}"));
  const phraseFits = !!rangePhrase && !(m.range && isSingleMountainRange(m.range));
  if (m.prominenceM != null && m.prominenceM >= 100 && m.range && (!needsPhrase || phraseFits)) pool.push(...d.prominence);
  pool.push(...d.daylight);

  let template = pool[hash(`${m.name}|${m.summitM}`) % pool.length];
  // The top of a range takes the second prominence sentence, which only says the peak stands clear
  // of its neighbours. Swapping the pick instead of shrinking the pool leaves every other page as it was.
  if (template === d.prominence[0] && topsItsRange(m)) template = d.prominence[1];
  const chosen = fill(template, vars, lang);
  return m.nationalPeak ? `${chosen} ${fill(d.nationalPeak, vars, lang)}` : chosen;
}
