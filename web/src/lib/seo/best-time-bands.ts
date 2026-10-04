// Everything the /best-time-to-visit views need to turn twelve months of numbers into a
// JUDGEMENT: the per-month travel-comfort score and its factors, the four bands, the limiting
// factor behind a weak month, the best WINDOW (a contiguous run, not a scattered list) and how
// pronounced a place's season even is.
//
// WHY ITS OWN MODULE. The rating used to live inline in BestTimeView, which meant (a) it could
// not be unit-tested, (b) the region hubs could not say WHEN to go — they listed destinations and
// left the whole question to the detail page — and (c) nothing stopped the copy and the tiles
// from quoting two different temperatures for the same month. It imports NOTHING but lib/colors,
// so a client component can use it too.
//
// THE ESTIMATE THAT WAS A FICTION. The old score ran on `mean + 7` as the daily high even on the
// pages that already had `monthlyMaxNormal` in hand and printed it one card below. For Bali in
// June that put the "high" at 32 °C where the normals say 29, which cost an ideal month 18 points
// of its warmth score. The real high is used whenever the brief carries one; the +7 K estimate
// survives only as the fallback for briefs cached before the high/low fields existed, and is
// named as such so nobody mistakes it for a measurement.

import { ACCENTS } from "@/lib/colors";

export type Band = "ideal" | "good" | "fair" | "avoid";

/** Band cuts, best first. A score sits in the first band whose `at` it reaches. */
export const BAND_CUTS: ReadonlyArray<{ key: Band; at: number }> = [
  { key: "ideal", at: 75 },
  { key: "good", at: 55 },
  { key: "fair", at: 38 },
  { key: "avoid", at: 0 },
];

export function bandOf(score: number): Band {
  return (BAND_CUTS.find((b) => score >= b.at) ?? BAND_CUTS[3]).key;
}

/** Band → accent. `avoid` is a TOKEN, not the old `#7c89a6` literal: that hex was picked in the
 *  dark theme and measured 3.46:1 as 10 px bold text on the light glass (04.10.2026), i.e. below
 *  the 4.5 that small text needs. `--color-m-neutral` flips with the theme. */
export const BAND_COLOR: Record<Band, string> = {
  ideal: ACCENTS.good,
  good: ACCENTS.teal,
  fair: ACCENTS.mod,
  avoid: "var(--color-m-neutral)",
};

/** The seven month TAGS, in the order evalMonth() tests them. English keys — they index the
 *  already translated `tag.*` strings; never shown raw. */
export type Tag = "Ideal" | "Pleasant" | "Mild" | "Hot" | "Cold" | "Rainy" | "Cool" | "—";

export const TAG_COLOR: Record<Tag, string> = {
  Ideal: ACCENTS.good,
  Pleasant: ACCENTS.teal,
  Mild: ACCENTS.mod,
  Hot: ACCENTS.hot,
  Cold: ACCENTS.cold,
  Rainy: ACCENTS.info,
  Cool: "var(--color-m-neutral)",
  "—": "var(--color-m-neutral)",
};

/**
 * The factors a month is judged on. Each one is a figure this page ALREADY SHOWS somewhere — the
 * point of naming them is that a weak month can say which figure held it back instead of only
 * wearing a colour.
 *
 * `warmth` and `dry` are always present (temperature and rainfall come from the climate brief).
 * The other four are optional: `rainDays` needs the brief's wet-day counts, and `sun`/`humidity`/
 * `wind` the separate travel-normals pull, which is allowed to fail. Weights are RENORMALISED
 * over the factors actually present, so a city without travel normals is scored on the same
 * 0–100 scale as one with them — otherwise simply adding factors would have pushed every
 * normals-less destination down a band.
 */
export type FactorKey = "warmth" | "dry" | "rainDays" | "sun" | "humidity" | "wind";

export const FACTOR_WEIGHT: Record<FactorKey, number> = {
  warmth: 0.46,
  dry: 0.26,
  rainDays: 0.13,
  sun: 0.07,
  humidity: 0.05,
  wind: 0.03,
};

export interface Factor {
  key: FactorKey;
  /** 0–100, how favourable this figure is for a visit. */
  value: number;
  /** Share of the final score this factor carried, after renormalisation (0–1). */
  weight: number;
}

export interface MonthInput {
  /** 24-h mean, °C — the one figure every brief has. */
  mean: number | null;
  /** Daily maximum normal, °C. Preferred over `mean + 7`; see the module header. */
  high?: number | null;
  low?: number | null;
  /** Monthly precipitation total, mm. */
  rain: number | null;
  /** Days with measurable rain in the month. */
  wetDays?: number | null;
  daysInMonth?: number;
  /** Mean daily maximum wind, km/h. */
  wind?: number | null;
  /** Mean sunshine, hours per day. */
  sun?: number | null;
  /** Mean relative humidity, %. */
  humidity?: number | null;
}

export interface MonthEval {
  m: number;
  temp: number | null;
  /** The daytime high the score was computed from — the normal where there is one, else the
   *  estimate. `highIsEstimate` says which, so the copy never quotes an estimate as a reading. */
  dayHigh: number | null;
  highIsEstimate: boolean;
  rain: number | null;
  score: number;
  band: Band;
  tag: Tag;
  factors: Factor[];
  /** The weakest factor that is actually holding this month back, or null when nothing is.
   *  Only factors that CAN ruin a month qualify — see LIMITING_MIN / the comment below. */
  limiting: FactorKey | null;
  /** For `warmth`, which side of the pleasant band the month falls on. */
  limitingSide: "hot" | "cold" | null;
}

/** The pleasant daytime band, °C. Outside it the warmth factor falls off per degree. */
export const PLEASANT_LOW = 21;
export const PLEASANT_HIGH = 28;
/** Points lost per degree outside the pleasant band. 6 is the long-standing house figure. */
const PER_DEGREE = 6;
/** K added to the 24-h mean when no daily maximum normal exists. An ESTIMATE, never printed. */
export const HIGH_ESTIMATE_K = 7;

const nn = (x: number | null | undefined): x is number => x != null && Number.isFinite(x);
const clamp100 = (v: number) => Math.max(0, Math.min(100, v));

/** A factor is named as the reason only once it is genuinely dragging: above this it is just
 *  "not perfect", and naming it would put a caveat on an excellent month. */
export const LIMITING_MIN = 70;

/** The score a month with no usable warmth at all can still reach. Inside `avoid` by design —
 *  nothing redeems −30 °C for a holiday. See the ceilings in evalMonth(). */
export const WARMTH_CAP_FLOOR = 30;
/** The score a month at the wettest end can still reach. Higher than the warmth floor on purpose:
 *  a trip in the monsoon can be worthwhile, so this lands in `fair`, not in `avoid`. */
export const DRY_CAP_FLOOR = 45;

/**
 * Warmth: full marks inside the pleasant band, falling off per degree outside it. Keyed on the
 * DAYTIME HIGH, because that is the temperature a visitor is out in.
 */
export function warmthScore(dayHigh: number): number {
  if (dayHigh >= PLEASANT_LOW && dayHigh <= PLEASANT_HIGH) return 100;
  const off = dayHigh < PLEASANT_LOW ? PLEASANT_LOW - dayHigh : dayHigh - PLEASANT_HIGH;
  return clamp100(100 - off * PER_DEGREE);
}

/**
 * Millimetres at which the dryness factor falls to 1/e of its best. The curve is exponential, and
 * that is the whole point — see dryScore().
 */
export const DRY_SCALE_MM = 140;

/**
 * Dryness from the monthly total, as an exponential decay rather than a straight line.
 *
 * THE DEFECT THIS REPLACES. The old rule was `100 − mm × 0.55`, clamped at zero — so dryness hit
 * zero at 182 mm and stayed there. In a wet-tropical climate EVERY month is past that line, which
 * means rainfall contributed exactly nothing to the ranking and the whole year was decided on
 * temperature alone. Measured on /best-time-to-visit/bali (04.10.2026, ERA5 at the island
 * centroid): 370, 394, 357, 207, 174, 152, 181, 159 mm — twelve months, twelve zeros. And since
 * Bali's warmest months are the WET ones (27 °C in January against 24 °C in July), a ranking left
 * to temperature recommends the monsoon. The old page escaped that only by accident: it estimated
 * the daily high as `mean + 7`, which pushed January past the "too hot" line.
 *
 * An exponential keeps resolving where the straight line had flattened — 150 mm scores 34, 180
 * scores 27, 300 scores 12, 400 scores 6 — while staying within a few points of the old curve in
 * the temperate range the line was tuned for (50 mm: 70 against 72.5; 20 mm: 87 against 89). So
 * no temperate destination's window moves, and the wet tropics get a rainfall signal at all.
 */
export function dryScore(rainMm: number): number {
  if (!Number.isFinite(rainMm) || rainMm <= 0) return 100;
  return clamp100(100 * Math.exp(-rainMm / DRY_SCALE_MM));
}

/** Dryness from the COUNT of rainy days — a different question from the total, and the one a
 *  traveller actually feels: 60 mm in two storms beats 60 mm spread over twenty afternoons. */
export function rainDayScore(wetDays: number, daysInMonth: number): number {
  const share = Math.max(0, Math.min(1, wetDays / Math.max(1, daysInMonth)));
  return clamp100(100 - share * 115);
}

/** Sunshine hours per day. 9 h and up is full marks; 0 h is 0. */
export function sunScore(hours: number): number {
  return clamp100((hours / 9) * 100);
}

/**
 * Humidity, but only where it is a travel problem. 85 % at 5 °C is a damp winter day; 85 % at
 * 32 °C is the reason people say a place is unbearable. The penalty therefore scales with how
 * warm the month is and does not exist at all below 22 °C.
 */
export function humidityScore(rh: number, dayHigh: number): number {
  if (dayHigh < 22) return 100;
  const mugginess = Math.max(0, rh - 60) / 40; // 0 at 60 %, 1 at 100 %
  const heat = Math.min(1, (dayHigh - 22) / 10); // 0 at 22 °C, 1 from 32 °C
  return clamp100(100 - mugginess * heat * 100);
}

/** Mean daily maximum wind, km/h. Calm up to 20; 20→45 falls away linearly. */
export function windScore(kmh: number): number {
  if (kmh <= 20) return 100;
  return clamp100(100 - ((kmh - 20) / 25) * 100);
}

/**
 * Score one month. `maxRain` is the same place's wettest month, used only for the "Rainy" TAG —
 * the SCORE is on an absolute mm scale, because 300 mm is a lot of rain whether or not a
 * neighbouring month has 400.
 */
export function evalMonth(m: number, input: MonthInput, maxRain: number): MonthEval {
  const temp = nn(input.mean) ? input.mean : null;
  const rain = nn(input.rain) ? input.rain : null;
  if (temp == null) {
    return { m, temp: null, dayHigh: null, highIsEstimate: false, rain, score: 0, band: "avoid", tag: "—", factors: [], limiting: null, limitingSide: null };
  }
  const highIsEstimate = !nn(input.high);
  const dayHigh = nn(input.high) ? input.high : temp + HIGH_ESTIMATE_K;

  const raw: Array<{ key: FactorKey; value: number }> = [
    { key: "warmth", value: warmthScore(dayHigh) },
    // No reading means no opinion, not a dry month: 80 is the long-standing neutral stand-in.
    { key: "dry", value: rain == null ? 80 : dryScore(rain) },
  ];
  const days = input.daysInMonth && input.daysInMonth > 0 ? input.daysInMonth : 30;
  if (nn(input.wetDays)) raw.push({ key: "rainDays", value: rainDayScore(input.wetDays, days) });
  if (nn(input.sun)) raw.push({ key: "sun", value: sunScore(input.sun) });
  if (nn(input.humidity)) raw.push({ key: "humidity", value: humidityScore(input.humidity, dayHigh) });
  if (nn(input.wind)) raw.push({ key: "wind", value: windScore(input.wind) });

  const total = raw.reduce((s, f) => s + FACTOR_WEIGHT[f.key], 0);
  const factors: Factor[] = raw.map((f) => ({ key: f.key, value: Math.round(f.value), weight: FACTOR_WEIGHT[f.key] / total }));
  // The weighted sum, then TWO CEILINGS.
  //
  // Temperature and rain are not two considerations among several — each is close to a necessary
  // condition, and a weighted sum cannot express that. A sum lets a strong factor buy out a
  // ruinous one, and both directions were measured on the fixture page (04.10.2026):
  //
  //   • An Antarctic station, daily highs between −19 and 0 °C and a warmth factor of exactly 0,
  //     scored 37–39 for all twelve months — the `fair` band — purely because 15 mm of monthly
  //     precipitation is dry. Yakutsk in May (5 °C) came out at 50, level with Reykjavik in June.
  //   • A month with a perfect 27 °C high and 300 mm of rain scored 64, i.e. "Pleasant". Ten
  //     millimetres of rain a day ruins a holiday whatever the thermometer says.
  //
  // So each of the two carries a ceiling: at factor 0 the score cannot pass that factor's FLOOR,
  // and the ceiling rises linearly to 100 as the factor does. The floors differ because the two
  // are not equally disqualifying — you can have a worthwhile trip in the monsoon, but not at
  // −30 °C — which is why this is a pair of named constants and not a single rule.
  const valueOf = (k: FactorKey) => factors.find((f) => f.key === k)?.value ?? 0;
  const ceilingFrom = (floor: number, value: number) => floor + (value * (100 - floor)) / 100;
  const ceiling = Math.min(
    ceilingFrom(WARMTH_CAP_FLOOR, valueOf("warmth")),
    ceilingFrom(DRY_CAP_FLOOR, valueOf("dry")),
  );
  const score = Math.round(Math.min(factors.reduce((s, f) => s + f.value * f.weight, 0), ceiling));
  const band = bandOf(score);

  const wet = rain != null && rain >= Math.max(95, maxRain * 0.8);
  const tag: Tag =
    dayHigh >= 33 ? "Hot"
      : temp < 7 ? "Cold"
        : wet ? "Rainy"
          : band === "ideal" ? "Ideal"
            : band === "good" ? "Pleasant"
              : band === "fair" ? "Mild"
                : "Cool";

  // The limiting factor: the lowest one that is both below LIMITING_MIN and carries enough weight
  // to matter. A 3 %-weight wind factor at 40 cannot move the score by more than two points, so
  // naming it would be an explanation of nothing — the threshold is "could this factor alone have
  // cost a band", i.e. weight × shortfall ≥ 8 points.
  const candidates = factors
    .filter((f) => f.value < LIMITING_MIN && f.weight * (100 - f.value) >= 8)
    .sort((a, b) => a.weight * (100 - a.value) - b.weight * (100 - b.value));
  let limiting: FactorKey | null = candidates.length ? candidates[candidates.length - 1].key : null;
  const side = limiting === "warmth" ? (dayHigh < PLEASANT_LOW ? "cold" : "hot") : null;

  // TWO SUPPRESSIONS, both measured on the fixture page (04.10.2026).
  //
  // 1. An `ideal` month names nothing. Bali in September is ideal and still had the dryness
  //    factor named beside it, so the row read "Ideal — Rainy": a caveat on the best answer the
  //    page has. The same trap as a mountain tile reading "Climbing 84 — whiteout".
  // 2. A limit never RESTATES the tag. The tag is already derived from the extremes — a month
  //    above 33 °C is tagged "Hot", below 7 °C "Cold", at the year's wettest "Rainy" — so an
  //    Antarctic row read "Cold Cold" twelve times and a Balinese December "Rainy Rainy". The
  //    word is only worth printing when it says something the tag does not.
  if (band === "ideal") limiting = null;
  if (limiting === "warmth" && ((tag === "Hot" && side === "hot") || (tag === "Cold" && side === "cold"))) limiting = null;
  if (limiting === "dry" && tag === "Rainy") limiting = null;
  const limitingSide = limiting === "warmth" ? side : null;

  return { m, temp, dayHigh, highIsEstimate, rain, score, band, tag, factors, limiting, limitingSide };
}

/** Score all twelve months at once. `inputs` must be twelve entries, January first. */
export function evalYear(inputs: MonthInput[]): MonthEval[] {
  const rains = inputs.map((i) => i.rain).filter(nn);
  const maxRain = rains.length ? Math.max(...rains) : 0;
  return inputs.map((input, m) => evalMonth(m, input, maxRain));
}

// ── The best window ──────────────────────────────────────────────────────────────────────────
//
// The old answer was "every month in the ideal band", printed as a LIST. For Bali that produced
// "June, August, and September" — July sat one point under the cut, so the page offered a travel
// window with a hole in the middle of it and called it "Best window to go". A window is a RUN,
// and the year is a circle: a Dubai window that runs November to March must not be read as two
// stubs at opposite ends of the list.

export interface Window {
  /** Month indices in calendar order along the run, so a wrapping window reads 10, 11, 0, 1, 2. */
  months: number[];
  /** True when the run crosses the turn of the year. */
  wraps: boolean;
  /** Mean score of the run. */
  score: number;
}

/** Longest circular run of months passing `keep`, breaking ties on total score. */
function bestRun(evals: MonthEval[], keep: (e: MonthEval) => boolean): Window | null {
  const ok = evals.map(keep);
  if (!ok.some(Boolean)) return null;
  // All twelve qualify → the window is the whole year, and there is nothing to single out.
  if (ok.every(Boolean)) {
    return { months: evals.map((e) => e.m), wraps: false, score: Math.round(evals.reduce((s, e) => s + e.score, 0) / 12) };
  }
  let best: Window | null = null;
  for (let start = 0; start < 12; start++) {
    if (!ok[start] || ok[(start + 11) % 12]) continue; // only genuine run starts
    const months: number[] = [];
    for (let k = 0; k < 12; k++) {
      const m = (start + k) % 12;
      if (!ok[m]) break;
      months.push(m);
    }
    const score = Math.round(months.reduce((s, m) => s + evals[m].score, 0) / months.length);
    const cand: Window = { months, wraps: months.some((m, i) => i > 0 && m < months[i - 1]), score };
    if (!best || cand.months.length > best.months.length || (cand.months.length === best.months.length && cand.score > best.score)) best = cand;
  }
  return best;
}

/**
 * The window to recommend, and WHAT KIND OF ANSWER it is.
 *
 * `kind` drives the presentation, which is the whole reason it is returned rather than inferred
 * at the render site:
 *   • "window"   — a genuine run of ideal months, shorter than the year. The card names a range.
 *   • "shoulder" — no month reaches ideal, but a run of good (or failing that, fair) months is
 *                  distinguishable. Reykjavik has a real summer; it just never scores 75. Named
 *                  as the best of a soft year instead of sold as ideal.
 *   • "year"     — the twelve months sit within FLAT_SPREAD of each other AND reach at least
 *                  `good`. The honest answer is "any time"; listing twelve months as a
 *                  recommendation says nothing. Note this is decided on the SPREAD, not on
 *                  "every month is good": Bali's months are all good or ideal, and its dry
 *                  season is still 34 points better than its wet one, so Bali gets a window.
 *   • "flat"     — the spread is flat and the year never gets above `fair`. Singapore. No month
 *                  stands out and none is great, so the page must not invent a best one.
 *   • "none"     — not one month clears `avoid`. The old code still took the top three by score
 *                  and printed "The best time to visit X is January, February, March, when
 *                  average temperatures sit around −38 °C with comfortable, drier conditions."
 *                  That sentence cannot be true, and this is the branch that stops it.
 */
export type WindowKind = "window" | "shoulder" | "year" | "flat" | "none";

export interface BestWindow extends Window {
  kind: WindowKind;
}

/** True when `kind` is one the page may present as a recommendation at all. */
export function hasRecommendation(kind: WindowKind): boolean {
  return kind === "window" || kind === "shoulder";
}

export function bestWindow(evals: MonthEval[]): BestWindow {
  const rated = evals.filter((e) => e.temp != null);
  if (!rated.length) return { months: [], wraps: false, score: 0, kind: "none" };
  const allMonths = evals.map((e) => e.m);
  const yearScore = Math.round(rated.reduce((s, e) => s + e.score, 0) / rated.length);

  // A flat year has no best time — whichever months happen to top it do so by noise.
  if (rated.length === 12 && seasonSpread(evals) < FLAT_SPREAD) {
    const best = bandOf(Math.max(...rated.map((e) => e.score)));
    const flatKind: WindowKind = best === "ideal" || best === "good" ? "year" : best === "fair" ? "flat" : "none";
    return { months: flatKind === "none" ? [] : allMonths, wraps: false, score: yearScore, kind: flatKind };
  }

  const ideal = bestRun(evals, (e) => e.band === "ideal");
  if (ideal && ideal.months.length < 12) return { ...ideal, kind: "window" };
  if (ideal) return { months: allMonths, wraps: false, score: yearScore, kind: "year" };

  const good = bestRun(evals, (e) => e.band === "good");
  if (good) return { ...good, kind: "shoulder" };
  const fair = bestRun(evals, (e) => e.band === "fair");
  if (fair) return { ...fair, kind: "shoulder" };
  return { months: [], wraps: false, score: yearScore, kind: "none" };
}

/**
 * How pronounced the year is — the spread between the best and worst month, 0–100.
 *
 * Used to choose the SHAPE of the page, not to score anything: a place whose months sit within a
 * few points of one another ("flat") cannot honestly be given a best-window card, and a place
 * with a 60-point spread deserves to have the gap stated rather than buried in twelve tiles.
 */
export function seasonSpread(evals: MonthEval[]): number {
  const s = evals.filter((e) => e.temp != null).map((e) => e.score);
  if (s.length < 2) return 0;
  return Math.max(...s) - Math.min(...s);
}

/** Below this spread the twelve months are, for travel purposes, the same month. */
export const FLAT_SPREAD = 12;
