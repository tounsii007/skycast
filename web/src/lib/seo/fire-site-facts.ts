// Derived per-site facts for /fire-weather/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /fire-weather sat at a median
// pairwise overlap of 0.758 after masking the city name and every digit, against a chrome-only
// floor of 0.316 for a page of its length — a gap of 0.442 over 60,000 canonical URLs, ~2 M pages
// with the language twins. 526 of its 673 text shingles occur on 95 % or more of its siblings.
//
// Same treatment as compare-climate-facts.ts, wind-site-facts.ts and farming-site-facts.ts: stop
// rotating templates, derive facts from data the page already loads, and let the variation come
// from WHICH fact is worth saying here.
//
// WHAT A FIRE PAGE HAS THAT IS NOT ALREADY ON THE SCREEN. The gauge prints the score, the band
// name appears three times over plus a five-band legend, and five tiles carry the raw
// ingredients. What none of them show:
//   * WHEN the next wet day lands, and how much it brings. `precipSumMm` per forecast day appears
//     nowhere — not in the bars, not in the scrub overlay — even though it is the one number that
//     resets the dryness clock the whole score hangs on.
//   * WHICH ingredient is carrying the number. The score is a weighted sum of four terms; the
//     page shows the sum and the raw inputs, never the shares.
//   * the SHAPE of the week — how far it climbs or falls, and on which day.
//   * the gust factor. Both readings sit in the same tile; their ratio does not.
//   * the equilibrium moisture content of fine dead fuels, whose two ingredients are on screen
//     and whose value is not.
//
// WHAT IS DELIBERATELY NOT SAID. The score, the band name, the temperature, the humidity, the
// wind, the gusts, the VPD and the days-since-rain counter are all printed already — several of
// them more than once. No sentence here repeats any of them. Family 1 also never prints the
// 1 mm threshold: `fire.daysSinceRainNote` already puts "since ≥ 1 mm fell" on all 60,000 pages,
// so the paragraph gives the EFFECT ("enough to restart the dryness clock") instead.
//
// HONESTY. Everything except the arithmetic is read from a forecast, so the numbers change
// between crawls. What does not change is which fact this place makes salient — a site whose
// danger is carried by fuel rather than wind reads that way all season. Every sentence says what
// it is: a reading over the forecast window, not a constant.
import { BCP47, type PageLang } from "./i18n-seo";
import { dtf } from "@/lib/intl-cache";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { FIRE_SITE_FACT_DATA } from "./fire-site-facts-locales";
import type { FireDanger } from "@/lib/fire-server";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface FireSite {
  name: string;
  current: { tempC: number | null; rhPct: number | null; windKmh: number | null; gustKmh: number | null };
  /** The same seven days the bars draw, day 0 being today. */
  days: Array<{
    date: string;
    tMaxC: number | null;
    rhMinPct: number | null;
    windMaxKmh: number | null;
    precipSumMm: number | null;
    daysSinceRain: number;
    score: number | null;
  }>;
  /** The five band names, already localized by the view — `fire.danger.*`. Passed in rather than
   *  duplicated into this module's dictionaries: the page has them, and a second translation of
   *  the same five words is a second thing to keep in sync. */
  bandNames: Record<FireDanger, string>;
}

export type FireFactKind =
  // break — the rain interruption inside the forecast window
  | "breakSoaking"
  | "breakLight"
  | "breakNone"
  // driver — which ingredient actually carries the number
  | "driverWind"
  | "driverFuel"
  // outlook — the shape of the week, with and without a band change
  | "outlookBuildingToBand"
  | "outlookBuilding"
  | "outlookEasingToBand"
  | "outlookEasing"
  // gust — the character of the wind rather than its speed
  | "gustErratic"
  | "gustSteady"
  // fuel — equilibrium moisture of fine dead fuels
  | "fuelsCured"
  | "fuelsDamp";

const FAMILY: Record<FireFactKind, "break" | "driver" | "outlook" | "gust" | "fuel"> = {
  breakSoaking: "break",
  breakLight: "break",
  breakNone: "break",
  driverWind: "driver",
  driverFuel: "driver",
  outlookBuildingToBand: "outlook",
  outlookBuilding: "outlook",
  outlookEasingToBand: "outlook",
  outlookEasing: "outlook",
  gustErratic: "gust",
  gustSteady: "gust",
  fuelsCured: "fuel",
  fuelsDamp: "fuel",
};

export type FireSiteFactDict = Partial<Record<FireFactKind, string>>;

interface Fact {
  kind: FireFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** The threshold at which fire-server.ts resets the dryness counter AND applies its suppression
 *  multiplier. Not a free choice: any other value would describe a break the score does not take.
 *  Mirrors WET_DAY_MM in fire-server.ts. */
const WET_DAY_MM = 1.0;
/** Above this, fire-server multiplies the score by 0.35 rather than 0.6. */
const SOAKING_MM = 3.0;

/** The nominal weight of the wind term is 0.28; 0.42 is one and a half times that — a
 *  wind-DRIVEN day rather than merely a windy one. */
const WIND_DRIVEN_SHARE = 0.42;
/** Below this the wind carries barely half its nominal weight and the danger is coming from the
 *  fuel instead. */
const FUEL_DRIVEN_SHARE = 0.15;
/** Under this total every term is near zero and the shares are pure noise. */
const DRIVER_MIN_TOTAL = 0.08;

/** The bands are 20 points wide, so 12 is more than half a band: a move the bar chart makes
 *  visible and one that clears the model's run-to-run noise. */
const OUTLOOK_MIN_DELTA = 12;

/** A neutral boundary layer over open ground runs 1.3–1.5. At 1.9 convection or rough terrain is
 *  mixing through — the regime where spots throw and the head shifts. */
const GUST_ERRATIC = 1.9;
const GUST_STEADY = 1.35;
/** Below this mean speed the ratio is noise: 2 km/h against a 7 km/h gust is 3.5 and means
 *  nothing. */
const GUST_MIN_WIND_KMH = 6;

/** Standard NFDRS bands for 1-hour fuels. The wide neutral middle is deliberate — this family
 *  only speaks when it has something to say. */
const FUEL_CURED_PCT = 8;
const FUEL_DAMP_PCT = 16;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Equilibrium moisture content of fine dead fuels, per cent, from the Simard regression.
 *
 * THE TRAP: the regression is defined in degrees FAHRENHEIT. Fed Celsius it returns
 * plausible-looking wrong numbers — no error, no NaN, just a figure several points off, which is
 * the kind of bug that ships. The conversion happens here so no caller can forget it.
 *
 * This is an EQUILIBRIUM, not the actual fuel moisture: it has no memory of rain. The sentences
 * say so — "the air is currently drying fine dead fuels toward …" — rather than claiming to know
 * what the fuel holds.
 */
export function fineFuelMoisturePct(tempC: number, rhPct: number): number {
  const tf = tempC * (9 / 5) + 32;
  const rh = clamp01(rhPct / 100) * 100;
  if (rh < 10) return 0.03229 + 0.281073 * rh - 0.000578 * rh * tf;
  if (rh < 50) return 2.22749 + 0.160107 * rh - 0.014784 * tf;
  return 21.0606 + 0.005565 * rh * rh - 0.00035 * rh * tf - 0.483199 * rh;
}

/** The four score terms, recomputed rather than read back out of the composite.
 *
 *  Deliberately BEFORE the precipitation multiplier: that multiplier scales all four terms alike
 *  and therefore cannot move a share. Mirrors fireScore() in fire-server.ts — if those weights
 *  ever change, this is the second place to change. */
export function scoreTerms(day: FireSite["days"][number]): { wind: number; total: number } | null {
  if (!isNum(day.rhMinPct) || !isNum(day.windMaxKmh) || !isNum(day.tMaxC)) return null;
  const rh = 0.3 * clamp01((60 - day.rhMinPct) / 50);
  const wind = 0.28 * clamp01(day.windMaxKmh / 50);
  const temp = 0.2 * clamp01((day.tMaxC - 15) / 25);
  const dry = 0.22 * clamp01(day.daysSinceRain / 14);
  const total = rh + wind + temp + dry;
  return total >= DRIVER_MIN_TOTAL ? { wind, total } : null;
}

/** The danger band a score falls in. Mirrors dangerFromScore() in fire-server.ts. */
function bandOf(score: number): FireDanger {
  if (score >= 80) return "extreme";
  if (score >= 60) return "veryHigh";
  if (score >= 40) return "high";
  if (score >= 20) return "moderate";
  return "low";
}

/** The weekday a date falls on, written out in the page's language. Noon UTC on purpose: an ISO
 *  date read as midnight lands on the previous day once a formatter applies a zone. */
function weekdayName(tag: string, isoDate: string): string | null {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return dtf(tag, { weekday: "long", timeZone: "UTC" }).format(d);
  } catch {
    return null;
  }
}

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function fireSiteFacts(lang: PageLang, s: FireSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  // The no-break space belongs to the VALUE, so a translator never has to remember it. Written as
  //   rather than typed: U+00A0 and a plain space are indistinguishable in an editor, a diff
  // and a review, and this engine shipped a plain one until a test said "expected '4.0 mm' to be
  // '4.0 mm'". An escape is the only form that can be read.
  const mm = (v: number) => `${n(v, 1)}\u00a0mm`;
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);

  const out: Fact[] = [];
  const push = (kind: FireFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // ── break: the first wet day ahead, or the absence of one
  const future = s.days.slice(1, 7).filter((d) => isNum(d.precipSumMm));
  if (future.length > 0) {
    const wetIndex = future.findIndex((d) => (d.precipSumMm as number) >= WET_DAY_MM);
    if (wetIndex >= 0) {
      const wet = future[wetIndex];
      const day = weekdayName(tag, wet.date);
      if (day) {
        const amount = wet.precipSumMm as number;
        // Earlier in the window and wetter makes it more the story of the page.
        const salience = Math.min(0.92, 0.5 + (6 - wetIndex) * 0.05 + Math.min(0.2, amount / 25));
        push(amount >= SOAKING_MM ? "breakSoaking" : "breakLight", salience, {
          city: s.name,
          day,
          mm: mm(amount),
        });
      }
    } else {
      const most = Math.max(...future.map((d) => d.precipSumMm as number));
      const last = s.days[s.days.length - 1];
      push("breakNone", 0.5 + (WET_DAY_MM - most) * 0.3, {
        city: s.name,
        mm: mm(most),
        // The tile censors this at "10+" and only ever shows today; this is where the week ends up.
        days: n(last.daysSinceRain),
      });
    }
  }

  // ── driver: which ingredient carries the number
  const terms = scoreTerms(s.days[0]);
  if (terms) {
    const windShare = terms.wind / terms.total;
    const vars = { city: s.name, share: pct(windShare), fuel: pct(1 - windShare) };
    if (windShare >= WIND_DRIVEN_SHARE) {
      push("driverWind", Math.min(1, (windShare - WIND_DRIVEN_SHARE) / 0.33 + 0.4), vars);
    } else if (windShare <= FUEL_DRIVEN_SHARE) {
      push("driverFuel", Math.min(1, ((FUEL_DRIVEN_SHARE - windShare) / FUEL_DRIVEN_SHARE) * 0.6 + 0.4), vars);
    }
  }

  // ── outlook: the shape of the week
  const week = s.days.slice(0, 7);
  const today = week[0]?.score;
  const rest = week.slice(1).filter((d) => isNum(d.score));
  if (isNum(today) && rest.length >= 3) {
    const peak = rest.reduce((a, b) => ((b.score as number) > (a.score as number) ? b : a));
    const trough = rest.reduce((a, b) => ((b.score as number) < (a.score as number) ? b : a));
    const rise = (peak.score as number) - today;
    const fall = today - (trough.score as number);
    const building = rise >= fall;
    const target = building ? peak : trough;
    const delta = building ? rise : fall;
    if (delta >= OUTLOOK_MIN_DELTA) {
      const day = weekdayName(tag, target.date);
      const changed = bandOf(target.score as number) !== bandOf(today);
      if (day) {
        // 40 points is two full bands — the largest move that deserves a full score. A band change
        // is the tellable version of this fact, so it earns a bonus.
        const salience = Math.min(1, delta / 40 + 0.35) + (changed ? 0.2 : 0);
        const vars: Record<string, string> = { city: s.name, day, delta: n(delta) };
        if (changed) vars.band = s.bandNames[bandOf(target.score as number)];
        push(
          building ? (changed ? "outlookBuildingToBand" : "outlookBuilding")
            : (changed ? "outlookEasingToBand" : "outlookEasing"),
          salience,
          vars,
        );
      }
    }
  }

  // ── gust: the character of the wind
  const { windKmh, gustKmh, tempC, rhPct } = s.current;
  if (isNum(windKmh) && isNum(gustKmh) && windKmh >= GUST_MIN_WIND_KMH) {
    const gf = gustKmh / windKmh;
    const vars = { city: s.name, ratio: n(gf, 1) };
    // Capped at 0.75 on purpose: the gust factor has a strong daily cycle (afternoon peak, night
    // collapse) and must never overtake a steadier family and flip the same page's paragraph at
    // nightfall.
    if (gf >= GUST_ERRATIC) push("gustErratic", Math.min(0.75, (gf - GUST_ERRATIC) / 1.1 + 0.4), vars);
    else if (gf <= GUST_STEADY) push("gustSteady", Math.min(0.75, ((GUST_STEADY - gf) / 0.35) * 0.6 + 0.35), vars);
  }

  // ── fuel: equilibrium moisture of fine dead fuels
  // hasFireData admits a page with only ONE of these two, so both are guarded separately.
  if (isNum(tempC) && isNum(rhPct)) {
    const emc = fineFuelMoisturePct(tempC, rhPct);
    const vars = { city: s.name, emc: fmtPercent(Math.round(emc), tag) };
    if (emc <= FUEL_CURED_PCT) push("fuelsCured", Math.min(1, (FUEL_CURED_PCT - emc) / 6 + 0.45), vars);
    else if (emc >= FUEL_DAMP_PCT) push("fuelsDamp", Math.min(1, ((emc - FUEL_DAMP_PCT) / 8) * 0.6 + 0.35), vars);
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
export function fireSiteParagraph(lang: PageLang, s: FireSite, limit = 3): string | null {
  const dict = FIRE_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = fireSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
