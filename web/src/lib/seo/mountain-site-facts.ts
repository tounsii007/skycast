// Derived per-site facts for /mountain-weather/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /mountain-weather sat at a median
// pairwise overlap of 0.789 after masking the city name and every digit, against a chrome-only
// floor of 0.360 — a gap of 0.429 over 60,000 canonical URLs, ~2 M pages with the language twins.
// 483 of its 610 text shingles occur on 95 % or more of its siblings. Sixth engine after compare,
// wind, farming, fire, heat-stress and nowcast; same construction.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the freezing level (three times over
// — lead, tile, faqA1), the location's own elevation (three times, faqA2Site included), the snow
// line, the surface temperature, the surface wind with its compass point and gusts, the snow
// depth, and — for EVERY altitude band — its height, its temperature to one decimal and its wind
// with direction. The evergreen paragraph below owns latitude, day length and solar elevation,
// and one of its three variants already states the textbook 6.5 °C per 1000 m.
//
// A TRAP IN THE DATA: `snowLineM` is `freezingLevelM − 200` by construction (mountain-server.ts).
// It carries no information of its own and nothing here derives from it.
//
// WHAT IS LEFT, and it is a lot. `hours[]` is 168 rows the view never touches at all;
// `days[].tMinC` reaches the DOM only through a client tooltip and appears in no server-rendered
// text; `days[].gustMaxKmh` is rendered nowhere.
//
// THE ONE-SIDED FAMILY, and why it is deliberate. `zeroGap` measures the freezing level against
// the GROUND rather than against sea level — the page prints both operands and never their
// difference, exactly the hub-versus-surface move from the wind engine. But it has no kind for a
// large positive gap: between 25° N and 25° S that gap is 4000–5000 m on essentially every page,
// so a sentence firing there would be ONE text across ~24,000 URLs with only the digits moving —
// precisely the failure this whole campaign exists to undo. Those places are carried by the
// outlook and diurnal families instead, which is why `zeroLineAnchored` is capped rather than
// scored on its merits.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { stableHash } from "./stable-hash";
import { MOUNTAIN_SITE_FACT_DATA } from "./mountain-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. `bands` is the ladder it builds itself: the
 *  location's own elevation as the base row, then each pressure level above it. */
export interface MountainSite {
  name: string;
  elevationM: number | null;
  freezingLevelM: number | null;
  baseWindKmh: number | null;
  baseWindDir: number | null;
  bands: Array<{ altitudeM: number | null; tempC: number | null; windKmh: number | null; windDir: number | null }>;
  /** Freezing level for every hour of the forecast — 168 rows the view does not use. */
  hourlyFreezingM: Array<number | null>;
  days: Array<{ tMaxC: number | null; tMinC: number | null }>;
}

export type MountainFactKind =
  // zeroGap — the freezing level measured against the ground
  | "freezingBelowGround"
  | "freezingNearGround"
  // lapse — how fast the column over THIS place actually cools
  | "lapseSteep"
  | "lapseCapped"
  | "lapseInverted"
  // column — does the surface wind belong to the flow above it
  | "windDecoupled"
  | "windCoupled"
  // outlook — where the freezing level travels across the whole forecast
  | "zeroLineSwing"
  | "zeroLineAnchored"
  // diurnal — the daily swing at the location
  | "diurnalWide"
  | "diurnalNarrow";

const FAMILY: Record<MountainFactKind, "zeroGap" | "lapse" | "column" | "outlook" | "diurnal"> = {
  freezingBelowGround: "zeroGap",
  freezingNearGround: "zeroGap",
  lapseSteep: "lapse",
  lapseCapped: "lapse",
  lapseInverted: "lapse",
  windDecoupled: "column",
  windCoupled: "column",
  zeroLineSwing: "outlook",
  zeroLineAnchored: "outlook",
  diurnalWide: "diurnal",
  diurnalNarrow: "diurnal",
};

export type MountainSiteFactDict = Partial<Record<MountainFactKind, string>>;

interface Fact {
  kind: MountainFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** About an hour of walking, and roughly one rung of the altitude ladder. Inside this the
 *  rain/snow line is reachable from the door, which is the decision the page exists for. */
const NEAR_GROUND_M = 600;

/** The dry adiabatic rate is 9.8 °C/km. At 8 the column is within 2 of lifted air continuing to
 *  rise on its own — a physical line, not a percentile. */
const LAPSE_STEEP = 8;
/** Half the standard atmosphere. Below this the column is stable enough that cold air and haze
 *  sit in the valley and a summit can be milder than the valley floor. The 3.5–8 middle is the
 *  ordinary case and stays SILENT — which is what keeps this family from becoming boilerplate
 *  itself. */
const LAPSE_CAPPED = 3.5;
/** At least three rows and this much vertical reach, or the least-squares slope is fitting noise. */
const LAPSE_MIN_ROWS = 3;
const LAPSE_MIN_SPAN_M = 1500;

/** More than one and a half compass sectors — beyond any rounding in the direction field. */
const VEER_DECOUPLED_DEG = 70;
/** One compass sector, the resolution the ladder draws its own labels at. */
const VEER_COUPLED_DEG = 25;
const MULT_DECOUPLED = 1.7;
const MULT_COUPLED = 1.8;
/** A 1 km/h surface reading turns any ridge wind into a spectacular ratio that means nothing —
 *  the same trap wind-site-facts closes with its own floor. */
const WIND_FLOOR_KMH = 3;

/** More than one rung of the ladder: the rain/snow line passes a whole band during the week. */
const ZERO_SWING_M = 900;
/** Under the ~400 m the snow-line offset itself spans, so inside the model's own blur. */
const ZERO_ANCHORED_M = 350;
const ZERO_MIN_HOURS = 48;
/** In the tropics "anchored" is simply the normal state. Without this cap the sentence would take
 *  one of the three slots away from a fact that actually separates this page from its neighbours. */
const ZERO_ANCHORED_MAX_SALIENCE = 0.75;

/** The range that separates a dry, sheltered basin from ordinary terrain. */
const DIURNAL_WIDE_C = 14;
/** Mixed or maritime: the surface reading is then a poor guide to how cold the bands above get at
 *  night, which is the consequence that matters for the ladder. */
const DIURNAL_NARROW_C = 6;
const DIURNAL_MIN_DAYS = 4;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Least-squares lapse rate over the ladder, °C per 1000 m. Positive means it gets colder with
 * height; negative is a genuine inversion.
 *
 * Fitted over ALL rows rather than taken from the top and bottom: a single odd level would
 * otherwise set the whole answer.
 */
export function lapseRatePerKm(bands: MountainSite["bands"]): number | null {
  const pts = bands
    .filter((b) => isNum(b.altitudeM) && isNum(b.tempC))
    .map((b) => ({ x: b.altitudeM as number, y: b.tempC as number }));
  if (pts.length < LAPSE_MIN_ROWS) return null;
  const span = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
  if (span < LAPSE_MIN_SPAN_M) return null;
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  if (den === 0) return null;
  return -(num / den) * 1000;
}

/** Signed turn from the surface wind to the wind one band up, −180…180 degrees. */
export function veerDeg(baseDir: number, ridgeDir: number): number {
  return (((ridgeDir - baseDir + 540) % 360) - 180);
}

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function mountainSiteFacts(lang: PageLang, s: MountainSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const m = (v: number) => `${n(Math.round(v))}\u00a0m`;
  const degC = (v: number) => `${n(v, 1)}\u00a0°C`;

  const out: Fact[] = [];
  const push = (kind: MountainFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // ── zeroGap: the freezing level against the GROUND, which the page never computes
  if (isNum(s.freezingLevelM) && isNum(s.elevationM)) {
    const gap = s.freezingLevelM - s.elevationM;
    const vars = { city: s.name, gap: m(Math.abs(gap)) };
    if (gap < 0) {
      push("freezingBelowGround", Math.min(1, 0.6 + -gap / 1500), vars);
    } else if (gap <= NEAR_GROUND_M) {
      push("freezingNearGround", Math.min(1, 0.45 + (NEAR_GROUND_M - gap) / 1200), vars);
    }
    // No kind for a large positive gap. See the header: in the tropics that is every page.
  }

  // ── lapse: the measured rate, never the textbook one the evergreen paragraph may already state
  const rate = lapseRatePerKm(s.bands);
  if (rate != null) {
    const vars = { city: s.name, rate: degC(Math.abs(rate)) };
    if (rate >= LAPSE_STEEP) push("lapseSteep", Math.min(1, 0.35 + (rate - LAPSE_STEEP) / 3), vars);
    else if (rate < 0) push("lapseInverted", Math.min(1, 0.7 + -rate / 6), vars);
    else if (rate <= LAPSE_CAPPED) push("lapseCapped", Math.min(1, 0.4 + (LAPSE_CAPPED - rate) / 4), vars);
  }

  // ── column: is the surface wind part of the flow above it
  const ridge = s.bands.find((b, i) => i > 0 && isNum(b.windDir) && isNum(b.windKmh));
  if (ridge && isNum(s.baseWindDir) && isNum(s.baseWindKmh)) {
    const veer = Math.abs(veerDeg(s.baseWindDir, ridge.windDir as number));
    const mult = (ridge.windKmh as number) / Math.max(WIND_FLOOR_KMH, s.baseWindKmh);
    const vars = { city: s.name, veer: n(Math.round(veer)), mult: n(mult, 1) };
    if (veer >= VEER_DECOUPLED_DEG && mult >= MULT_DECOUPLED) {
      push("windDecoupled", Math.min(1, 0.4 + (veer - VEER_DECOUPLED_DEG) / 140 + (mult - MULT_DECOUPLED) / 6), vars);
    } else if (veer <= VEER_COUPLED_DEG && mult <= MULT_COUPLED) {
      push("windCoupled", Math.min(1, 0.35 + (VEER_COUPLED_DEG - veer) / 50), vars);
    }
  }

  // ── outlook: where the freezing level travels. 168 hours the view never opens.
  const freezingHours = s.hourlyFreezingM.filter(isNum);
  if (freezingHours.length >= ZERO_MIN_HOURS) {
    const lo = Math.min(...freezingHours);
    const hi = Math.max(...freezingHours);
    const range = hi - lo;
    const vars = { city: s.name, range: m(range), lo: m(lo), hi: m(hi) };
    if (range >= ZERO_SWING_M) push("zeroLineSwing", Math.min(1, 0.4 + (range - ZERO_SWING_M) / 1800), vars);
    else if (range <= ZERO_ANCHORED_M) {
      push("zeroLineAnchored", Math.min(ZERO_ANCHORED_MAX_SALIENCE, 0.3 + (ZERO_ANCHORED_M - range) / 700), vars);
    }
  }

  // ── diurnal: tMinC reaches the DOM only through a client tooltip; the MEAN range nowhere
  const swings = s.days.filter((d) => isNum(d.tMaxC) && isNum(d.tMinC)).map((d) => (d.tMaxC as number) - (d.tMinC as number));
  if (swings.length >= DIURNAL_MIN_DAYS) {
    const amp = swings.reduce((a, b) => a + b, 0) / swings.length;
    const vars = { city: s.name, amp: degC(amp), days: n(swings.length) };
    if (amp >= DIURNAL_WIDE_C) push("diurnalWide", Math.min(1, 0.35 + (amp - DIURNAL_WIDE_C) / 12), vars);
    else if (amp <= DIURNAL_NARROW_C) push("diurnalNarrow", Math.min(1, 0.35 + (DIURNAL_NARROW_C - amp) / 8), vars);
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
export function mountainSiteParagraph(lang: PageLang, s: MountainSite, limit = 3): string | null {
  const dict = MOUNTAIN_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = mountainSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
