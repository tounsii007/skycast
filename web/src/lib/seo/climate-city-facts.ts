// Derived per-city facts for /climate/<city>.
//
// WHY. Measured live on 29.08.2026 across 29 sitemap families, /climate carried a median pairwise
// overlap of 0.603 above its own chrome floor — the WORST ratio on the site, worse than any of the
// eight 60k verticals this campaign has already treated. The reason is visible in the source: the
// page is almost entirely numbers in tiles, and every sentence around them is the same sentence.
// Tenth engine, after compare, wind, farming, fire, heat-stress, nowcast, mountain, solar and uv.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here may repeat: twelve monthly temperature normals
// (as bars), the annual anomaly with its direction and the baseline label, the precipitation
// anomaly in percent, the wettest and driest month by name with their millimetres, the annual
// precipitation total, the warmest and coldest days on record with their dates and values, the
// warmest night, the threshold-day tiles (hot, summer, frost, tropical nights, ice) — and the
// warming trend's slope per decade, its total change, and its first and last year, which appear
// TWICE over between the trend panel and the FAQ.
//
// WHAT IS LEFT. The largest single omission is `degreeDaysNormal`: heating, cooling and growing
// degree days, averaged per year over the baseline, computed on every request and rendered
// nowhere. Alongside it: `biggestSwing` (the widest single-day range in the record), `coldestDay`
// (the lowest daily MAXIMUM — the day that never warmed up), `anomalyClass`, and `trend.r2`.
//
// THE TREND FAMILY READS r2 AND NOTHING ELSE. The slope and the total change are already on the
// page twice, so a sentence repeating either would be the duplication this file exists to remove,
// merely rephrased. How much of the year-to-year scatter the line actually explains is a different
// statement, and it is the one the page never makes — a place whose record is dominated by
// variability and a place whose record is dominated by trend can print the identical slope.
//
// WHY `load` DOES NOT FIRE FOR TEMPERATE EUROPE. A heating-degree-day rule of "cooling is
// negligible" is true for London, Dublin, Hamburg, Oslo, Warsaw and several hundred more at once —
// one sentence handed to a continent, which is the exact failure the campaign is undoing. The
// kinds therefore sit at the ends and in the genuinely two-season middle: deep winters (hdd ≥
// 4000), cooling-dominated climates (≥ 55 % of the load), and places carrying BOTH a real heating
// and a real cooling season. Temperate Europe stays silent here and is described by the other four
// families instead.
//
// `anomalyClass` IS DELIBERATELY UNUSED. It classifies the reference year against the baseline
// distribution, and the reference year is the same year for every city on Earth — in a warm year
// "much above" would fire for most of the pool simultaneously, which is the same continent-wide
// failure in a different coordinate.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { CLIMATE_CITY_FACT_DATA } from "./climate-city-facts-locales";

/** What the view already has in `clim` when it renders. */
export interface ClimateSite {
  name: string;
  /** Per-year averages over the baseline. Rendered nowhere. */
  degreeDaysNormal: { hdd: number; cdd: number; gdd: number };
  /** Twelve monthly precipitation normals; the view reads only the wettest and driest. */
  monthlyPrecipNormal: Array<number | null>;
  /** Widest single-day max−min range in the record. */
  biggestSwing: { value: number } | null;
  /** Lowest daily MAXIMUM in the record — the day that never warmed up. */
  coldestDay: { value: number } | null;
  /** Only `r2` is read; the slope and span are already on the page twice. */
  trend: { r2: number; firstYear: number; lastYear: number } | null;
}

export type ClimateFactKind =
  // load — the heating/cooling balance out of degreeDaysNormal, which the page never renders
  | "heatingDeep"
  | "coolingHeavy"
  | "bothLoads"
  // rainShape — how concentrated the year's rain is, beyond the wettest month the page prints
  | "rainConcentrated"
  | "rainEven"
  // swing — the widest single-day range in the record
  | "swingWide"
  | "swingNarrow"
  // capped — the coldest day's MAXIMUM, which is a different record from the coldest temperature
  | "cappedFreezing"
  | "cappedMild"
  // fit — how much of the year-to-year scatter the warming line explains
  | "fitClear"
  | "fitNoisy";

const FAMILY: Record<ClimateFactKind, "load" | "rainShape" | "swing" | "capped" | "fit"> = {
  heatingDeep: "load",
  coolingHeavy: "load",
  bothLoads: "load",
  rainConcentrated: "rainShape",
  rainEven: "rainShape",
  swingWide: "swing",
  swingNarrow: "swing",
  cappedFreezing: "capped",
  cappedMild: "capped",
  fitClear: "fit",
  fitNoisy: "fit",
};

export type ClimateCityFactDict = Partial<Record<ClimateFactKind, string>>;

interface Fact {
  kind: ClimateFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** Degree-day bases are DEFINED constants (HDD/CDD base 18 °C, GDD base 10 °C), not choices made
 *  here — the sentences name the base so the number is checkable rather than mysterious. */
const HDD_BASE = 18;

/** A deep winter, not merely a cold one. Moscow ~4700, Helsinki ~5000, Calgary ~5100 clear it;
 *  London ~2800 and Berlin ~3100 do not. */
const HDD_DEEP = 4000;
/** Cooling carrying the majority of the annual load: Phoenix ~0.71, Bangkok ~0.99, Dubai ~0.85. */
const COOL_SHARE_HEAVY = 0.55;
/** BOTH seasons real. Beijing (~2700/~700), Chicago, Milan and Tokyo qualify; a place with a token
 *  fortnight of either does not. */
const HDD_BOTH = 1200;
const CDD_BOTH = 400;

/** Share of the annual total falling in the wettest three consecutive months. An even year sits
 *  near 3/12 = 25 %; a monsoon or a dry-summer Mediterranean climate runs far past it. */
const WET_QUARTER_HIGH = 0.45;
const WET_QUARTER_LOW = 0.3;

/** Widest single-day range in the record. Continental interiors and deserts reach the mid-twenties;
 *  maritime and tropical sites rarely pass the low teens. */
const SWING_WIDE_C = 24;
const SWING_NARROW_C = 13;

/** The coldest day's MAXIMUM. Below zero means a full day that never thawed. */
const CAPPED_MILD_C = 15;

/** How much of the annual scatter the warming line explains. */
const R2_CLEAR = 0.45;
const R2_NOISY = 0.1;
/** A short record cannot distinguish a noisy trend from no trend, so `fit` stays silent under it. */
const MIN_TREND_YEARS = 20;

/**
 * THE PARAGRAPH IS OFF, and this flag is the only thing keeping it off. Remove it when — and only
 * when — the sentences below have been rewritten and re-verified.
 *
 * On 29.08.2026 the English copy of this engine was adversarially fact-checked by two independent
 * reviewers, after it had already been committed and translated into 34 languages. Of eleven kinds,
 * ONE passed both cleanly. Nine were called wrong, most of them by both reviewers independently:
 *
 *   heatingDeep    — described degree days as a DURATION ("how long the heating season runs"). They
 *                    are an integral of depth AND duration: a short ferocious winter and a long cool
 *                    one reach the same total, so the number cannot say how long anything ran.
 *   coolingHeavy   — "the demanding months are the bright ones" is false across the equatorial belt,
 *                    which is most of what a 0.55 cooling share selects; day length there varies by
 *                    minutes and there is no dark half of the year to reverse.
 *   bothLoads      — called 18 °C a "comfort base". It is the building BALANCE POINT; indoor comfort
 *                    sits at 20-22 °C and the gap is what internal and solar gains supply.
 *   rainEven       — the statistic is a MAXIMUM over twelve three-month windows, so it bounds the wet
 *                    end only. A bimodal tropical year (Nairobi, Kampala) scores LOW precisely
 *                    because no three months line up — while having two real dry seasons. The
 *                    sentence tells those cities they have none.
 *   swingWide      — hung a radiative dry-air mechanism on an EXTREME-VALUE statistic. The widest
 *                    day in a multi-decade record is usually an air-mass change within the day, not
 *                    the ordinary diurnal range stretched. It also had the sequence wrong: the
 *                    minimum is at dawn and the maximum mid-afternoon, so the post-sunset cooling it
 *                    describes belongs to the NEXT day's range.
 *   swingNarrow    — "a nearby sea stores the day's heat and returns it overnight". The ocean mixed
 *                    layer moves 0.1-0.5 K between dawn and dusk; there is no diurnal charge and
 *                    discharge. The sea pins the air near a fixed value and vapour radiates longwave
 *                    back down — a radiative mechanism, not a storage one.
 *   cappedFreezing — claimed one all-time extreme "decides whether snow lies or melts". Snow
 *                    persistence follows the ICE-DAY COUNT, which this page already tiles.
 *   cappedMild     — mislabelled the statistic on a page that prints the real one.
 *   fitClear       — overstated what an R² of that size means for a single site.
 *
 * The failures share one shape, and it is the same one that made three attempts at a ski lead fail
 * in a row: a mechanism attached to a quantity it does not govern. Getting the arithmetic right and
 * the physics wrong produces text that reads authoritative and is not.
 *
 * Nothing here is deployed — live is 1.23.68 — so this flag is a guard against a deploy landing
 * before the rewrite, not a rollback of anything users have seen.
 */
export const COPY_UNDER_REVISION = true;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * The share of the annual precipitation total falling in the wettest three CONSECUTIVE months,
 * wrapping December into January — a rainy season that straddles the year boundary is a season, and
 * a window that stopped at the array's end would score it as an even climate.
 */
export function wettestQuarterShare(monthly: Array<number | null>): { share: number; total: number } | null {
  if (monthly.length !== 12) return null;
  const m = monthly.map((v) => (isNum(v) && v >= 0 ? v : null));
  if (m.some((v) => v == null)) return null;
  const vals = m as number[];
  const total = vals.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let best = 0;
  for (let i = 0; i < 12; i++) {
    const sum = vals[i % 12] + vals[(i + 1) % 12] + vals[(i + 2) % 12];
    if (sum > best) best = sum;
  }
  return { share: best / total, total };
}

/** Every fact this city's data supports, with its salience. Exported for the tests. */
export function climateCityFacts(lang: PageLang, s: ClimateSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  /** The house rule is a NO-BREAK space between a number and its unit, written by the engine so
   *  the 34 sentence templates never have to carry it. Written as an ESCAPE: a literal no-break
   *  space is invisible in review, and this codebase has had it silently reintroduced before. */
  const deg = (v: number, digits = 0) => `${n(v, digits)}\u00a0°C`;
  /** Six languages set the percent sign tight (en, ja, ko, zh, ar, fa) and twenty-eight protect a
   *  space before it. That belongs to a formatter, not to 34 hand-written sentences each having to
   *  remember it — so the templates receive a finished string and write only `{share}`. */
  const pct = (v: number) => fmtPercent(Math.round(v), tag);

  const out: Fact[] = [];
  const push = (kind: ClimateFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // ── load: the heating/cooling balance, computed on every request and rendered nowhere
  const dd = s.degreeDaysNormal;
  if (dd && isNum(dd.hdd) && isNum(dd.cdd) && dd.hdd + dd.cdd > 0) {
    const coolShare = dd.cdd / (dd.hdd + dd.cdd);
    const vars = {
      city: s.name,
      hdd: n(Math.round(dd.hdd)),
      cdd: n(Math.round(dd.cdd)),
      base: deg(HDD_BASE),
      // Clamped to 99, and only where a heating side genuinely exists. Bangkok's split is 3,200 to
      // 5 — a share of 99.84 %, which rounds to 100 and makes the sentence contradict itself in the
      // next clause: if cooling were the whole load there would be no heating figure to name beside
      // it. Found by reading the RENDERED paragraph; no assertion about which kinds fire could have
      // caught it, because the kind is correct and only its number reads wrong.
      share: pct(dd.hdd >= 1 ? Math.min(99, coolShare * 100) : coolShare * 100),
    };
    if (coolShare >= COOL_SHARE_HEAVY) {
      push("coolingHeavy", Math.min(1, (coolShare - COOL_SHARE_HEAVY) / 0.35 + 0.45), vars);
    } else if (dd.hdd >= HDD_DEEP) {
      push("heatingDeep", Math.min(1, (dd.hdd - HDD_DEEP) / 2200 + 0.45), vars);
    } else if (dd.hdd >= HDD_BOTH && dd.cdd >= CDD_BOTH) {
      // Salience rises with the SMALLER of the two loads: a place needing both in earnest is more
      // remarkable than one with a large heating season and a barely-qualifying cooling one.
      push("bothLoads", Math.min(1, (Math.min(dd.cdd / CDD_BOTH, dd.hdd / HDD_BOTH) - 1) / 2 + 0.4), vars);
    }
  }

  // ── rainShape: how concentrated the year is. The page names the wettest month; it never says
  //    what fraction of the year arrives around it.
  const wq = wettestQuarterShare(s.monthlyPrecipNormal);
  if (wq) {
    const vars = { city: s.name, share: pct(wq.share * 100) };
    if (wq.share >= WET_QUARTER_HIGH) push("rainConcentrated", Math.min(1, (wq.share - WET_QUARTER_HIGH) / 0.3 + 0.45), vars);
    else if (wq.share <= WET_QUARTER_LOW) push("rainEven", Math.min(1, (WET_QUARTER_LOW - wq.share) / 0.06 + 0.35), vars);
  }

  // ── swing: the widest single-day range. The page prints the warmest and coldest days; the day
  //    that did BOTH is a separate record and appears nowhere.
  if (s.biggestSwing && isNum(s.biggestSwing.value)) {
    const v = s.biggestSwing.value;
    const vars = { city: s.name, swing: deg(v, 1) };
    if (v >= SWING_WIDE_C) push("swingWide", Math.min(1, (v - SWING_WIDE_C) / 12 + 0.45), vars);
    else if (v <= SWING_NARROW_C) push("swingNarrow", Math.min(1, (SWING_NARROW_C - v) / 5 + 0.4), vars);
  }

  // ── capped: the coldest day's MAXIMUM. Not the coldest temperature — the coldest CEILING.
  if (s.coldestDay && isNum(s.coldestDay.value)) {
    const v = s.coldestDay.value;
    const vars = { city: s.name, cap: deg(v, 1) };
    if (v < 0) push("cappedFreezing", Math.min(1, Math.abs(v) / 12 + 0.4), vars);
    else if (v >= CAPPED_MILD_C) push("cappedMild", Math.min(1, (v - CAPPED_MILD_C) / 10 + 0.4), vars);
  }

  // ── fit: r2 only. The slope is on the page twice already.
  const t = s.trend;
  if (t && isNum(t.r2) && t.lastYear - t.firstYear >= MIN_TREND_YEARS) {
    const vars = { city: s.name, r2: n(t.r2, 2), years: n(t.lastYear - t.firstYear) };
    if (t.r2 >= R2_CLEAR) push("fitClear", Math.min(1, (t.r2 - R2_CLEAR) / 0.35 + 0.4), vars);
    else if (t.r2 <= R2_NOISY) push("fitNoisy", Math.min(1, (R2_NOISY - t.r2) / R2_NOISY / 2 + 0.4), vars);
  }

  return out;
}

const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * The city paragraph: the `limit` most telling facts about THIS city, at most one per family, or
 * null when the language has no copy yet or the data supports nothing worth saying.
 */
export function climateCityParagraph(lang: PageLang, s: ClimateSite, limit = 3): string | null {
  if (COPY_UNDER_REVISION) return null;
  const dict = CLIMATE_CITY_FACT_DATA[lang];
  if (!dict) return null;
  const facts = climateCityFacts(lang, s).filter((f) => dict[f.kind]);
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

  return picked.map((f) => fill(dict[f.kind] as string, f.vars)).join(" ");
}
