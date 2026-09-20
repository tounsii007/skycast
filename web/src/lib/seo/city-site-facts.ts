// Derived per-city facts for /weather/<country>/<city> — the `cities` family.
//
// WHY. Measured live on 29.08.2026, `cities` carried a median pairwise overlap of 0.284 above its
// own chrome floor across 132,000 canonical URLs. That is a smaller gap than the specialist
// verticals carry, and it is by far the largest pool on the site: the same 0.284 over 132k pages
// outweighs 0.6 over 60k. Eleventh engine, after compare, wind, farming, fire, heat-stress,
// nowcast, mountain, solar, uv and climate.
//
// WHERE THE 0.284 COMES FROM: NOT IDENTIFIED. This paragraph previously said it — that the evergreen
// intro (lib/seo/city-climate-intro.ts) collapses to "ten vocabularies over 132,000 pages" — and
// that was asserted from reading the source, never measured. Measured on 30.08.2026 by generating
// the intro across realistic pools and scoring it the way the audit scores a live page (5-word
// shingles, place name and digits masked):
//
//   worldwide, all five zones      174 distinct texts per 200 pages   median pairwise 0.129
//   Europe, 36-60 N                 85                                median 0.162
//   one country, one zone (DE)      37                                median 0.190
//
// So the intro is more varied than the old claim by two orders of magnitude, and its own median sits
// at or below the family's measured gap rather than driving it. The honest position is that the
// source of the 0.284 has not been isolated — the audit reads the WHOLE page, and the FAQ answers,
// the tile labels and the shared chrome are all still candidates.
//
// This engine is therefore justified on what it ADDS, not on a diagnosis of what is wrong: the page
// carries no prose at all about the shape of the coming week, and selection from live data varies
// per place AND per situation, which is the axis the measurement responds to. Whether it moves the
// 0.284 is a question for the next live measurement, not a claim to make here in advance.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the current temperature, the apparent
// temperature, the condition, humidity, cloud cover, wind speed and direction, gusts, the UV index,
// visibility and pressure — all as tiles; today's maximum, minimum and precipitation probability;
// the hourly table; the sixteen daily rows with their codes, ranges and probabilities; and five FAQ
// answers built from the same current values. The evergreen intro adds the latitude band, the
// hemisphere, the season months and the coordinate.
//
// WHAT IS LEFT. The tiles print the CURRENT value of pressure, visibility and humidity and nothing
// reads their SHAPE over the coming days. There is no dew point anywhere in the app. And the
// sixteen daily rows are rendered one by one without anything saying what the fortnight does as a
// whole — whether its second half runs warmer or colder than its first.
//
// WHY NO SUN GEOMETRY HERE. Latitude-driven day length and solar elevation would be the obvious
// evergreen material, and they are already spent: place-sun-geometry.ts feeds /uv-index and
// /solar-weather. Those are different sitemap families, so a duplication audit scoped per family
// would never see it — but it would be the same sentence about the same city on three of its
// pages, which is the thing this campaign is against, not a metric it is trying to beat.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { CITY_SITE_FACT_DATA } from "./city-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface CitySite {
  name: string;
  /** The hourly series. `pressure` and `visibility` are optional at the provider level — the MET
   *  Norway fallback omits them — so every consumer here guards rather than assumes. */
  hours: Array<{
    time: string;
    temperature: number;
    humidity: number;
    cloudCover: number;
    pressure?: number;
    visibility?: number;
  }>;
  /** The sixteen daily rows. */
  days: Array<{ tempMax: number; tempMin: number }>;
}

export type CityFactKind =
  // pressure — the barometric shape of the coming days; the page prints only the current value
  | "pressureDeepLow"
  | "pressureStrongHigh"
  | "pressureFlat"
  // moisture — the dew point, which exists nowhere else in the app
  | "airMuggy"
  | "airDry"
  // arc — what the fortnight does as a whole, which sixteen separate rows cannot say
  | "arcWarming"
  | "arcCooling"
  // cloud — how much of the week sits under a closed sky
  | "cloudPersistent"
  | "cloudBright"
  // vis — a genuinely low visibility, against the single current reading in its tile
  | "visMurky";

const FAMILY: Record<CityFactKind, "pressure" | "moisture" | "arc" | "cloud" | "vis"> = {
  pressureDeepLow: "pressure",
  pressureStrongHigh: "pressure",
  pressureFlat: "pressure",
  airMuggy: "moisture",
  airDry: "moisture",
  arcWarming: "arc",
  arcCooling: "arc",
  cloudPersistent: "cloud",
  cloudBright: "cloud",
  visMurky: "vis",
};

export type CitySiteFactDict = Partial<Record<CityFactKind, string>>;

interface Fact {
  kind: CityFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** Both bounds are read against standard-atmosphere sea level, 1013.25 hPa — a defined reference
 *  rather than a threshold chosen here.
 *
 *  A named low, not merely a grey day: 995 hPa is the rough floor of an ordinary Atlantic
 *  depression's centre passing overhead. */
const P_LOW = 995;
/** A ridge that will hold. Anticyclones over land routinely reach this and rarely pass it. */
const P_HIGH = 1025;
/** "Flat" has to mean flat. A barometer moving less than this across a whole week is unusual
 *  outside the tropics, which is precisely why it is worth a sentence there. */
const P_RANGE_FLAT = 6;

/** Dew point at or above this is what people mean by muggy — the ISO/WMO-adjacent comfort
 *  threshold used for sultriness, not an invented one. */
const DEW_MUGGY_C = 18;
/** Dew-point depression: how far the air is from saturation. 20 K is desert-dry. */
const DEPRESSION_DRY_K = 20;

/** Half a degree of shift between the two halves of a fortnight is inside the noise; two is a
 *  change a reader can feel and plan around. */
const ARC_SHIFT_C = 2;

/** Share of daylight hours at or above this cloud cover for the sky to count as closed. */
const CLOUD_CLOSED_PCT = 80;
const CLOUD_CLEAR_PCT = 25;
const CLOUD_SHARE_HIGH = 0.6;
const CLOUD_SHARE_LOW = 0.55;

/** Visibility in metres, and the family is DELIBERATELY ONE-SIDED.
 *
 *  There was a `visFar` kind here, firing above 25 km. It could never have fired: Open-Meteo caps
 *  visibility at about 24 km, which is why the dashboard gauge normalises against `km / 24` and why
 *  every current-weather fixture in the test suite uses 24000 as its clear-air value. Worse than
 *  never firing, the sentence it carried inferred a real sight line from that ceiling — "sight lines
 *  that long need low humidity and few particles at once" — which reads a measurement into a number
 *  that is only the top of the model's scale.
 *
 *  A LOW value carries no such problem: 2 km of visibility is measured, not clipped, and fog basins,
 *  haze and the still air under an inversion are genuinely place-specific. So the family reports
 *  only the low end. A clear week is already described by `cloudBright`. */
const VIS_MURKY_M = 6_000;

/**
 * THE PARAGRAPH IS OFF. See the same flag in climate-city-facts.ts for the full account.
 *
 * The English copy of this engine was adversarially fact-checked on 29.08.2026 by two independent
 * reviewers. Of ten kinds, NONE passed both cleanly; seven were called wrong. The pressure family,
 * the dry-air sentence, both arc sentences and the visibility sentence each attach a mechanism to a
 * quantity it does not govern — the same failure shape as the climate engine and as three
 * consecutive attempts at one ski lead.
 *
 * Remove this flag only after the sentences are rewritten, re-verified by a reviewer that did not
 * write them, and re-translated. Nothing here is deployed; this guards against a deploy landing in
 * the middle of that work.
 */
export const COPY_UNDER_REVISION = true;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Dew point from temperature and relative humidity, Magnus-Tetens with the Sonntag coefficients.
 * Valid from about −45 to +60 °C, which covers every inhabited place; outside that the caller gets
 * a number it should not use, so the range is checked here rather than trusted.
 */
export function dewPoint(tempC: number, rhPct: number): number | null {
  if (!isNum(tempC) || !isNum(rhPct)) return null;
  if (tempC < -45 || tempC > 60) return null;
  // A reported 0 % is a sensor fault, not dry air: the logarithm would run to −∞.
  if (rhPct < 1 || rhPct > 100) return null;
  const g = Math.log(rhPct / 100) + (17.62 * tempC) / (243.12 + tempC);
  return (243.12 * g) / (17.62 - g);
}

/** Every fact this city's data supports, with its salience. Exported for the tests. */
export function citySiteFacts(lang: PageLang, s: CitySite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const deg = (v: number, digits = 0) => `${n(v, digits)}\u00a0°C`;

  /** Six languages set the per-cent sign tight (en, ja, ko, zh, ar, fa) and twenty-eight protect a
   *  space before it. That belongs to a formatter, not to 34 hand-written sentences. */
  const pct = (v: number) => fmtPercent(Math.round(v), tag);

  const out: Fact[] = [];
  const push = (kind: CityFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // A week is the window every family below reads: beyond it the models are describing a
  // distribution rather than a day, and a sentence built on hour 300 would be quietly false.
  //
  // It must also BE a week. Every sentence in the locale files says "this week" in its own
  // language, and the main forecast carries forecast_days=16, so on the normal path there are 384
  // hourly points and the slice is full. The MET Norway fallback is the case to guard: it is a
  // different product with a shorter horizon, and a `>= 48` field count inside a 60-hour array
  // would let a two-and-a-half-day sample be described as a week. That is not a crash and not a
  // wrong number — it is a sentence quietly overstating what it read, which is the hardest kind of
  // error to find later. Five days is the floor; below it the engine says nothing at all.
  // `arc` is deliberately NOT gated on this: it reads the daily rows, which the fallback still
  // carries, and its sentence talks about the {days}-day outlook rather than about a week.
  const week = s.hours.slice(0, 24 * 7);
  const hasWeek = week.length >= 24 * 5;

  // ── pressure: the barometric shape. The tile prints one number; this reads the run.
  const press = week.map((h) => h.pressure).filter(isNum);
  if (hasWeek && press.length >= 48) {
    const lo = Math.min(...press);
    const hi = Math.max(...press);
    const vars = { city: s.name, lo: n(Math.round(lo)), hi: n(Math.round(hi)), range: n(Math.round(hi - lo)) };
    if (lo <= P_LOW) {
      push("pressureDeepLow", Math.min(1, (P_LOW - lo) / 25 + 0.5), vars);
    } else if (hi >= P_HIGH) {
      push("pressureStrongHigh", Math.min(1, (hi - P_HIGH) / 15 + 0.45), vars);
    } else if (hi - lo <= P_RANGE_FLAT) {
      push("pressureFlat", Math.min(1, (P_RANGE_FLAT - (hi - lo)) / P_RANGE_FLAT + 0.35), vars);
    }
  }

  // ── moisture: the dew point. Not printed anywhere in the app, and it is what "close" means.
  const dews = week
    .map((h) => (isNum(h.temperature) && isNum(h.humidity) ? { d: dewPoint(h.temperature, h.humidity), t: h.temperature } : null))
    .filter((x): x is { d: number; t: number } => x != null && isNum(x.d));
  if (hasWeek && dews.length >= 48) {
    const peakDew = Math.max(...dews.map((x) => x.d));
    // The depression is read at its WIDEST, which is the afternoon — the moment dry air is dry.
    const maxDepression = Math.max(...dews.map((x) => x.t - x.d));
    const vars = { city: s.name, dew: deg(peakDew, 1), depression: n(Math.round(maxDepression)) };
    if (peakDew >= DEW_MUGGY_C) {
      push("airMuggy", Math.min(1, (peakDew - DEW_MUGGY_C) / 8 + 0.45), vars);
    } else if (maxDepression >= DEPRESSION_DRY_K) {
      push("airDry", Math.min(1, (maxDepression - DEPRESSION_DRY_K) / 15 + 0.4), vars);
    }
  }

  // ── arc: what the fortnight does as a whole. Sixteen rows cannot say this; only their halves can.
  const days = s.days.filter((d) => isNum(d.tempMax) && isNum(d.tempMin));
  if (days.length >= 12) {
    const mid = Math.floor(days.length / 2);
    const mean = (xs: typeof days) => xs.reduce((a, d) => a + (d.tempMax + d.tempMin) / 2, 0) / xs.length;
    const first = mean(days.slice(0, mid));
    const second = mean(days.slice(mid));
    const shift = second - first;
    const vars = { city: s.name, shift: deg(Math.abs(shift), 1), days: n(days.length) };
    if (shift >= ARC_SHIFT_C) push("arcWarming", Math.min(1, (shift - ARC_SHIFT_C) / 5 + 0.45), vars);
    else if (shift <= -ARC_SHIFT_C) push("arcCooling", Math.min(1, (Math.abs(shift) - ARC_SHIFT_C) / 5 + 0.45), vars);
  }

  // ── cloud: how much of the week sits under a closed sky. The tile prints this hour's cover.
  const clouds = week.map((h) => h.cloudCover).filter(isNum);
  if (hasWeek && clouds.length >= 48) {
    const closed = clouds.filter((v) => v >= CLOUD_CLOSED_PCT).length / clouds.length;
    const clear = clouds.filter((v) => v <= CLOUD_CLEAR_PCT).length / clouds.length;
    // Through fmtPercent, so the sign and its spacing follow the language rather than the template:
    // six languages set it tight and twenty-eight protect a space before it.
    const vars = { city: s.name, closed: pct(closed * 100), clear: pct(clear * 100) };
    if (closed >= CLOUD_SHARE_HIGH) push("cloudPersistent", Math.min(1, (closed - CLOUD_SHARE_HIGH) / 0.3 + 0.4), vars);
    else if (clear >= CLOUD_SHARE_LOW) push("cloudBright", Math.min(1, (clear - CLOUD_SHARE_LOW) / 0.35 + 0.4), vars);
  }

  // ── vis: the span, against the single current reading in the tile. Absent on the MET Norway
  //    fallback, where this family simply says nothing.
  const vis = week.map((h) => h.visibility).filter(isNum).filter((v) => v > 0);
  if (hasWeek && vis.length >= 48) {
    const hi = Math.max(...vis);
    const lo = Math.min(...vis);
    const vars = { city: s.name, far: n(Math.round(hi / 1000)), near: n(Math.round(lo / 1000)) };
    // {far} is quoted only as the OTHER end of a span whose low end is the point, and it is the same
    // number the page's own visibility tile prints — not a claim about how far one can actually see.
    if (lo <= VIS_MURKY_M) push("visMurky", Math.min(1, (VIS_MURKY_M - lo) / VIS_MURKY_M + 0.35), vars);
  }

  return out;
}

const fill = (tpl: string, vars: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot with the name that lands in it —
  // "au-dessus de {city}" has to come out "au-dessus d'Amsterdam". See fr-liaison.
  lang === "fr"
    ? frInterpolate(tpl, vars, false)
    : tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * The city paragraph: the `limit` most telling facts about THIS city right now, at most one per
 * family, or null when the language has no copy yet or the data supports nothing worth saying.
 */
export function citySiteParagraph(lang: PageLang, s: CitySite, limit = 2): string | null {
  if (COPY_UNDER_REVISION) return null;
  const dict = CITY_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = citySiteFacts(lang, s).filter((f) => dict[f.kind]);
  if (facts.length === 0) return null;

  const seed = stableHash(s.name);
  const ranked = facts
    .map((f, i) => ({ f, jitter: ((seed >>> (i % 8)) & 0xff) / 4096 }))
    .sort((x, y) => y.f.salience + y.jitter - (x.f.salience + x.jitter));

  const picked: Fact[] = [];
  const families = new Set<string>();
  for (const { f } of ranked) {
    if (picked.length >= limit) break;
    if (families.has(FAMILY[f.kind])) continue;
    families.add(FAMILY[f.kind]);
    picked.push(f);
  }

  return picked.map((f) => fill(dict[f.kind] as string, f.vars, lang)).join(" ");
}
