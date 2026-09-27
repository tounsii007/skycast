// Derived per-site facts for /heat-stress/<country>/<city>.
//
// WHY. Measured live on 29.08.2026 across 30 sitemap families, /heat-stress sat at a median
// pairwise overlap of 0.720 after masking the city name and every digit, against a chrome-only
// floor of 0.283 — a gap of 0.437 over 60,000 canonical URLs, ~2 M pages with the language twins.
// 556 of its 733 text shingles occur on 95 % or more of its siblings. Fourth engine after
// compare, wind, farming and fire; same construction.
//
// TWO FAQ COLLISIONS SHAPE THIS WHOLE FILE, and they are the reason the obvious facts are absent.
//
//   `heatstress.faqA2Site` already prints the 24-hour PEAK wet-bulb temperature and its distance
//   from 35 °C. That burns every additive derivation of it — including the plausible-looking
//   "distance to the level-1 threshold of 23 °C", which is just (35 − gap) − 23 and reads as a
//   repetition. So no family here touches the wet-bulb PEAK: `moisture` takes the mean
//   depression, `phase` takes only the CLOCK TIME of the maximum.
//
//   `heatstress.faqA3Site` already prints a level name together with the number of hours spent on
//   it. The `night` family must not rebuild that pair: it carries the day-night SWING in kelvin
//   and the hour of the minimum, and never names a level.
//
// WHAT THE PAGE ALREADY SHOWS, and no sentence here repeats: the current level name, the apparent
// temperature now, the peak apparent temperature, the air temperature, the wet-bulb now, the
// humidity, the wind, the five daily apparent maxima, and the per-level advice paragraph.
//
// FIVE FAMILIES, and three of them deliberately carry NO temperature threshold. `wetBulbC` is the
// one field with a real failure rate — Open-Meteo does not serve wet_bulb_temperature_2m from
// every model domain — and when it drops out it takes `moisture` AND `phase` with it, regionally
// rather than at random. `night`, `outlook` and `sky` are built on apparentC, days[] and
// weatherCode so they carry the page alone, and so the cold half of the pool gets a paragraph
// too: "what the day builds, the night takes back" is as true at 5 °C as at 40 °C.
//
// HONESTY. The window starts at `nowIndex`, so the day/night split moves with the crawl hour and
// ISR revalidates a few times a day. Every sentence therefore says what it is — "over the next 24
// hours", "across the forecast days" — never a constant.
import { BCP47, type PageLang } from "./i18n-seo";
import { dtf } from "@/lib/intl-cache";
import { latinNumber } from "./latin-number";
import { fmtPercent, fmtClock } from "@/lib/units";
import { inlineCondition } from "@/lib/weather-codes";
import { stableHash } from "./stable-hash";
import { HEATSTRESS_SITE_FACT_DATA } from "./heatstress-site-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** What the view already has when it renders. */
export interface HeatStressSite {
  name: string;
  hours: Array<{
    time: string;
    tempC: number | null;
    apparentC: number | null;
    wetBulbC: number | null;
    isDay: boolean;
    weatherCode: number | null;
    level: number;
  }>;
  days: Array<{ date: string; apparentMaxC: number | null }>;
  nowIndex: number;
}

export type HeatStressFactKind =
  // moisture — how much evaporative room the air still leaves the body
  | "humidLoadSaturated"
  | "humidLoad"
  | "dryHeat"
  | "dryHeatDesert"
  // night — whether the night gives the body its unloading window
  | "nightHolds"
  | "nightReleases"
  // phase — WHEN the muggiest hour falls, not how high it climbs
  | "moistureLeads"
  | "moistureTrails"
  // outlook — whether the forecast days resemble each other
  | "peakDayAhead"
  | "flatSpell"
  // sky — the radiative load no curve on the page shows
  | "clearLoad"
  | "cloudShield";

const FAMILY: Record<HeatStressFactKind, "moisture" | "night" | "phase" | "outlook" | "sky"> = {
  humidLoadSaturated: "moisture",
  humidLoad: "moisture",
  dryHeat: "moisture",
  dryHeatDesert: "moisture",
  nightHolds: "night",
  nightReleases: "night",
  moistureLeads: "phase",
  moistureTrails: "phase",
  peakDayAhead: "outlook",
  flatSpell: "outlook",
  clearLoad: "sky",
  cloudShield: "sky",
};

export type HeatStressSiteFactDict = Partial<Record<HeatStressFactKind, string>>;

interface Fact {
  kind: HeatStressFactKind;
  salience: number;
  vars: Record<string, string>;
}

/** Below this daily high the depression sentence is absurd rather than wrong: a cold, damp
 *  Reykjavík in January reads 1.5 K and would be told "the air can barely take up sweat" at 3 °C.
 *  The single most important guard in this file. */
const HEAT_GATE_C = 20;
/** Sweat has essentially no room left; a fan only moves hot air. */
const DEPRESSION_HUMID = 4;
/** Evaporation still recovers roughly a third of the air temperature — a wet cloth, a swamp
 *  cooler and shade all work. The global land median of the daytime depression is 6–8 K, so the
 *  4–9 K middle is genuinely unremarkable and stays silent. */
const DEPRESSION_DRY = 9;

/** Maritime damping: islands, coasts and the humid tropics sit below this. */
const SWING_FLAT_K = 5;
/** The top quarter of land diurnal ranges — deserts, plateaus, continental interiors run 15–25 K. */
const SWING_WIDE_K = 12;
/** The classic tropical-night shape: the nightly unloading window is missing, which is what
 *  carries heat mortality statistically. */
const TROPICAL_NIGHT_HOURS = 3;

/** The series is hourly and the models' own timing error is 1–2 h, so a smaller offset is not a
 *  signal. */
const PHASE_MIN_LAG_H = 3;
/** Below these amplitudes the argmax picks noise rather than a diurnal cycle. */
const PHASE_MIN_TEMP_RANGE_K = 3;
const PHASE_MIN_WETBULB_RANGE_K = 1.5;

/** About one full step of the apparent-temperature ladder (27/32/38/41 °C), so the window
 *  actually crosses a level boundary and the advice changes. */
const SPREAD_PEAK_K = 6;
/** Inside the model's own day-to-day scatter: the days are genuinely indistinguishable. */
const SPREAD_FLAT_K = 2.5;

/** A clear majority of the coming daylight hours. Below it the day is mixed and there is nothing
 *  to say. */
const SKY_SHARE = 0.6;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** The 24 hours the chart draws, from the current hour. */
function window24(s: HeatStressSite): HeatStressSite["hours"] {
  const from = Math.max(0, s.nowIndex);
  return s.hours.slice(from, from + 24);
}

/** Mean psychrometric depression over the daylight hours, kelvin — the room sweat still has.
 *  Exported for the tests. */
export function meanDepressionK(hours: HeatStressSite["hours"]): number | null {
  const pairs = hours.filter((h) => isNum(h.tempC) && isNum(h.wetBulbC));
  if (pairs.length < 6) return null;
  return mean(pairs.map((h) => (h.tempC as number) - (h.wetBulbC as number)));
}

/** Hour index of the maximum of a series, or null when the series is too flat to have one. */
function argmaxIfSwinging(values: Array<number | null>, minRange: number): number | null {
  const finite = values.map((v, i) => ({ v, i })).filter((x): x is { v: number; i: number } => isNum(x.v));
  if (finite.length < 10) return null;
  const hi = Math.max(...finite.map((x) => x.v));
  const lo = Math.min(...finite.map((x) => x.v));
  if (hi - lo < minRange) return null;
  return finite.find((x) => x.v === hi)!.i;
}

/** Every fact this site's data supports, with its salience. Exported for the tests. */
export function heatStressSiteFacts(lang: PageLang, s: HeatStressSite): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  const k = (v: number) => `${n(v, 1)}\u00a0K`;
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);

  const out: Fact[] = [];
  const push = (kind: HeatStressFactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  const win = window24(s);
  if (win.length < 6) return out;
  const dayH = win.filter((h) => h.isDay);
  const nightH = win.filter((h) => !h.isDay);
  // Inside the polar circles the isDay split vanishes: everything is day or everything is night.
  // The fallback keeps moisture and sky alive there, and their sentences say "in the window"
  // rather than "in the daylight hours" so the wording stays true.
  const base = dayH.length >= 6 ? dayH : win;

  // ── moisture: the evaporative room, as the MEAN depression rather than the wet-bulb peak
  const dep = meanDepressionK(base);
  const dayHighApp = Math.max(...base.map((h) => h.apparentC).filter(isNum), -Infinity);
  if (dep != null && Number.isFinite(dayHighApp) && dayHighApp >= HEAT_GATE_C) {
    const vars = { city: s.name, dep: k(dep) };
    if (dep <= DEPRESSION_HUMID) {
      const salience = Math.min(1, ((DEPRESSION_HUMID - dep) / DEPRESSION_HUMID) * 0.6 + 0.4);
      push(dep < 2 ? "humidLoadSaturated" : "humidLoad", salience, vars);
    } else if (dep >= DEPRESSION_DRY) {
      const salience = Math.min(1, ((dep - DEPRESSION_DRY) / DEPRESSION_DRY) * 0.6 + 0.4);
      push(dep >= 12 ? "dryHeatDesert" : "dryHeat", salience, vars);
    }
  }

  // ── night: the unloading window
  if (dayH.length >= 4 && nightH.length >= 4) {
    const dayApp = dayH.map((h) => h.apparentC).filter(isNum);
    const nightApp = nightH.map((h) => h.apparentC).filter(isNum);
    if (dayApp.length && nightApp.length) {
      const dayHigh = Math.max(...dayApp);
      const nightLow = Math.min(...nightApp);
      const swing = dayHigh - nightLow;
      const stressHours = nightH.filter((h) => h.level >= 1).length;
      const coolest = nightH.find((h) => h.apparentC === nightLow);
      if (stressHours >= TROPICAL_NIGHT_HOURS || swing <= SWING_FLAT_K) {
        // The tropical night has to outrank mere flatness: it is the most consequential thing
        // this page can say. No level name and no hour count here — that pair belongs to faqA3Site.
        const salience = stressHours >= TROPICAL_NIGHT_HOURS
          ? Math.min(1, 0.55 + stressHours / 24)
          : Math.min(1, ((SWING_FLAT_K - swing) / SWING_FLAT_K) * 0.5 + 0.35);
        push("nightHolds", salience, { city: s.name, swing: k(Math.max(0, swing)) });
      } else if (swing >= SWING_WIDE_K && coolest) {
        push("nightReleases", Math.min(1, ((swing - SWING_WIDE_K) / 14) * 0.6 + 0.4), {
          city: s.name,
          swing: k(swing),
          hour: fmtClock(coolest.time, tag),
        });
      }
    }
  }

  // ── phase: when the muggiest hour falls. faqA2Site owns the wet-bulb VALUE; this owns its CLOCK.
  const iHot = argmaxIfSwinging(win.map((h) => h.tempC), PHASE_MIN_TEMP_RANGE_K);
  const iMug = argmaxIfSwinging(win.map((h) => h.wetBulbC), PHASE_MIN_WETBULB_RANGE_K);
  if (iHot != null && iMug != null && win.length >= 12) {
    const lag = iHot - iMug;
    if (Math.abs(lag) >= PHASE_MIN_LAG_H) {
      const vars = {
        city: s.name,
        lag: n(Math.abs(lag)),
        hotHour: fmtClock(win[iHot].time, tag),
        mugHour: fmtClock(win[iMug].time, tag),
      };
      push(lag > 0 ? "moistureLeads" : "moistureTrails", Math.min(1, ((Math.abs(lag) - PHASE_MIN_LAG_H) / 6) * 0.5 + 0.45), vars);
    }
  }

  // ── outlook: whether the days resemble each other
  const apps = s.days.map((d) => d.apparentMaxC).filter(isNum);
  if (apps.length >= 3) {
    const hi = Math.max(...apps);
    const lo = Math.min(...apps);
    const spread = hi - lo;
    const peakIdx = s.days.findIndex((d) => d.apparentMaxC === hi);
    // A peak that falls TODAY is already in the hero line as peakApparentC.
    if (spread >= SPREAD_PEAK_K && peakIdx >= 1) {
      const day = weekdayName(tag, s.days[peakIdx].date);
      if (day) {
        push("peakDayAhead", Math.min(1, ((spread - SPREAD_PEAK_K) / 10) * 0.5 + 0.45), {
          city: s.name,
          spread: k(spread),
          weekday: day,
        });
      }
    } else if (spread <= SPREAD_FLAT_K) {
      push("flatSpell", Math.min(1, ((SPREAD_FLAT_K - spread) / SPREAD_FLAT_K) * 0.4 + 0.3), {
        city: s.name,
        spread: k(spread),
        days: n(apps.length),
      });
    }
  }

  // ── sky: the radiative load, and the largest localized vocabulary in the paragraph
  const coded = base.filter((h) => isNum(h.weatherCode));
  if (coded.length >= 6) {
    const clear = coded.filter((h) => (h.weatherCode as number) <= 1).length;
    const cloud = coded.filter((h) => (h.weatherCode as number) >= 3).length;
    const counts = new Map<number, number>();
    for (const h of coded) counts.set(h.weatherCode as number, (counts.get(h.weatherCode as number) ?? 0) + 1);
    const modal = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    // `lang`, not the BCP47 tag: CONDITIONS is keyed by the two-letter code, and a tag would fall
    // back to English labels inside an otherwise localized paragraph.
    const cond = inlineCondition(modal, lang);
    const clearShare = clear / coded.length;
    const cloudShare = cloud / coded.length;
    // Capped lower than night on purpose: this is the weakest of the five statements and should
    // only win when nothing better is available.
    if (clearShare >= SKY_SHARE) {
      push("clearLoad", Math.min(1, ((clearShare - SKY_SHARE) / 0.4) * 0.5 + 0.4), { city: s.name, share: pct(clearShare), cond });
    } else if (cloudShare >= SKY_SHARE) {
      push("cloudShield", Math.min(1, ((cloudShare - SKY_SHARE) / 0.4) * 0.5 + 0.4), { city: s.name, share: pct(cloudShare), cond });
    }
  }

  return out;
}

/** The weekday a date falls on, written out. Noon UTC: an ISO date read as midnight lands on the
 *  previous day once a formatter applies a zone. */
function weekdayName(tag: string, isoDate: string): string | null {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return dtf(tag, { weekday: "long", timeZone: "UTC" }).format(d);
  } catch {
    return null;
  }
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
export function heatStressSiteParagraph(lang: PageLang, s: HeatStressSite, limit = 3): string | null {
  const dict = HEATSTRESS_SITE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = heatStressSiteFacts(lang, s).filter((f) => dict[f.kind]);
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
