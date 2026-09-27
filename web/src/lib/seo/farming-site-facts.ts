// Derived per-site facts for /farming-weather/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /farming-weather was the second
// worst of the large verticals: a median pairwise overlap of 0.767 after masking the city name
// and every digit, against a chrome-only floor of 0.302 for a page of its length. 548 of its 696
// text shingles occur on 95 % or more of the other pages in the family. The pool is 60,000
// canonical URLs, ~2 M pages with the language twins.
//
// The comparison pages and the wind pages had the same shape and were fixed the same way
// (compare-climate-facts.ts, wind-site-facts.ts): stop rotating templates, start DERIVING facts
// from data the page already loads, and let the variation come from WHICH fact is worth saying
// about this place.
//
// WHAT A FARMING PAGE HAS THAT IS ABOUT THE SITE — and is not already on the screen:
//   * the soil-temperature GRADIENT between 18 cm and 54 cm. Both readings are drawn as bars;
//     their difference is not. It is the seasonal heat front moving through the column, and it
//     points down in spring and up in autumn.
//   * WHERE in the profile the water sits — the deep band against the seedbed. The five band
//     readings are all on the page; the contrast between them is not, and it is the one thing
//     the surface tile systematically misrepresents.
//   * HOW MUCH the 81 cm column holds, in millimetres. Five volumetric fractions are shown;
//     their sum is not.
//   * the week's growing degree days. tMax appears nowhere on the page and tMin only as the
//     frost minimum.
//   * HOW the week delivers its rain — one downpour or seven grey days. The totals are on the
//     page three times over; the distribution is not.
//
// THE ET0 LOCK. The 7-day water balance, the ET0 sum and the rain sum appear THREE times on this
// page already (hero summary, balanceNote, farming.faqA2Site). No family here touches ET0, not
// even as a denominator. The tempting figure — "stored water divided by mean daily demand = N
// days of buffer" — would be the best number on the page and is deliberately absent, because it
// would reopen ET0. Anyone adding it later must change faqA2Site FIRST, not afterwards.
//
// THE TIME-OF-DAY LOCK. The 0 cm soil temperature swings 10–20 °C over a day and the 0–1 cm
// moisture band dries out in an hour of sun. Neither enters any calculation here: the gradient is
// measured at 18 cm against 54 cm, the moisture contrast at 3–9 cm against 27–81 cm. That is what
// makes these facts say the same thing at 03:00 as at 15:00, and therefore the same thing between
// two crawls. `nowIndex` in farming-server.ts falls back to index 0 when `current.time` is
// missing, which makes the "now" hour the MIDNIGHT hour — a second, independent reason why only
// damped depths may be used.
//
// HONESTY ABOUT LIVE VALUES. The soil profile and the outlook are read from a model, so the
// NUMBERS change between crawls. What does not change is which fact the site makes salient — a
// site whose subsoil is the heat store reads that way all autumn — and that is what makes the
// paragraph differ from its neighbours rather than from itself. Every sentence is phrased so a
// reader is told what it is: a reading over the forecast period, not a constant.
import { BCP47, type PageLang } from "./i18n-seo";
import { dtf } from "@/lib/intl-cache";
import { latinNumber } from "./latin-number";
import { fmtPercent } from "@/lib/units";
import { stableHash } from "./stable-hash";
import { FARMING_SITE_FACT_DATA } from "./farming-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. Metric units, as farming-server.ts supplies them. */
export interface FarmingSite {
  name: string;
  /** Soil-temperature profile at 0 / 6 / 18 / 54 cm, "now". */
  soilTemps: Array<{ depthCm: number; tempC: number | null }>;
  /** Soil-moisture profile over 0–1 / 1–3 / 3–9 / 9–27 / 27–81 cm, "now", m³/m³. */
  soilMoisture: Array<{ topCm: number; bottomCm: number; value: number | null }>;
  /** The outlook days. `date` is the ISO day the model labels it with. */
  days: Array<{ date: string; precipSum: number | null; tMax: number | null; tMin: number | null }>;
}

export type FarmingFactKind =
  | "soilWarmingDown"
  | "soilWarmStoreBelow"
  | "dryTopChargedStore"
  | "wetTopDryStore"
  | "columnCharged"
  | "columnDrawnDown"
  | "thermalTimeFast"
  | "thermalTimeStalled"
  | "rainInOneGo"
  | "rainEveryDay";

/** One fact per family, so the paragraph cannot say the same thing twice in two ways. */
const FAMILY: Record<FarmingFactKind, "profile" | "reservoir" | "storage" | "season" | "rhythm"> = {
  soilWarmingDown: "profile",
  soilWarmStoreBelow: "profile",
  dryTopChargedStore: "reservoir",
  wetTopDryStore: "reservoir",
  columnCharged: "storage",
  columnDrawnDown: "storage",
  thermalTimeFast: "season",
  thermalTimeStalled: "season",
  rainInOneGo: "rhythm",
  rainEveryDay: "rhythm",
};

export type FarmingSiteFactDict = Partial<Record<FarmingFactKind, string>>;

interface Fact {
  kind: FarmingFactKind;
  /** 0–1: how far this site is from unremarkable on this measure. */
  salience: number;
  vars: Record<string, string>;
}

/** Below this the sign of the 18/54 cm difference is inside the model's own layer interpolation
 *  plus the residual daily wave at 18 cm — it would be a guess, not a season. */
const SOIL_GRADIENT_MIN_C = 1.5;
/** A strong mid-latitude spring reaches +5 to +7 °C between 18 and 54 cm, a strong autumn the
 *  mirror image. 6 puts full scale exactly there. */
const SOIL_GRADIENT_SPAN_C = 6;

/** 0.06 m³/m³ across the 54 cm deep band is ~32 mm of water — about a week of crop demand, so an
 *  agronomically visible quantity. Below it, neighbouring model bands differ by that much anyway. */
const MOISTURE_CONTRAST_MIN = 0.06;
const MOISTURE_CONTRAST_SPAN = 0.14;

/** The saturation convention the page already commits to in farming.moistureScaleNote. Not a
 *  number invented here. */
const SATURATION_VWC = 0.45;
/** Field capacity of a mineral soil is ~0.55–0.70 of saturation, so 0.60 is "at or above field
 *  capacity" — the drainage and trafficability line. */
const COLUMN_FULL = 0.6;
/** The permanent wilting point of a loam is ~0.25–0.30 of saturation, so 0.32 is "on the way
 *  there". Both thresholds are the page's own 0.45 convention read at its two ends. */
const COLUMN_LOW = 0.32;

/** The standard base for warm-season crops. Named IN the sentence, so it is a disclosed
 *  convention rather than a hidden one — farming.faqA3 already says crop-specific bases vary. */
const GDD_BASE_C = 10;
/** ≥ 10 °C·d per day means a daily mean ≥ 20 °C: an unambiguous full-growth week. */
const GDD_FAST = 10;
/** ≤ 1.5 °C·d per day means a daily mean ≤ 11.5 °C: below the base on most days. The band
 *  between is the shoulder season, and it stays silent because it is not worth telling. */
const GDD_STALLED = 1.5;

/** With seven days an even split gives 0.14 each; at 0.60 one day carries more than the other
 *  six together. */
const RAIN_CONCENTRATED = 0.6;
/** Below this total, a share of the week's rain is arithmetic about nothing. */
const RAIN_MIN_TOTAL_MM = 5;
/** 1 mm is the line under which a canopy dries out again over the day; calling less than that
 *  "wet" would be a fib. */
const WET_DAY_MM = 1;
/** 0.1 mm is effectively zero in the model. */
const DRY_DAY_MM = 0.2;
const RAIN_EVERY_DAY_MIN = 5;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** The seasonal heat gradient inside the soil: 18 cm minus 54 cm, °C. Positive in spring (warmth
 *  running down), negative in autumn (the subsoil holding what the surface has lost). Null when
 *  either depth is missing — `hasFarmingData` only guarantees three layers in total, not these. */
export function soilGradientC(layers: FarmingSite["soilTemps"]): number | null {
  const at = (cm: number) => layers.find((l) => l.depthCm === cm)?.tempC;
  const t18 = at(18);
  const t54 = at(54);
  return isNum(t18) && isNum(t54) ? t18 - t54 : null;
}

/** Deep band minus seedbed, m³/m³. Positive means a dry crust over a charged store. */
export function moistureContrast(bands: FarmingSite["soilMoisture"]): number | null {
  const at = (top: number, bottom: number) => bands.find((b) => b.topCm === top && b.bottomCm === bottom)?.value;
  const seedbed = at(3, 9);
  const deep = at(27, 81);
  return isNum(seedbed) && isNum(deep) ? deep - seedbed : null;
}

/** Water held in the profile, in millimetres, and how full that is against the page's own
 *  saturation convention.
 *
 *  Requires the 9–27 and 27–81 bands: together they are 72 of the 81 cm. Without them the sum is
 *  not the profile, it is its crust — and a "stored water" figure that silently means the top
 *  9 cm would be worse than saying nothing. */
export function columnWater(bands: FarmingSite["soilMoisture"]): { storedMm: number; fill: number } | null {
  const has = (top: number, bottom: number) => isNum(bands.find((b) => b.topCm === top && b.bottomCm === bottom)?.value);
  if (!has(9, 27) || !has(27, 81)) return null;

  let storedMm = 0;
  let capacityMm = 0;
  for (const b of bands) {
    if (!isNum(b.value)) continue;
    const thicknessCm = b.bottomCm - b.topCm;
    if (thicknessCm <= 0) continue;
    storedMm += b.value * thicknessCm * 10; // m³/m³ × cm × 10 = mm
    capacityMm += SATURATION_VWC * thicknessCm * 10;
  }
  if (capacityMm <= 0) return null;
  return { storedMm, fill: storedMm / capacityMm };
}

/** Growing degree days over the outlook, above the 10 °C base, and the count of days that
 *  actually carried both readings — never assume seven: the query asks for seven, `hasFarmingData`
 *  admits three, and single days can be null. A sentence that says "the week" about four days is
 *  a small lie that costs nothing to avoid. */
export function growingDegreeDays(days: FarmingSite["days"]): { gdd: number; days: number; perDay: number } | null {
  let gdd = 0;
  let n = 0;
  for (const d of days) {
    if (!isNum(d.tMax) || !isNum(d.tMin)) continue;
    gdd += Math.max(0, (d.tMax + d.tMin) / 2 - GDD_BASE_C);
    n++;
  }
  return n >= 3 ? { gdd, days: n, perDay: gdd / n } : null;
}

/** How the outlook delivers its rain: the total, how many days are wet, how many are dry, the
 *  largest single day's share, and which day that is. */
export function rainRhythm(days: FarmingSite["days"]): {
  total: number;
  wetDays: number;
  dryDays: number;
  topShare: number;
  topDate: string;
  days: number;
} | null {
  const withRain = days.filter((d) => isNum(d.precipSum));
  if (withRain.length < RAIN_EVERY_DAY_MIN) return null;
  let total = 0;
  let wetDays = 0;
  let dryDays = 0;
  let top = withRain[0];
  for (const d of withRain) {
    const mm = d.precipSum as number;
    total += mm;
    if (mm >= WET_DAY_MM) wetDays++;
    if (mm < DRY_DAY_MM) dryDays++;
    if (mm > (top.precipSum as number)) top = d;
  }
  return {
    total,
    wetDays,
    dryDays,
    topShare: total > 0 ? (top.precipSum as number) / total : 0,
    topDate: top.date,
    days: withRain.length,
  };
}

/** The weekday a date falls on, written out in the page's language.
 *
 *  Noon, deliberately: an ISO date parsed as UTC midnight lands on the previous day for anyone
 *  west of Greenwich once a formatter applies a zone, and this string is the only part of the
 *  paragraph a reader could check against the bar chart beside it. */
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
export function farmingSiteFacts(lang: PageLang, s: FarmingSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  // The no-break space belongs to the VALUE, not to the sentence template — that way a translator
  // never has to remember it, and typography.guard.test.ts stays happy in all 34 languages.
  const degC = (v: number) => `${n(v, 1)}\u00a0°C`;
  const mm = (v: number) => `${n(Math.round(v))}\u00a0mm`;
  // 28 of the 34 set a no-break space before the percent sign, six set none. See lib/units.
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);

  const out: Fact[] = [];
  const push = (kind: FarmingFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  // ── profile: the seasonal heat front between 18 cm and 54 cm
  const dT = soilGradientC(s.soilTemps);
  if (dT != null && Math.abs(dT) >= SOIL_GRADIENT_MIN_C) {
    const vars = { city: s.name, gap: degC(Math.abs(dT)) };
    const salience = Math.min(1, (Math.abs(dT) - SOIL_GRADIENT_MIN_C) / SOIL_GRADIENT_SPAN_C + 0.35);
    push(dT > 0 ? "soilWarmingDown" : "soilWarmStoreBelow", salience, vars);
  }

  // ── reservoir: where in the profile the water actually sits
  const dTheta = moistureContrast(s.soilMoisture);
  if (dTheta != null && Math.abs(dTheta) >= MOISTURE_CONTRAST_MIN) {
    const vars = {
      city: s.name,
      // The contrast expressed as water rather than as a fraction: |Δθ| over the 54 cm deep band.
      extra: mm(Math.abs(dTheta) * (81 - 27) * 10),
    };
    const salience = Math.min(1, (Math.abs(dTheta) - MOISTURE_CONTRAST_MIN) / MOISTURE_CONTRAST_SPAN + 0.35);
    push(dTheta > 0 ? "dryTopChargedStore" : "wetTopDryStore", salience, vars);
  }

  // ── storage: how much the whole 81 cm column is carrying
  const column = columnWater(s.soilMoisture);
  if (column) {
    const vars = { city: s.name, stored: mm(column.storedMm), full: pct(column.fill) };
    if (column.fill >= COLUMN_FULL) {
      push("columnCharged", Math.min(1, (column.fill - COLUMN_FULL) / 0.3 + 0.35), vars);
    } else if (column.fill <= COLUMN_LOW) {
      push("columnDrawnDown", Math.min(1, (COLUMN_LOW - column.fill) / 0.25 + 0.35), vars);
    }
  }

  // ── season: warmth accumulated over the outlook
  const heat = growingDegreeDays(s.days);
  if (heat) {
    const vars = {
      city: s.name,
      gdd: n(Math.round(heat.gdd)),
      days: n(heat.days),
      // No decimal: the base is a round convention, not a reading, and "10.0 °C base" reads like
      // a measurement someone took.
      base: `${n(GDD_BASE_C)} °C`,
    };
    if (heat.perDay >= GDD_FAST) {
      push("thermalTimeFast", Math.min(1, (heat.perDay - GDD_FAST) / 8 + 0.35), vars);
    } else if (heat.perDay <= GDD_STALLED) {
      push("thermalTimeStalled", Math.min(1, ((GDD_STALLED - heat.perDay) / GDD_STALLED) * 0.5 + 0.4), vars);
    }
  }

  // ── rhythm: one downpour, or rain every day
  const rain = rainRhythm(s.days);
  if (rain) {
    if (rain.topShare >= RAIN_CONCENTRATED && rain.total >= RAIN_MIN_TOTAL_MM) {
      const weekday = weekdayName(tag, rain.topDate);
      if (weekday) {
        push("rainInOneGo", Math.min(1, (rain.topShare - RAIN_CONCENTRATED) / 0.4 + 0.35), {
          city: s.name,
          share: pct(rain.topShare),
          weekday,
          dry: n(rain.dryDays),
        });
      }
    } else if (rain.wetDays >= RAIN_EVERY_DAY_MIN) {
      push("rainEveryDay", Math.min(1, (rain.wetDays - 4) / 3 + 0.4), {
        city: s.name,
        wet: n(rain.wetDays),
        days: n(rain.days),
      });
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
export function farmingSiteParagraph(lang: PageLang, s: FarmingSite, limit = 3): string | null {
  const dict = FARMING_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = farmingSiteFacts(lang, s).filter((f) => dict[f.kind]);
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

  return picked.map((f) => fill(dict[f.kind] as string, f.vars, lang)).join(" ");
}
