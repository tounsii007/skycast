// Derived per-site facts for /rain-nowcast/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /rain-nowcast sat at a median
// pairwise overlap of 0.779 after masking the city name and every digit, against a chrome-only
// floor of 0.342 — a gap of 0.437 over 60,000 canonical URLs, ~2 M pages with the language twins.
// 513 of its 634 text shingles occur on 95 % or more of its siblings. Fifth engine after compare,
// wind, farming, fire and heat-stress; same construction.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the current precipitation rate, the
// peak rate, the temperature, the humidity, minutes to rain starting and stopping (each printed
// twice), the millimetres of every 15-minute step, the probability of every hour, the intensity
// word, the phase word, and the two-hour framing. The evergreen paragraph one line below already
// owns latitude and the wind belt, so this engine stays off geography entirely and takes the
// THERMODYNAMIC and the TIME-STRUCTURE layers instead.
//
// TABOO, and why. `degraded` and `stepMinutes` are spent in nowcast.faqA3Fine, degradedNote,
// timelineNote and perStep — no sentence may mention whether the 15-minute series exists, even
// though the `cadence` family is guarded on it. And nowcast.faqA2 owns the 10–20 minute timing
// uncertainty, which is a property of the MODEL rather than of the place and stays invariant.
//
// THE DERIVATIONS, not the readings. Temperature and humidity are both tiles. What is not on the
// page is what follows from them: the dew-point spread, the cloud base it implies, and the
// wet-bulb temperature that actually decides rain from snow. Same move as hub-versus-surface wind
// on the wind pages — say the ratio, never the two readings.
//
// WORD ARRAYS. `baseBand`, `pBand` and `band` follow `compass` in wind-site-facts-locales: each
// language writes the form its own sentence needs, so no caller has to inflect anything. They
// carry the LEXICAL variation, which is the half of this that the duplication measure can see —
// a sentence whose only variable is a number becomes new shared scaffolding once digits are
// masked, and `column` fires on ~85 % of pages, so without `baseBand` it would BE the new
// boilerplate.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { precipUnit } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { NOWCAST_SITE_FACT_DATA } from "./nowcast-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface NowcastSite {
  name: string;
  current: { tempC: number | null; humidity: number | null };
  /** The fine series, mm per `stepMinutes`. */
  steps: Array<{ precipMm: number | null }>;
  stepMinutes: number;
  /** True when the fine series is an hourly-derived fallback rather than the real nowcast. */
  degraded: boolean;
  /** The near-term hourly outlook. `time` is local wall-clock, "YYYY-MM-DDTHH:MM". */
  hours: Array<{ time: string; probabilityPct: number | null; precipMm: number | null }>;
}

export type NowcastFactKind =
  // column — the state of the layer under the cloud
  | "dryColumn"
  | "saturatedColumn"
  // cadence — the structure of the wet minutes
  | "showerBursts"
  | "oneSpell"
  // yield — probability against amount
  | "lowOddsHighYield"
  | "highOddsLowYield"
  // arc — where in the half-day the risk sits
  | "risingRisk"
  | "clearingRisk"
  // phase — the rain/snow line, and the warm-rain process
  | "nearFreezing"
  | "warmRain";

const FAMILY: Record<NowcastFactKind, "column" | "cadence" | "yield" | "arc" | "phase"> = {
  dryColumn: "column",
  saturatedColumn: "column",
  showerBursts: "cadence",
  oneSpell: "cadence",
  lowOddsHighYield: "yield",
  highOddsLowYield: "yield",
  risingRisk: "arc",
  clearingRisk: "arc",
  nearFreezing: "phase",
  warmRain: "phase",
};

export type NowcastSiteFactDict = Partial<Record<NowcastFactKind, string>>;

interface Fact {
  kind: NowcastFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** Espy puts the cloud base near 1000 m at this spread. Below a kilometre even light precipitation
 *  reaches the ground; above it the sub-cloud layer is deep enough for drizzle to evaporate on the
 *  way down. A physical edge, not a quantile. */
const SPREAD_DRY_C = 8;
/** Base around 250 m — the ground is effectively inside the cloud. Stratus, hill fog, drizzle. */
const SPREAD_SATURATED_C = 2;

/** Mirrors WET_MM_PER_H in nowcast-server.ts. A second threshold here would contradict the status
 *  tile the reader is looking at. */
const WET_MM_PER_H = 0.1;
/** Four quarter-hours is an hour of steady rain; below that a single block is still a cell. */
const SPELL_MIN_STEPS = 4;

/** The point at which a model is saying "probably not". */
const LOW_ODDS_PCT = 35;
/** Over half a day this is a real soaking rather than measurement noise. */
const HIGH_YIELD_MM = 5;
const HIGH_ODDS_PCT = 55;
/** The classic "measurable but without consequence" line. */
const LOW_YIELD_MM = 1;

/** Below this the difference between the two halves of the window is smaller than the ensemble
 *  spread itself — a claim about noise. */
const ARC_MIN_DELTA_PP = 18;
/** A flat zero curve has no arc to describe. */
const ARC_MIN_PEAK_PCT = 20;

/** The operational changeover band. At about +1 °C wet-bulb it is a coin flip, and the evaporative
 *  cooling of the first minutes of a shower can drag the surface across the line — which is the
 *  unsaid, genuinely nowcast-relevant point. */
const WET_BULB_MIX_LO = -1.5;
const WET_BULB_MIX_HI = 3.5;
/** Above this, drops grow by collision and coalescence rather than through the ice phase, which is
 *  why tropical showers arrive so much harder. */
const WET_BULB_WARM_RAIN = 21;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** Dew point from temperature and relative humidity, Magnus form. */
export function dewPointC(tempC: number, rhPct: number): number {
  const gamma = Math.log(rhPct / 100) + (17.625 * tempC) / (243.04 + tempC);
  return (243.04 * gamma) / (17.625 - gamma);
}

/** Cloud base above ground, metres, by Espy's rule — 125 m per kelvin of spread, rounded to 10 m
 *  because the rule is not worth more precision than that. */
export function cloudBaseM(spreadC: number): number {
  return Math.round((125 * spreadC) / 10) * 10;
}

/**
 * Wet-bulb temperature from temperature and relative humidity, Stull's approximation.
 *
 * Valid for RH 5–99 % and T −20…50 °C; outside that the caller must not print it. This is the
 * meteorologically correct rain/snow discriminator, and it is nowhere on the page — the dry-bulb
 * temperature in the tile is not the same thing.
 */
export function wetBulbC(tempC: number, rhPct: number): number {
  return (
    tempC * Math.atan(0.151977 * Math.sqrt(rhPct + 8.313659)) +
    Math.atan(tempC + rhPct) -
    Math.atan(rhPct - 1.676331) +
    0.00391838 * Math.pow(rhPct, 1.5) * Math.atan(0.023101 * rhPct) -
    4.686035
  );
}

/** Maximal runs of consecutive wet steps, and the longest dry gap BETWEEN two of them. */
export function wetRuns(steps: NowcastSite["steps"], stepMinutes: number): { runs: number; wetSteps: number; gapSteps: number } {
  const wet = steps.map((s) => isNum(s.precipMm) && (s.precipMm / stepMinutes) * 60 >= WET_MM_PER_H);
  let runs = 0;
  let wetSteps = 0;
  let gapSteps = 0;
  let currentGap = 0;
  let seenWet = false;
  for (let i = 0; i < wet.length; i++) {
    if (wet[i]) {
      wetSteps++;
      if (i === 0 || !wet[i - 1]) runs++;
      // Only gaps BETWEEN wet blocks count — a dry tail is not an interruption.
      if (seenWet && currentGap > gapSteps) gapSteps = currentGap;
      currentGap = 0;
      seenWet = true;
    } else if (seenWet) {
      currentGap++;
    }
  }
  return { runs, wetSteps, gapSteps };
}

/** Local hour of a naive wall-clock stamp. Read out of the STRING, never through `new Date()` —
 *  the series carries no zone and a Date would apply the server's. The view itself has this trap
 *  in `hourClock`. */
const localHour = (time: string): number => Number(time.slice(11, 13));

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function nowcastSiteFacts(lang: PageLang, s: NowcastSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const d = NOWCAST_SITE_FACT_DATA[lang];
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const mm = (v: number) => `${n(v, 1)}\u00a0${precipUnit("metric", lang)}`;
  const out: Fact[] = [];
  const push = (kind: NowcastFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  const { tempC, humidity } = s.current;
  const usable = isNum(tempC) && isNum(humidity) && humidity >= 1 && humidity <= 99 && tempC >= -60 && tempC <= 60;
  const spread = usable ? tempC - dewPointC(tempC, humidity) : null;

  // ── column: what the layer under the cloud is doing
  if (spread != null && d?.baseBand) {
    const base = cloudBaseM(spread);
    const bandIdx = base < 400 ? 0 : base < 900 ? 1 : base < 1600 ? 2 : 3;
    const vars = {
      city: s.name,
      spread: `${n(spread, 1)}\u00a0K`,
      base: `${n(base)}\u00a0m`,
      baseBand: d.baseBand[bandIdx] ?? "",
    };
    if (spread >= SPREAD_DRY_C) push("dryColumn", Math.min(1, 0.4 + (spread - SPREAD_DRY_C) / 14), vars);
    else if (spread <= SPREAD_SATURATED_C) {
      push("saturatedColumn", Math.min(1, 0.4 + ((SPREAD_SATURATED_C - spread) / SPREAD_SATURATED_C) * 0.5), vars);
    }
  }

  // ── cadence: cells or a band. Guarded on the real fine series, but never says so — that is
  //    faqA3Fine's sentence, not this one.
  if (!s.degraded && s.steps.length >= 8) {
    const { runs, wetSteps, gapSteps } = wetRuns(s.steps, s.stepMinutes);
    const vars = {
      city: s.name,
      runs: n(runs),
      wetMinutes: n(wetSteps * s.stepMinutes),
      gapMinutes: n(gapSteps * s.stepMinutes),
    };
    if (runs >= 2) push("showerBursts", Math.min(1, 0.45 + (runs - 2) * 0.2 + (gapSteps * s.stepMinutes) / 240), vars);
    else if (runs === 1 && wetSteps >= SPELL_MIN_STEPS) {
      push("oneSpell", Math.min(1, 0.35 + (wetSteps / s.steps.length) * 0.55), vars);
    }
  }

  // ── yield: the quotient of two half-visible quantities
  const paired = s.hours.filter((h) => isNum(h.probabilityPct) && isNum(h.precipMm));
  if (paired.length >= 5 && d?.pBand) {
    const pMean = paired.reduce((a, h) => a + (h.probabilityPct as number), 0) / paired.length;
    const mmSum = paired.reduce((a, h) => a + (h.precipMm as number), 0);
    const conditional = mmSum / Math.max(0.1, pMean / 100);
    const pIdx = pMean < 20 ? 0 : pMean < 45 ? 1 : pMean < 70 ? 2 : 3;
    const vars = { city: s.name, conditional: mm(conditional), pBand: d.pBand[pIdx] ?? "" };
    if (pMean <= LOW_ODDS_PCT && conditional >= HIGH_YIELD_MM) {
      push("lowOddsHighYield", Math.min(1, 0.4 + (conditional - HIGH_YIELD_MM) / 15), vars);
    } else if (pMean >= HIGH_ODDS_PCT && mmSum <= LOW_YIELD_MM) {
      push("highOddsLowYield", Math.min(1, 0.4 + ((pMean - HIGH_ODDS_PCT) / 45) * 0.5), vars);
    }
  }

  // ── arc: where the risk sits in the window. Two directions × six day parts = twelve lexical
  //    forms per language, and the class is place-stable even when the number is not.
  const probs = s.hours.filter((h) => isNum(h.probabilityPct));
  if (probs.length >= 6 && d?.band) {
    const values = probs.map((h) => h.probabilityPct as number);
    const peak = Math.max(...values);
    if (peak >= ARC_MIN_PEAK_PCT) {
      const half = Math.floor(values.length / 2);
      const first = values.slice(0, half).reduce((a, b) => a + b, 0) / half;
      const second = values.slice(half).reduce((a, b) => a + b, 0) / (values.length - half);
      const delta = second - first;
      if (Math.abs(delta) >= ARC_MIN_DELTA_PP) {
        const peakIdx = values.indexOf(peak);
        const hour = localHour(probs[peakIdx].time);
        const bandIdx = hour < 6 ? 0 : hour < 11 ? 1 : hour < 14 ? 2 : hour < 18 ? 3 : hour < 22 ? 4 : 5;
        const vars = {
          city: s.name,
          band: d.band[bandIdx] ?? "",
          leadHours: n(peakIdx),
          delta: n(Math.round(Math.abs(delta))),
        };
        push(delta > 0 ? "risingRisk" : "clearingRisk", Math.min(1, 0.4 + (Math.abs(delta) - ARC_MIN_DELTA_PP) / 45), vars);
      }
    }
  }

  // ── phase: the rain/snow line. Both this and `column` read T and RH, so the mixing band is
  //    withheld when `column` has already spoken about a saturated layer — otherwise two sentences
  //    from one source sit in the same paragraph.
  if (usable && humidity >= 5 && tempC >= -20 && tempC <= 50) {
    const tw = wetBulbC(tempC, humidity);
    const vars = { city: s.name, tw: `${n(tw, 1)}\u00a0°C` };
    if (tw >= WET_BULB_MIX_LO && tw <= WET_BULB_MIX_HI && spread != null && spread > SPREAD_SATURATED_C) {
      push("nearFreezing", Math.min(1, 0.45 + ((WET_BULB_MIX_HI - Math.abs(tw - 1)) / 5) * 0.4), vars);
    } else if (tw >= WET_BULB_WARM_RAIN) {
      push("warmRain", Math.min(1, 0.4 + (tw - WET_BULB_WARM_RAIN) / 8), vars);
    }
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
 * The site paragraph: the `limit` most telling facts about THIS site, at most one per family, or
 * null when the language has no copy yet or the data supports nothing worth saying.
 */
export function nowcastSiteParagraph(lang: PageLang, s: NowcastSite, limit = 3): string | null {
  const dict = NOWCAST_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = nowcastSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
