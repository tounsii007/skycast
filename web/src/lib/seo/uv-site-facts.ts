// Derived per-site facts for /uv-index/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /uv-index sat at a median pairwise
// overlap of 0.707 after masking the city name and every digit, against a chrome-only floor of
// 0.310 — a gap of 0.397 over 60,000 canonical URLs, ~2 M pages with the language twins. This is
// also the family whose FAQ answers the code once logged as the worst single case in the app:
// 0.995 similarity between siblings once the place name was masked. Eighth engine after compare,
// wind, farming, fire, heat-stress, nowcast, mountain and solar.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the current index (as a 5xl number
// and in the summary), the WHO band name (chip, summary, faqA1, plus all five as a scale legend),
// today's peak and the clock time it falls at (five separate places between them), the clear-sky
// UV now, today's clear-sky peak, the protection window as a time span, the weakest and strongest
// forecast day with their values and weekday names, all seven daily maxima over their bars, and —
// from the evergreen paragraph one line above — latitude, noon solar elevation and the longest
// day of the year.
//
// WHAT IS LEFT, and the biggest of it is embarrassing: `days[].sunrise` and `days[].sunset` do not
// appear ANYWHERE in the component. Fourteen timestamps, to the minute, in local time including
// summer time — and nothing reads them. `days[].uvClearMax` reaches the DOM only through a client
// tooltip, so the week's clear-sky comparison is unspent even though today's is not. And the
// hourly curve is drawn as a polyline while only its maximum is ever written out.
//
// THE ASYMMETRIC THRESHOLD, which is the sharpest thing in this file. `clock` reports how far the
// true solar noon sits from 12:00. Summer time shifts an entire continent by +60 minutes at once,
// so a symmetric ±30 min threshold would hand the same sentence to ~20,000 European pages every
// July with only the digits moving — the exact failure this campaign exists to undo. Late
// therefore starts at +70 min, which catches only the real western edges of wide zones (Vigo
// ~155, Kashgar ~176, Dublin ~85) while Berlin at 66 and Warsaw at 36 stay silent. Early has no
// such tailwind and starts at −25.
//
// A FAMILY THAT GOES QUIET EVERYWHERE AT ONCE. `daylight` reports how fast the daylight window is
// moving, and within about three weeks of either solstice that drift is under the threshold for
// the WHOLE pool simultaneously. It is deliberately one of five rather than one of two.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { UV_SITE_FACT_DATA } from "./uv-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface UvSite {
  name: string;
  /** Seven days, each with the sunrise/sunset the component never reads. */
  days: Array<{ uvMax: number | null; uvClearMax: number | null; sunrise: string | null; sunset: string | null }>;
  /** Today's hourly curve. `time` is local wall-clock, "YYYY-MM-DDTHH:MM". */
  todayHours: Array<{ time: string; uv: number | null }>;
  peakUv: number | null;
  /** First local hour with UV ≥ 3 today, "HH:mm", or null when the index never gets there. */
  protectStart: string | null;
}

export type UvFactKind =
  // clock — where true solar noon sits against the clock
  | "noonLate"
  | "noonEarly"
  // burden — the area under today's curve, against the peak the page already prints
  | "doseBroad"
  | "doseNarrow"
  // cloud — the week's cloud tax, which today's comparison has not spent
  | "cloudTaxHigh"
  | "cloudTaxLow"
  // daylight — how fast the window is moving, and at which end
  | "daysLengthening"
  | "daysShortening"
  // grace — the run-up from sunrise to UV 3
  | "graceLong"
  | "graceShort";

const FAMILY: Record<UvFactKind, "clock" | "burden" | "cloud" | "daylight" | "grace"> = {
  noonLate: "clock",
  noonEarly: "clock",
  doseBroad: "burden",
  doseNarrow: "burden",
  cloudTaxHigh: "cloud",
  cloudTaxLow: "cloud",
  daysLengthening: "daylight",
  daysShortening: "daylight",
  graceLong: "grace",
  graceShort: "grace",
};

export type UvSiteFactDict = Partial<Record<UvFactKind, string>>;

interface Fact {
  kind: UvFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** See the header: summer time moves a whole continent at once, so late has to clear a bar that
 *  a +60 minute shift alone cannot reach. */
const NOON_LATE_MIN = 70;
/** Early has no such tailwind and is genuinely rare, so it may sit closer in. */
const NOON_EARLY_MIN = -25;

/**
 * Fraction of peak × daylength that the day's UV integral actually reaches.
 *
 * HONEST ABOUT THESE TWO NUMBERS: on a clear day UV follows roughly (cos z)^2.5, which puts the
 * integral at 0.35–0.50 of peak × daylength — a plain sine approximation would say 0.64 and be
 * too high. 0.46 and 0.32 are derived from that shape, NOT from measured quantiles over the pool.
 * They are the right kind of number and may be the wrong value; a sweep over a few thousand places
 * across four seasons would replace them with real quartiles, and until someone runs it these
 * stay flagged as estimates rather than dressed up as measurements.
 */
const DOSE_BROAD = 0.46;
const DOSE_NARROW = 0.32;

/** `uvMax` is rounded to one decimal, so at UV 8 a single day already carries ±1.2 %. Under 7 %
 *  the sentence would be about model rounding rather than about weather. */
const CLOUD_TAX_LOW = 0.07;
/** A lost quarter is where "a quarter of what was possible never arrives" becomes something a
 *  reader acts on — clouds cut UV far less than they cut brightness, which is the everyday error
 *  this sentence exists to correct. */
const CLOUD_TAX_HIGH = 0.22;

/** The timestamps are minute-precise; over six day-steps 1.8 min/day is ~11 minutes in total,
 *  safely above rounding. Below it, "the window is moving" is not a statement — which is also
 *  what switches this family off within 8° of the equator and around either solstice. */
const DRIFT_MIN_PER_DAY = 1.8;

/** A whole usable morning — something a reader turns into a plan. */
const GRACE_LONG_H = 3;
/** Just above the hourly grid's own resolution, so "practically with sunrise" cannot be confused
 *  with a quantisation artefact. */
const GRACE_SHORT_H = 1.25;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** Minutes past local midnight from an "HH:mm" or "…THH:mm" stamp. Read out of the STRING: the
 *  series carries no zone, and a Date would apply the server's. */
export function minutesOfDay(stamp: string | null): number | null {
  if (!stamp) return null;
  const m = /(\d{2}):(\d{2})/.exec(stamp.length > 5 ? stamp.slice(10) : stamp);
  if (!m) return null;
  const v = Number(m[1]) * 60 + Number(m[2]);
  return Number.isFinite(v) ? v : null;
}

/** True solar noon minus 12:00, in minutes — equation of time and summer time included, free of
 *  charge, out of two fields the page never opens. */
export function solarNoonOffsetMin(sunrise: string | null, sunset: string | null): number | null {
  const sr = minutesOfDay(sunrise);
  const ss = minutesOfDay(sunset);
  if (sr == null || ss == null) return null;
  const day = ss - sr;
  // Polar day and polar night have no meaningful noon offset.
  if (day <= 30 || day >= 1410) return null;
  return (sr + ss) / 2 - 720;
}

/** How fast the daylight window is moving, and which end is doing the moving. */
export function daylightDrift(days: UvSite["days"]): { driftMinPerDay: number; weekTotalMin: number; morningShare: number } | null {
  const rows = days
    .map((d) => ({ sr: minutesOfDay(d.sunrise), ss: minutesOfDay(d.sunset) }))
    .map((r, i) => ({ ...r, i }))
    .filter((r): r is { sr: number; ss: number; i: number } => r.sr != null && r.ss != null);
  if (rows.length < 3) return null;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const span = last.i - first.i;
  if (span < 2) return null;
  const lenFirst = first.ss - first.sr;
  const lenLast = last.ss - last.sr;
  const dRise = Math.abs(first.sr - last.sr);
  const dSet = Math.abs(last.ss - first.ss);
  const both = dRise + dSet;
  return {
    driftMinPerDay: (lenLast - lenFirst) / span,
    weekTotalMin: lenLast - lenFirst,
    morningShare: both > 0 ? dRise / both : 0.5,
  };
}

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function uvSiteFacts(lang: PageLang, s: UvSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);

  const out: Fact[] = [];
  const push = (kind: UvFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  const today = s.days[0];

  // ── clock: the true solar noon, out of the two unread fields
  const offset = today ? solarNoonOffsetMin(today.sunrise, today.sunset) : null;
  if (offset != null) {
    // Only the OFFSET and its direction — never the clock time. `peakTime` is already a tile.
    const vars = { city: s.name, offset: n(Math.round(Math.abs(offset) / 5) * 5) };
    if (offset >= NOON_LATE_MIN) {
      push("noonLate", Math.min(1, (offset - NOON_LATE_MIN) / 80 + 0.4), vars);
    } else if (offset <= NOON_EARLY_MIN) {
      // Both thresholds are compared on the DISTANCE past them, so early reads as a positive
      // excess too — writing it as a double negation against a negative constant was correct and
      // unreadable.
      const past = Math.abs(offset) - Math.abs(NOON_EARLY_MIN);
      push("noonEarly", Math.min(1, past / 35 + 0.4), vars);
    }
  }

  // ── burden: the area under the curve, which the peak alone cannot tell you
  const uvHours = s.todayHours.map((h) => h.uv).filter((v): v is number => isNum(v) && v >= 0);
  const dayMinutes = today ? (minutesOfDay(today.sunset) ?? 0) - (minutesOfDay(today.sunrise) ?? 0) : 0;
  const dayHours = dayMinutes / 60;
  if (uvHours.length >= 10 && isNum(s.peakUv) && s.peakUv >= 1.5 && dayHours > 3 && dayHours < 21) {
    const sum = uvHours.reduce((a, b) => a + b, 0);
    const eqHours = sum / s.peakUv;
    const fill = eqHours / dayHours;
    // 1 UV-index hour is 90 J/m² erythemally weighted and 1 SED is 100 J/m² — a defined unit,
    // not an invented conversion, and not a medical claim.
    const vars = { city: s.name, eqHours: n(eqHours, 1), sed: n(Math.round(sum * 0.9)) };
    if (fill >= DOSE_BROAD) push("doseBroad", Math.min(1, (fill - DOSE_BROAD) / 0.14 + 0.4), vars);
    else if (fill <= DOSE_NARROW) push("doseNarrow", Math.min(1, (DOSE_NARROW - fill) / 0.12 + 0.4), vars);
  }

  // ── cloud: the WEEK's tax. Today's clear-sky comparison is spent in uv.todayNote and a tile;
  //    the weekly clear-sky maxima reach the DOM only through a client tooltip.
  const pairs = s.days
    .filter((d) => isNum(d.uvMax) && isNum(d.uvClearMax))
    // An inconsistent model pair would invent a negative tax.
    .filter((d) => (d.uvClearMax as number) >= (d.uvMax as number) - 0.2);
  if (pairs.length >= 4) {
    const real = pairs.reduce((a, d) => a + (d.uvMax as number), 0);
    const clear = pairs.reduce((a, d) => a + (d.uvClearMax as number), 0);
    if (clear > 0) {
      const tax = 1 - real / clear;
      const close = pairs.filter((d) => (d.uvMax as number) >= 0.95 * (d.uvClearMax as number)).length;
      // Through fmtPercent, not as a bare number: the spacing before the sign is a per-language
      // rule (28 languages protect it, six write none), and that rule belongs to the formatter
      // rather than to 34 hand-written sentences.
      const vars = { city: s.name, tax: fmtPercent(Math.round(tax * 100), tag), close: n(close), days: n(pairs.length) };
      if (tax >= CLOUD_TAX_HIGH) push("cloudTaxHigh", Math.min(1, (tax - CLOUD_TAX_HIGH) / 0.28 + 0.4), vars);
      else if (tax <= CLOUD_TAX_LOW) push("cloudTaxLow", Math.min(1, ((CLOUD_TAX_LOW - tax) / CLOUD_TAX_LOW) * 0.5 + 0.35), vars);
    }
  }

  // ── daylight: how fast the window moves, and at which end
  const drift = daylightDrift(s.days);
  if (drift && Math.abs(drift.driftMinPerDay) >= DRIFT_MIN_PER_DAY) {
    const vars = {
      city: s.name,
      drift: n(Math.abs(drift.driftMinPerDay), 1),
      total: n(Math.abs(Math.round(drift.weekTotalMin))),
    };
    push(drift.driftMinPerDay > 0 ? "daysLengthening" : "daysShortening", Math.min(1, Math.abs(drift.driftMinPerDay) / 5), vars);
  }

  // ── grace: the run-up from sunrise to UV 3
  const sunrise = today ? minutesOfDay(today.sunrise) : null;
  const first3 = minutesOfDay(s.protectStart);
  if (sunrise != null && first3 != null) {
    const lead = (first3 - sunrise) / 60;
    if (lead >= 0 && lead <= 8) {
      // Hourly grid, so ±0.5 h — the sentences say "about" in every language.
      const vars = { city: s.name, lead: n(lead, 1) };
      if (lead >= GRACE_LONG_H) push("graceLong", Math.min(1, (lead - GRACE_LONG_H) / 3 + 0.4), vars);
      else if (lead <= GRACE_SHORT_H) push("graceShort", Math.min(1, ((GRACE_SHORT_H - lead) / GRACE_SHORT_H) * 0.6 + 0.35), vars);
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
export function uvSiteParagraph(lang: PageLang, s: UvSite, limit = 3): string | null {
  const dict = UV_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = uvSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
