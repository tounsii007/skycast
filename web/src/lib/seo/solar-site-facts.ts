// Derived per-site facts for /solar-weather/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /solar-weather sat at a median
// pairwise overlap of 0.744 after masking the city name and every digit, against a chrome-only
// floor of 0.335 — a gap of 0.409 over 60,000 canonical URLs, ~2 M pages with the language twins.
// 480 of its 643 text shingles occur on 95 % or more of its siblings. Seventh engine after
// compare, wind, farming, fire, heat-stress, nowcast and mountain; same construction.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the clear-sky index, the sky class,
// GHI, power now, specific yield, household kWh, avoided CO2, clear-sky potential, cloud loss,
// sunshine hours, peak power, the best window with its share, every day's production over its
// bar, the annual estimate, the typical value for the current month, the array's tilt, azimuth
// and performance ratio, and GTI/DNI/DHI/GHI as four raw tiles. The evergreen paragraph below
// owns latitude, solar elevation and day length.
//
// AND ONE FAMILY IS ALREADY SPENT: `solar.faqA3Sat` / `faqA3Cover` own the satellite deviation —
// the observed GHI against the modelled value for the same hour. Nothing here touches it.
//
// WHAT IS LEFT. The tiles show GTI and GHI as instantaneous readings and never their RATIO over
// the day; DHI and GHI likewise, so the diffuse fraction is unsaid. `elevationM` comes back with
// every Open-Meteo response and is rendered nowhere on this page. The twelve climatology months
// are drawn as bar heights, but the SHAPE of the year — best month, worst month, their ratio, the
// darkest quarter — appears in no sentence. And the seven daily values sit above their bars while
// their DISTRIBUTION does not.
//
// THE SEASON FAMILY IS THE ONE THAT MATTERS MOST, and not because of its numbers: it is the only
// one whose variation is lexical rather than numeric — twelve possible best months against twelve
// worst, plus the quarter's edges. On the southern hemisphere it inverts by itself, because it
// comes out of the data. It also carries the highest base salience, being the only statement here
// that is stable between two crawls.
import { BCP47, type PageLang } from "./i18n-seo";
import { dtf } from "@/lib/intl-cache";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { SOLAR_SITE_FACT_DATA } from "./solar-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface SolarSite {
  name: string;
  elevationM: number | null;
  /** Today's hours only, as the analysis slices them. */
  todayHours: Array<{ ghi: number | null; dhi: number | null; gti: number | null; ghiClear: number | null; isDay: boolean }>;
  /** Cloud loss for today, per cent — used as a guard, never printed. */
  cloudLossPct: number | null;
  /** Typical daily specific yield per calendar month, index 0 = January. Null when the archive
   *  did not cover enough days to build one. */
  monthlyYieldKwhPerKwp: number[] | null;
  /** Production per forecast day, in order. */
  dailyProduction: Array<number | null>;
  /** The ISO date of each forecast day, so the best one can be named. */
  dailyDates: string[];
}

export type SolarFactKind =
  // plane — what the tilt buys over the horizontal
  | "tiltGainHigh"
  | "tiltGainLow"
  // light — what today's light is made of
  | "beamDominant"
  | "diffuseDominant"
  // season — the shape of the year
  | "seasonSteep"
  | "seasonFlat"
  // site — the one number that never changes
  | "elevationHigh"
  | "elevationCoastal"
  // week — the shape of the forecast window
  | "weekSpiky"
  | "weekEven";

const FAMILY: Record<SolarFactKind, "plane" | "light" | "season" | "site" | "week"> = {
  tiltGainHigh: "plane",
  tiltGainLow: "plane",
  beamDominant: "light",
  diffuseDominant: "light",
  seasonSteep: "season",
  seasonFlat: "season",
  elevationHigh: "site",
  elevationCoastal: "site",
  weekSpiky: "week",
  weekEven: "week",
};

export type SolarSiteFactDict = Partial<Record<SolarFactKind, string>>;

interface Fact {
  kind: SolarFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** Below this daily total the ratios divide by noise — a winter day at 65° north. */
const MIN_GHI_WH = 500;
const MIN_HOURS = 5;

/** Horizontal and tilted planes converge as the sun approaches the zenith: within 15° of the
 *  equator a 10–15° tilt gains 1.00–1.08 over a day. 1.25 is first reached around 40° in the dark
 *  half of the year and above 50° all year, so the threshold separates mid and high latitudes from
 *  the tropics — a cut a reader can follow. */
const TILT_GAIN_HIGH = 1.25;
/** The point at which a well-oriented tilt buys essentially nothing. */
const TILT_GAIN_LOW = 1.08;

/** On a cloudless day the diffuse fraction of GHI is 0.10–0.20 in clean dry air and 0.25–0.35 in a
 *  hazy or humid column. At or below 0.32 the direct beam is genuinely carrying the day. */
const DIFFUSE_BEAM = 0.32;
/** Above about 0.6 the direct beam has stopped being the main supply — the threshold at which the
 *  statements about trackers and orientation are physically true rather than merely rhetorical. */
const DIFFUSE_DOMINANT = 0.62;
/** Keeps a thin hole in high fog from passing as desert light. */
const BEAM_MAX_CLOUD_LOSS = 45;
/** Without this, `tiltGainLow` would report "the tilt buys nothing" everywhere on an overcast day
 *  — a weather statement, not a place one, and the same thing the light family already says. */
const TILT_LOW_MAX_DIFFUSE = 0.6;

/** Real anchors: Paris ~4.5, Berlin ~6, Stockholm ~11 against Rome ~3.0 and Madrid ~2.8. 3.5
 *  separates "a summer machine whose winter runs off the grid" from "an array that carries the
 *  whole year", roughly |lat| ≥ 48°. */
const SEASON_STEEP = 3.5;
/** Equatorial and monsoon-free tropical sites run 1.1–1.5; 1.7 is about |lat| ≤ 20°. Below it the
 *  storage question is a day/night question rather than a seasonal one. */
const SEASON_FLAT = 1.7;

/** At roughly 1 % of clear-sky GHI per 100 m, this is where altitude earns a sentence — and the
 *  standard lapse rate makes the cell about 6 K cooler, which against the 0.4 %/°C the page itself
 *  applies is a real, page-internal argument. */
const ELEVATION_HIGH_M = 900;
/** Deliberately softer than the wind engine's 15 m: a solar statement is about the DEPTH of the
 *  air column, and that does not care about a 15 m step in the terrain. */
const ELEVATION_COASTAL_M = 30;

/** With seven days an even split is 0.143. At 0.24 the best day carries about 1.7 times its equal
 *  share; below that, "the week hangs on one day" is rhetoric rather than fact. */
const WEEK_SPIKY = 0.24;
/** The best day stays within ~1.2 times its equal share — about as tight as seven real weather
 *  days get. */
const WEEK_EVEN = 0.175;

/** Calendar weights for the darkest-quarter search. Matches DAYS_IN_MONTH in solar.ts. */
const DAYS_IN_MONTH = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** Daily sums of the three irradiance components over today's daylight hours, or null when the
 *  day is too thin to divide by. */
export function daySums(hours: SolarSite["todayHours"]): { ghi: number; dhi: number; gti: number; gtiHours: number; dhiHours: number } | null {
  const day = hours.filter((h) => h.isDay || (h.ghiClear ?? 0) > 0);
  let ghi = 0;
  let dhi = 0;
  let gti = 0;
  let gtiHours = 0;
  let dhiHours = 0;
  for (const h of day) {
    if (isNum(h.ghi)) ghi += h.ghi;
    if (isNum(h.dhi)) {
      dhi += h.dhi;
      dhiHours++;
    }
    if (isNum(h.gti)) {
      gti += h.gti;
      gtiHours++;
    }
  }
  return ghi >= MIN_GHI_WH ? { ghi, dhi, gti, gtiHours, dhiHours } : null;
}

/**
 * The shape of the year from the twelve monthly yields: best and worst month, their ratio, and
 * the three CONSECUTIVE calendar months that carry the least — wrapping December into January,
 * which is the whole point on the northern hemisphere.
 */
export function yearShape(monthly: number[]): { hi: number; lo: number; ratio: number; darkFrom: number; darkTo: number; darkShare: number } | null {
  if (monthly.length !== 12 || monthly.some((v) => !isNum(v) || v <= 0)) return null;
  let hi = 0;
  let lo = 0;
  for (let i = 1; i < 12; i++) {
    if (monthly[i] > monthly[hi]) hi = i;
    if (monthly[i] < monthly[lo]) lo = i;
  }
  const weighted = monthly.map((v, i) => v * DAYS_IN_MONTH[i]);
  const total = weighted.reduce((a, b) => a + b, 0);
  let darkFrom = 0;
  let darkSum = Infinity;
  for (let i = 0; i < 12; i++) {
    const sum = weighted[i % 12] + weighted[(i + 1) % 12] + weighted[(i + 2) % 12];
    if (sum < darkSum) {
      darkSum = sum;
      darkFrom = i;
    }
  }
  return {
    hi,
    lo,
    ratio: monthly[hi] / monthly[lo],
    darkFrom,
    darkTo: (darkFrom + 2) % 12,
    darkShare: darkSum / total,
  };
}

/** A month name in the page's language. Day 15 of the month, so no zone shift can move it. */
function monthName(tag: string, index: number): string {
  return dtf(tag, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, index, 15)));
}

/** The weekday a forecast date falls on. Noon UTC, for the same reason as everywhere else. */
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
export function solarSiteFacts(lang: PageLang, s: SolarSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);

  const out: Fact[] = [];
  const push = (kind: SolarFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  const sums = daySums(s.todayHours);
  const diffuse = sums && sums.dhiHours >= MIN_HOURS ? sums.dhi / sums.ghi : null;

  // ── plane: what the tilt buys, which the two tiles never divide
  if (sums && sums.gtiHours >= MIN_HOURS) {
    const gain = sums.gti / sums.ghi;
    if (gain >= TILT_GAIN_HIGH) {
      // The tilt in degrees is already a tile; the sentence says "the modelled tilt" in words.
      push("tiltGainHigh", Math.min(1, (gain - TILT_GAIN_HIGH) / 0.55 + 0.35), { city: s.name, gain: n(gain, 1) });
    } else if (gain <= TILT_GAIN_LOW && diffuse != null && diffuse < TILT_LOW_MAX_DIFFUSE) {
      push("tiltGainLow", Math.min(1, ((TILT_GAIN_LOW - gain) / 0.08) * 0.5 + 0.35), {
        city: s.name,
        extra: fmtPercent(Math.max(0, Math.round((gain - 1) * 100)), tag),
      });
    }
  }

  // ── light: what today's light is made of
  if (sums && diffuse != null) {
    if (diffuse <= DIFFUSE_BEAM && (s.cloudLossPct == null || s.cloudLossPct <= BEAM_MAX_CLOUD_LOSS)) {
      push("beamDominant", Math.min(1, (DIFFUSE_BEAM - diffuse) / 0.25 + 0.35), { city: s.name, beam: pct(1 - diffuse) });
    } else if (diffuse >= DIFFUSE_DOMINANT) {
      push("diffuseDominant", Math.min(1, (diffuse - DIFFUSE_DOMINANT) / 0.3 + 0.35), { city: s.name, diffuse: pct(diffuse) });
    }
  }

  // ── season: the only family whose variation is words rather than digits
  const shape = s.monthlyYieldKwhPerKwp ? yearShape(s.monthlyYieldKwhPerKwp) : null;
  if (shape) {
    const vars = {
      city: s.name,
      best: monthName(tag, shape.hi),
      worst: monthName(tag, shape.lo),
      ratio: n(shape.ratio, 1),
      darkFrom: monthName(tag, shape.darkFrom),
      darkTo: monthName(tag, shape.darkTo),
      darkShare: pct(shape.darkShare),
    };
    if (shape.ratio >= SEASON_STEEP) push("seasonSteep", Math.min(1, (shape.ratio - SEASON_STEEP) / 6 + 0.4), vars);
    else if (shape.ratio <= SEASON_FLAT) {
      push("seasonFlat", Math.min(1, ((SEASON_FLAT - shape.ratio) / 0.6) * 0.6 + 0.35), vars);
    }
  }

  // ── site: the one evergreen number, rendered nowhere on this page
  if (isNum(s.elevationM)) {
    const vars = { city: s.name, elev: `${n(Math.round(s.elevationM))}\u00a0m` };
    if (s.elevationM >= ELEVATION_HIGH_M) push("elevationHigh", Math.min(1, s.elevationM / 3000), vars);
    else if (s.elevationM <= ELEVATION_COASTAL_M) push("elevationCoastal", 0.42, vars);
  }

  // ── week: the most fleeting family, and the one that carries coverage rather than uniqueness
  const prod = s.dailyProduction.filter(isNum);
  if (prod.length >= 5) {
    const total = prod.reduce((a, b) => a + b, 0);
    if (total > 0) {
      const best = Math.max(...prod);
      const topShare = best / total;
      const bestIdx = s.dailyProduction.findIndex((v) => v === best);
      const day = bestIdx >= 0 ? weekdayName(tag, s.dailyDates[bestIdx] ?? "") : null;
      const vars = { city: s.name, share: pct(topShare), days: n(prod.length), bestDay: day ?? "" };
      if (topShare >= WEEK_SPIKY && day) push("weekSpiky", Math.min(1, (topShare - WEEK_SPIKY) / 0.16 + 0.35), vars);
      else if (topShare <= WEEK_EVEN) {
        push("weekEven", Math.min(1, ((WEEK_EVEN - topShare) / 0.035) * 0.5 + 0.35), vars);
      }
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
export function solarSiteParagraph(lang: PageLang, s: SolarSite, limit = 3): string | null {
  const dict = SOLAR_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = solarSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
