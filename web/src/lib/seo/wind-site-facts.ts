// Derived per-site facts for /wind-energy/<country>/<city>.
//
// WHY. Measured live on 26.08.2026 across 30 sitemap families, /wind-energy was the worst of the
// large verticals: a median pairwise overlap of 0.732 after masking the city name and every
// digit, against a chrome-only floor of 0.286 for a page of its length — and 605 of its 734
// text shingles occur on 95 % or more of the other pages in the family. Eighty-two per cent of a
// wind-energy page stands, word for word, on every other wind-energy page. The pool is 60,000
// canonical URLs, ~2 M pages with the language twins.
//
// The comparison pages had the same shape and were fixed the same way (compare-climate-facts.ts):
// stop rotating templates, start DERIVING facts from data the page already loads, and let the
// variation come from WHICH fact is worth saying about this place.
//
// WHAT A WIND PAGE HAS THAT IS ABOUT THE SITE:
//   * elevation — a hard evergreen number, straight from the model grid cell
//   * the vertical profile — hub wind against the 10 m wind IS the wind shear, and shear is a
//     terrain signature: a city or a forest brakes the surface wind hard, an exposed coast or a
//     plateau barely at all. The ratio moves with the hour; the CLASS it falls in does not.
//   * the week's dominant directions — whether this site has one wind or several
//   * the week's capacity factors — how far the site swings between its best and worst day
//
// HONESTY ABOUT LIVE VALUES. Only the elevation is truly evergreen. The rest is read from a
// forecast, so the NUMBERS change between crawls. What does not change is which fact the site
// makes salient — a sheltered valley reads as high shear whatever the day — and that is what
// makes the paragraph differ from its neighbours rather than from itself. Every sentence is
// phrased so that a reader is told what it is: a reading, not a constant.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { fmtPercent, speedUnit } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { WIND_SITE_FACT_DATA } from "./wind-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. Metric units, as the page computes them. */
export interface WindSite {
  name: string;
  /** Metres above sea level, from the model grid cell. Null when the upstream omitted it. */
  elevationM: number | null;
  hubHeightM: number;
  /** Wind at hub height, km/h. */
  hubWindKmh: number | null;
  /** Wind at 10 m, km/h — the one a weather app shows. */
  surfaceWindKmh: number | null;
  /** Dominant direction per forecast day, degrees. */
  dayDirections: Array<number | null>;
  /** Mean capacity factor per forecast day, 0..1. */
  dayCapacity: Array<number | null>;
}

export type WindFactKind =
  | "shearStrong"
  | "shearWeak"
  | "elevationHigh"
  | "elevationLow"
  | "oneDirection"
  | "shiftingDirections"
  | "steadyWeek"
  | "swingyWeek";

/** One fact per family, so the paragraph cannot say the same thing twice in two ways. */
const FAMILY: Record<WindFactKind, "profile" | "site" | "direction" | "outlook"> = {
  shearStrong: "profile",
  shearWeak: "profile",
  elevationHigh: "site",
  elevationLow: "site",
  oneDirection: "direction",
  shiftingDirections: "direction",
  steadyWeek: "outlook",
  swingyWeek: "outlook",
};

export type WindSiteFactDict = Partial<Record<WindFactKind, string>>;

interface Fact {
  kind: WindFactKind;
  /** 0–1: how far this site is from unremarkable on this measure. */
  salience: number;
  vars: Record<string, string>;
}

/** Above this hub/surface ratio the surface wind is being braked hard — built-up or wooded. */
const SHEAR_STRONG = 1.6;
/** At or below this, the site is exposed: coast, plateau, open water. */
const SHEAR_WEAK = 1.15;
/** Metres above which the elevation is worth a sentence on a wind page. */
const ELEVATION_HIGH_M = 600;
/** At or below this the site is effectively at sea level. */
const ELEVATION_LOW_M = 15;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Circular spread of the week's dominant directions, in degrees (0 = every day the same wind,
 * 180 = no prevailing direction at all). A plain standard deviation is wrong here: 350° and 10°
 * are twenty degrees apart, not three hundred and forty.
 */
export function directionSpread(dirs: Array<number | null>): number | null {
  const v = dirs.filter(isNum);
  if (v.length < 3) return null;
  const rad = Math.PI / 180;
  const x = v.reduce((s, d) => s + Math.cos(d * rad), 0) / v.length;
  const y = v.reduce((s, d) => s + Math.sin(d * rad), 0) / v.length;
  const r = Math.hypot(x, y); // 1 = perfectly aligned, 0 = evenly scattered
  return Math.sqrt(Math.max(0, -2 * Math.log(Math.max(1e-9, r)))) / rad;
}

/** The compass point the week's mean direction falls in, as an index into the locale's 8 names. */
export function meanDirectionIndex(dirs: Array<number | null>): number | null {
  const v = dirs.filter(isNum);
  if (v.length < 3) return null;
  const rad = Math.PI / 180;
  const x = v.reduce((s, d) => s + Math.cos(d * rad), 0);
  const y = v.reduce((s, d) => s + Math.sin(d * rad), 0);
  const deg = (Math.atan2(y, x) / rad + 360) % 360;
  return Math.round(deg / 45) % 8;
}

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function windSiteFacts(lang: PageLang, s: WindSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const d = WIND_SITE_FACT_DATA[lang];
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const m = (v: number) => `${n(Math.round(v))} m`;
  // ru/uk/bg write the speed unit in Cyrillic in their prose; this has to match it.
  const kmh = (v: number) => `${n(Math.round(v))} ${speedUnit("metric", lang)}`;
  // 28 of the 34 set a no-break space before the percent sign, six set none. See units.
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);
  const out: Fact[] = [];
  const push = (kind: WindFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // ── profile: the shear between 10 m and the hub
  if (isNum(s.hubWindKmh) && isNum(s.surfaceWindKmh) && s.surfaceWindKmh > 2) {
    const ratio = s.hubWindKmh / s.surfaceWindKmh;
    // The cube law is the whole point of a hub: power goes with the CUBE of speed, so a wind
    // 1.6x faster carries 4.1x the energy. The raw two readings belong to the FAQ answer about
    // height (windenergy.faqA2Site) — saying them twice on one page is the mistake the
    // comparison view was fixed for.
    const vars = {
      city: s.name, hub: kmh(s.hubWindKmh), surface: kmh(s.surfaceWindKmh),
      height: m(s.hubHeightM), ratio: n(ratio, 1), cube: n(ratio ** 3, 1),
    };
    if (ratio >= SHEAR_STRONG) push("shearStrong", Math.min(1, (ratio - SHEAR_STRONG) / 1.2 + 0.4), vars);
    else if (ratio <= SHEAR_WEAK) push("shearWeak", Math.min(1, (SHEAR_WEAK - ratio) / 0.3 + 0.4), vars);
  }

  // ── site: elevation, the one number here that never changes
  if (isNum(s.elevationM)) {
    const vars = { city: s.name, elev: m(s.elevationM), height: m(s.hubHeightM) };
    if (s.elevationM >= ELEVATION_HIGH_M) push("elevationHigh", Math.min(1, s.elevationM / 2500), vars);
    else if (s.elevationM <= ELEVATION_LOW_M) push("elevationLow", 0.45, vars);
  }

  // ── direction: one wind, or several
  const spread = directionSpread(s.dayDirections);
  const idx = meanDirectionIndex(s.dayDirections);
  if (spread != null && idx != null && d?.compass) {
    const vars = { city: s.name, dir: d.compass[idx] ?? "", spread: n(Math.round(spread)) };
    if (spread <= 35) push("oneDirection", Math.min(1, (35 - spread) / 35 + 0.4), vars);
    else if (spread >= 75) push("shiftingDirections", Math.min(1, (spread - 75) / 60 + 0.4), vars);
  }

  // ── outlook: how far the week swings
  const caps = s.dayCapacity.filter(isNum);
  if (caps.length >= 4) {
    const hi = Math.max(...caps);
    const lo = Math.min(...caps);
    const vars = { city: s.name, hi: pct(hi), lo: pct(lo), days: n(caps.length) };
    if (hi - lo >= 0.3) push("swingyWeek", Math.min(1, (hi - lo) / 0.6), vars);
    else if (hi - lo <= 0.12) push("steadyWeek", Math.min(1, (0.12 - (hi - lo)) / 0.12 * 0.6 + 0.3), vars);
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
export function windSiteParagraph(lang: PageLang, s: WindSite, limit = 3): string | null {
  const dict = WIND_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = windSiteFacts(lang, s).filter((f) => dict[f.kind]);
  if (facts.length === 0) return null;

  // Salience first; the site hash breaks ties so two equally striking facts do not both fall to
  // whichever the loop built first, and so the same place reads the same on every crawl.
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
  const glue = lang === "ja" || lang === "zh" ? "" : " ";
  return picked.map((f) => fill(dict[f.kind]!, f.vars, lang)).join(glue);
}
