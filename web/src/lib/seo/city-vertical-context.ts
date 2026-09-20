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
import { localizedLatitude, localizedSummerMonths } from "./city-page-locales";
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { localizedCity } from "@/lib/place-i18n";
import { VERTICAL_CONTEXT_DATA } from "./city-vertical-context-locales";
import { frInterpolate } from "./fr-liaison";

/** The views this paragraph is written for. The last three are CURATED-ENTITY pages rather than
 *  city pages — a ski resort, a beach, a surf break — but they take the same input (a name and a
 *  latitude), so {city} there holds the entity's name. */
export type ContextView =
  | "uv" | "solar" | "wind" | "farming" | "heat" | "fire" | "rain" | "mountain"
  | "ski" | "beach" | "surf"
  | "soaring" | "confidence" | "besttime"
  | "flood" | "longrange"
  | "air" | "outdoor"
  | "tomorrow" | "weekend"
  | "faq";

/** Three wordings, plus an OPTIONAL fourth used only near the equator (see SWING_VIEWS).
 *  A union rather than a 3-tuple so a language can ship the fourth without a type error, and
 *  rather than string[] so a language cannot ship two and still pass. */
export type SwingPool = readonly [string, string, string] | readonly [string, string, string, string];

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
  /** Placeholders: {city} {lat} {maxElev} {maxDay} {summerMonths}. The warm half-year and the
   *  sun angle that loads it — heat stress is what that sun does to a body once humidity is in. */
  heat: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {maxDay} {summerMonths}. Fire weather is a fuel-drying
   *  problem before it is a wind problem, and drying follows sun and day length. */
  fire: [string, string, string];
  /** Placeholders: {city} {lat} {belt}. Which circulation organises the precipitation here —
   *  the pattern behind whatever a single radar cell is doing. */
  rain: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {maxDay} {minDay}. Daylight is the planning constraint
   *  above any freezing level, and sun angle is what warms a sun-facing slope. */
  mountain: [string, string, string];
  /** Placeholders: {city} {lat} {eqElev} {maxDay} {minDay}. A ski day is bounded by midwinter
   *  daylight long before it is bounded by snow. {city} holds the RESORT name here. */
  ski: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {solsticeMonth}. Burn risk
   *  and sea-surface warmth both follow the same sun angle. {city} holds the BEACH name. */
  beach: [string, string, string];
  /** Placeholders: {city} {lat} {belt}. Groundswell is made by the belt's storms far offshore,
   *  not by today's local wind. {city} holds the BREAK name. */
  surf: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {solsticeMonth}. A thermal
   *  is a sun engine, so the sun's ceiling is the day's ceiling. */
  soaring: [string, string, string];
  /** Placeholders: {city} {lat} {belt}. Which circulation carries the weather is one of the
   *  reasons a forecast holds longer in some places than others. */
  confidence: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {swing} {solsticeMonth}.
   *  How sharply a year is divided into seasons — the question the page exists to answer. */
  besttime: SwingPool;
  /** Placeholders: {city} {lat} {belt}. A river answers the rainfall regime of its belt long
   *  before it answers the last few days of weather. */
  flood: [string, string, string];
  /** Placeholders: {city} {lat} {maxDay} {minDay} {swing}. Past a week, a long-range outlook is
   *  largely the seasonal march — the part nobody has to predict. */
  longrange: SwingPool;
  /** Placeholders: {city} {lat} {belt} {maxElev} {eqElev} {solsticeMonth}. Air quality is a
   *  ventilation problem and a photochemistry problem; the belt drives the first, the sun the
   *  second, and neither changes between one reading and the next. */
  air: [string, string, string];
  /** Placeholders: {city} {lat} {maxDay} {minDay} {swing} {solsticeMonth}. The daylight window is
   *  the outdoor-planning constraint no forecast can move — and the one this vertical never
   *  stated, even though it decides how much of a day is usable at all. */
  outdoor: SwingPool;
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {solsticeMonth}. One day out
   *  is the horizon a forecast handles best, so the evergreen half is the geometric ceiling on
   *  how much heating a single day can pick up here. */
  tomorrow: [string, string, string];
  /** Placeholders: {city} {lat} {maxElev} {eqElev} {maxDay} {minDay} {belt}. /faq/<city> answers
   *  live questions, so its only per-place words CHANGE HOURLY — measured 22.08.2026, fair
   *  similarity 0.760 with just 74 unshared words, every one of them a current reading. Strip
   *  those and the stable text is the place name. This is the page's first sentence that
   *  survives a re-crawl. */
  faq: [string, string, string];
  /** Placeholders: {city} {lat} {maxDay} {minDay} {swing} {solsticeMonth}. A weekend is the
   *  shortest span over which the season is effectively constant — which is exactly why the
   *  difference between its two days is weather rather than season. */
  weekend: SwingPool;
}

/** Views whose every variant hinges on the daylight SWING. Near the equator that framing
 *  degenerates — "daylight swings 0.0 hours between the two ends of the year, 12.0 at one and
 *  12.0 at the other" is arithmetically right and says nothing — so these four carry a FOURTH,
 *  equator-only variant. The other views state the two day lengths without calling the
 *  difference a swing ("between 11.9 and 12.1 hours"), which is unexciting but true. */
const SWING_VIEWS = new Set<ContextView>(["outdoor", "besttime", "longrange", "weekend"]);

/** Below this latitude the swing is under an hour: 0.0 h at 0°, 0.4 h at 3°, 0.6 h at 6°,
 *  reaching 1.0 h only around 8°. Measured, not guessed. */
const EQUATOR_LAT = 8;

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
  // The dict is TYPED as complete, but a half-landed translation batch would still leave a view
  // undefined at runtime — and indexing into it would throw inside a server component, i.e. turn a
  // missing paragraph into a 500. Missing copy must degrade to no paragraph, never to an error.
  // Typed as a tuple, so the length check has to go through a widened view of it — the point is
  // the RUNTIME shape of a half-landed translation batch, which the type cannot describe.
  let pool = d[view] as readonly string[] | undefined;
  if (!Array.isArray(pool) || pool.length === 0 || !Array.isArray(d.belts)) return null;
  // The equator variant is chosen by LATITUDE, never by the hash. Letting it into the normal
  // rotation would put "day length barely moves" on Oslo for a quarter of all places — a
  // factual error, not a style one.
  if (SWING_VIEWS.has(view) && pool.length > 3) {
    pool = Math.abs(place.lat) < EQUATOR_LAT ? [pool[3]] : pool.slice(0, 3);
  }

  const g = sunGeometry(place.lat);
  // Round the daylight pair ONCE, then take the swing from the rounded values. Rounding the three
  // numbers independently lets a paragraph contradict itself in front of the reader: measured live
  // on 22.08.2026, 6 of 12 /outdoor-weather pages printed a spread that disagreed with their own
  // two components, Paris among them with "16.0 hours and the shortest 8.0 - a 7.9-hour spread".
  // Three of the templates print all three numbers in one sentence, so anyone who subtracts finds
  // it. The rounded pair is the single source of truth for all three slots.
  const maxDay = Math.round(g.maxDaylightHours * 10) / 10;
  const minDay = Math.round(g.minDaylightHours * 10) / 10;
  const vars: Record<string, string> = {
    // The name the READER sees on this page, not the raw one. The surrounding view localizes its
    // heading and breadcrumb through localizedCity, so a paragraph interpolating place.name put a
    // second, foreign spelling of the same city into the same screen: measured live on 22.08.2026
    // the German /de/air-quality page for Peking said "die Zirkulation, die Beijing durchspült",
    // and Schanghai, Warschau, Rom, Mailand and Kopenhagen were all wrong the same way — twice in
    // one paragraph for two of the variants. Localizing HERE rather than at the 19 call sites is
    // what stops the two spellings drifting apart again. Places with no exonym come back unchanged,
    // so resort, beach and surf-break names are untouched.
    city: localizedCity(place.name, lang, place.countryCode),
    lat: localizedLatitude(lang, place.lat),
    maxElev: num(lang, Math.round(g.maxNoonElevation), 0),
    eqElev: num(lang, Math.round(g.equinoxNoonElevation), 0),
    maxDay: num(lang, maxDay, 1),
    minDay: num(lang, minDay, 1),
    solsticeMonth: solsticeMonthName(g.summerSolsticeMonth, BCP47[lang] ?? "en"),
    belt: d.belts[{ doldrums: 0, trades: 1, westerlies: 2, polar: 3 }[windBelt(place.lat)]],
    summerMonths: localizedSummerMonths(lang, place.lat) ?? "",
    swing: num(lang, maxDay - minDay, 1),
  };
  // Hashed on the RAW name on purpose: the variant a place gets must be the same in all 34
  // languages, and localizedCity would otherwise hand German and English different sentences for
  // the same city.
  return fill(pool[hash(`${place.name}|${place.countryCode ?? ""}|${view}`) % pool.length], vars, lang);
}
