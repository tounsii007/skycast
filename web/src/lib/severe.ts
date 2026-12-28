// Unwetter-Zentrale (severe-weather) — the pure, unit-tested meteorological core
// for the /severe view: an SPC-style categorical convective outlook, a 0-120 min
// precipitation nowcast, six calibrated multi-hazard sub-scores, an hourly
// composite-severity timeline, and a Bunkers storm-motion estimate.
//
// Every threshold is a documented rule-of-thumb (SPC CAPE ladder, WMO rain-rate
// bands, DWD warn steps), locked by boundary tests. This is decision-support, not
// an official warning — the view defers to government feeds for that.

import { num } from "./weathervio-api";
import type { SevForecastResponse } from "./severe-fields";
import { provenanceFromHeaders, type DataProvenance } from "./data-provenance";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Wind vector (m/s) from a km/h speed and a meteorological "from" direction. */
function windVec(kmh: number, fromDeg: number): { u: number; v: number } {
  const ms = kmh / 3.6;
  const r = rad(fromDeg);
  return { u: -ms * Math.sin(r), v: -ms * Math.cos(r) };
}

/**
 * 0-6 km bulk wind shear (m/s) — the vector difference between the ~500 hPa wind
 * (≈5.5 km) and the 10 m wind. A proxy for storm organization: <10 weak,
 * 10-18 moderate, ≥18 strong (supercell-supportive). Inputs in km/h + met dir.
 */
export function bulkShearMs(spd500Kmh: number, dir500: number, spd10Kmh: number, dir10: number): number {
  const lo = windVec(spd10Kmh, dir10);
  const hi = windVec(spd500Kmh, dir500);
  return Math.hypot(hi.u - lo.u, hi.v - lo.v);
}

export type ConvectiveTier = "none" | "marginal" | "slight" | "enhanced" | "moderate" | "high";
export const CONVECTIVE_TIERS: ConvectiveTier[] = ["none", "marginal", "slight", "enhanced", "moderate", "high"];

export interface ConvectiveOutlook {
  tier: ConvectiveTier;
  tierIdx: number; // 0..5
  score: number; // 0..100
  capePeak: number; // J/kg
  shearMs: number;
  drivers: string[]; // i18n-key suffixes: "shear" | "lowTrigger" | "pulse"
}

/**
 * SPC-style categorical convective outlook. Base tier from peak CAPE (J/kg):
 * <100 none, <500 marginal, <1000 slight, <2000 enhanced, <3500 moderate, else
 * high. Then UPGRADE one tier when the storm mode is organized (shear ≥18 m/s AND
 * CAPE ≥500); DOWNGRADE one tier when there's no trigger (peak PoP <35%), and cap
 * at "slight" for classic pulse storms (CAPE ≥1000 but shear <10 m/s).
 */
export function convectiveOutlook(input: { capePeak: number; shearMs: number; peakPoP: number }): ConvectiveOutlook {
  const { capePeak, shearMs, peakPoP } = input;
  let idx = capePeak < 100 ? 0 : capePeak < 500 ? 1 : capePeak < 1000 ? 2 : capePeak < 2000 ? 3 : capePeak < 3500 ? 4 : 5;
  const drivers: string[] = [];
  if (shearMs >= 18 && capePeak >= 500) {
    idx = Math.min(5, idx + 1);
    drivers.push("shear");
  }
  if (peakPoP < 35) {
    idx = Math.max(0, idx - 1);
    drivers.push("lowTrigger");
  } else if (capePeak >= 1000 && shearMs < 10) {
    idx = Math.min(idx, 2);
    drivers.push("pulse");
  }
  return { tier: CONVECTIVE_TIERS[idx], tierIdx: idx, score: Math.round((idx / 5) * 100), capePeak, shearMs, drivers };
}

/* ------------------------------ precip nowcast ----------------------------- */

export type RainCategory = "none" | "light" | "moderate" | "heavy" | "violent";

/** WMO rain-rate bands (mm/h): <2.5 light, <10 moderate, <50 heavy, else violent. */
export function rainCategory(rateMmH: number): RainCategory {
  if (rateMmH <= 0) return "none";
  if (rateMmH < 2.5) return "light";
  if (rateMmH < 10) return "moderate";
  if (rateMmH < 50) return "heavy";
  return "violent";
}

export interface PrecipNowcast {
  startsInMin: number | null; // minutes until rain begins (null = already raining or none ahead)
  stopsInMin: number | null; // minutes until it ends
  rainingNow: boolean;
  stoppedMinAgo: number | null; // minutes since rain last ended (dry now, but rained in the observed window)
  peakRateMmH: number;
  peakInMin: number; // minutes from NOW to the peak (negative = the peak already passed)
  category: RainCategory; // of the peak
  ratesMmH: number[]; // per 15-min step, mm/h (for the bar chart) — OBSERVED past then FORECAST future
  nowIndex: number; // boundary in ratesMmH: [0..nowIndex-1] observed, [nowIndex..] forecast
}

/**
 * Minute-grade nowcast from the minutely_15 precipitation series (mm per 15-min
 * step). The series may carry OBSERVED past steps before the forecast: `nowIndex`
 * marks the "now" step (index 0 = no past, the legacy all-future behaviour). Rain
 * start/stop and "raining now" are read from the FUTURE half (nowIndex onward),
 * while `stoppedMinAgo` looks BACK over the observed half so a shower that just
 * ended is still surfaced (it would otherwise read as a misleading "no rain").
 * Converts a step to a rate (mm/15min × 4 = mm/h); a trace < 0.1 mm/step is dry.
 */
export function nowcastPrecip(
  precip15: Array<number | null | undefined>,
  nowIndex = 0,
  stepMin = 15,
): PrecipNowcast {
  const WET = 0.1; // mm per step
  const vals = precip15.map((x) => (Number.isFinite(Number(x)) ? Math.max(0, Number(x)) : 0));
  const rates = vals.map((v) => v * (60 / stepMin));
  const future = vals.slice(nowIndex);
  const rainingNow = future.length > 0 && future[0] >= WET;
  let startsInMin: number | null = null;
  let stopsInMin: number | null = null;
  if (!rainingNow) {
    const i = future.findIndex((v) => v >= WET);
    startsInMin = i >= 0 ? i * stepMin : null;
  } else {
    const i = future.findIndex((v) => v < WET);
    stopsInMin = i >= 0 ? i * stepMin : null;
  }
  // Dry now → how long since it last rained (scan the observed half back from now).
  let stoppedMinAgo: number | null = null;
  if (!rainingNow) {
    let lastWet = -1;
    for (let i = nowIndex; i >= 0; i--) {
      if (vals[i] >= WET) {
        lastWet = i;
        break;
      }
    }
    if (lastWet >= 0 && lastWet < nowIndex) stoppedMinAgo = (nowIndex - lastWet) * stepMin;
  }
  // Peak over the WHOLE window (observed + forecast) so the intensity readout
  // reflects whichever rain is notable — the shower that just passed or one ahead.
  let peakIdx = 0;
  for (let i = 1; i < vals.length; i++) if (vals[i] > vals[peakIdx]) peakIdx = i;
  const peakRateMmH = rates.length ? rates[peakIdx] : 0;
  return {
    startsInMin,
    stopsInMin,
    rainingNow,
    stoppedMinAgo,
    peakRateMmH: Math.round(peakRateMmH * 10) / 10,
    peakInMin: (peakIdx - nowIndex) * stepMin,
    category: rainCategory(peakRateMmH),
    ratesMmH: rates.map((r) => Math.round(r * 10) / 10),
    nowIndex,
  };
}

/* ----------------------------- hazard sub-scores --------------------------- */

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Linear map x in [a,b] → [0,100], clamped. */
const ramp = (x: number, a: number, b: number) => clamp(((x - a) / (b - a)) * 100, 0, 100);

/** Wind gust (km/h) → 0-100 against DWD warn steps 60/90/120 km/h. */
export function windHazardScore(gustKmh: number): number {
  if (gustKmh < 60) return Math.round(ramp(gustKmh, 0, 60) * 0.5); // up to 50 below warn 1
  if (gustKmh < 90) return Math.round(50 + ramp(gustKmh, 60, 90) * 0.25);
  if (gustKmh < 120) return Math.round(75 + ramp(gustKmh, 90, 120) * 0.25);
  return 100;
}

/** Hail proxy (no native var): CAPE + shear + a hail-growth freezing level. */
export function hailProxyScore(cape: number, shearMs: number, freezingLevelM: number): number {
  const fl = freezingLevelM >= 1500 && freezingLevelM <= 3500 ? 1 : 0.4; // optimal hail-growth band
  const inst = ramp(cape, 800, 3000) / 100;
  const org = ramp(shearMs, 10, 25) / 100;
  return Math.round(100 * inst * (0.5 + 0.5 * org) * fl);
}

/** Flash-flood from rain rate + 1h/3h accumulation vs DWD heavy-rain steps. */
export function flashFloodScore(rateMmH: number, accum1h: number, accum3h: number): number {
  const a = ramp(rateMmH, 5, 50);
  const b = ramp(accum1h, 10, 40); // 15/25/40 mm warn band
  const c = ramp(accum3h, 20, 60);
  return Math.round(clamp(0.5 * a + 0.3 * b + 0.2 * c, 0, 100));
}

/** Lightning from LPI when present, else a CAPE×PoP fallback. Returns null when
 *  neither input is usable (so the tile shows "n/a", not 0-as-data). */
export function lightningScore(lpi: number | null | undefined, cape: number, popPct: number): number | null {
  if (lpi != null && Number.isFinite(lpi) && lpi > 0) return Math.round(ramp(lpi, 0, 20));
  if (cape > 0) return Math.round(ramp(cape, 200, 2500) * (clamp(popPct, 0, 100) / 100));
  return null;
}

/** Heat hazard from peak apparent temperature (°C) vs 32/38/40 °C steps. */
export function heatHazardScore(apparentMaxC: number): number {
  return Math.round(ramp(apparentMaxC, 28, 42));
}

/** Cold/ice hazard from min apparent temp (°C), near-surface freezing level and
 *  any freezing precipitation flag. */
export function coldGlatteScore(apparentMinC: number, freezingLevelM: number, freezingPrecip: boolean): number {
  let s = ramp(-apparentMinC, 0, 20); // colder = higher
  if (freezingLevelM < 300) s = Math.max(s, 55); // near-surface freeze
  if (freezingPrecip) s = Math.max(s, 80); // freezing rain = ice
  return Math.round(clamp(s, 0, 100));
}

export type HazardKey = "wind" | "hail" | "flood" | "lightning" | "heat" | "cold";

export interface HazardScore {
  key: HazardKey;
  score: number | null; // null = data unavailable (n/a)
}

/** Map a 0-100 score to a qualitative tier index 0..3 (none/low/elevated/high). */
export function hazardTier(score: number): 0 | 1 | 2 | 3 {
  return score >= 70 ? 3 : score >= 40 ? 2 : score >= 15 ? 1 : 0;
}

/**
 * Das erste zusammenhaengende Fenster, in dem die Stufe erreicht oder ueberschritten wird.
 *
 * Die Zeitleiste nannte bisher nur die Spitze ("hoch, Sa 17:00"). Die Frage davor ist aber,
 * AB WANN es losgeht und wie lange es dauert - eine Spitze allein sagt nichts darueber, ob man
 * um 15 Uhr noch losfahren kann. Ein einzelner ruhiger Zwischenwert beendet das Fenster nicht
 * (`gap`), sonst zerfaellt eine Lage in drei Schnipsel, die niemand so erlebt.
 */
export function severeWindow(
  hours: readonly HourSeverity[],
  minTier: 1 | 2 | 3 = 2,
  gap = 1,
): { from: number; to: number; peak: number } | null {
  let start = -1;
  let last = -1;
  let peak = 0;
  for (let i = 0; i < hours.length; i++) {
    const over = hazardTier(hours[i].composite) >= minTier;
    if (over) {
      if (start < 0) start = i;
      last = i;
      peak = Math.max(peak, hours[i].composite);
    } else if (start >= 0 && i - last > gap) {
      break;
    }
  }
  return start >= 0 ? { from: start, to: last, peak } : null;
}

export interface HourSeverity {
  time: string;
  composite: number; // max of the hour's hazard sub-scores
  leading: HazardKey | null;
}

/**
 * Per-hour composite severity = the max of that hour's hazard sub-scores, tagged
 * with the leading hazard (argmax) — the "when does risk peak and what drives it"
 * timeline. `nullable` hazard scores are ignored (not counted as 0).
 */
export function compositeSeverity(hours: Array<{ time: string; scores: HazardScore[] }>): HourSeverity[] {
  return hours.map((h) => {
    let composite = 0;
    let leading: HazardKey | null = null;
    for (const s of h.scores) {
      if (s.score == null) continue;
      if (s.score > composite) {
        composite = s.score;
        leading = s.key;
      }
    }
    return { time: h.time, composite, leading };
  });
}

/** Estimated storm motion via the classic 30R75 deviant-motion rule (Maddox):
 *  ~75% of the steering-wind speed, deviated 30° to the right of downwind. (A
 *  single-wind proxy — NOT the full Bunkers ID vector construction, which needs
 *  the 0-6 km shear vector.) Inputs/outputs km/h + bearing degrees. */
export function stormMotion(meanSpeedKmh: number, meanFromDeg: number): { bearingDeg: number; speedKmh: number } {
  // storms move TOWARD (meanFrom + 180); add 30° right deviation.
  const toward = (meanFromDeg + 180) % 360;
  const bearing = (toward + 30) % 360;
  return { bearingDeg: Math.round(bearing), speedKmh: Math.round(meanSpeedKmh * 0.75) };
}

/* -------------------------------- the mapper ------------------------------- */

/** Freezing-rain / freezing-drizzle WMO codes (the ice-hazard trigger). */
const FREEZING_CODES = new Set([56, 57, 66, 67]);

export interface Severe {
  provenance?: DataProvenance;
  latitude: number;
  longitude: number;
  timezone: string;
  outlook: ConvectiveOutlook;
  shearKnown: boolean; // false when no 500 hPa level (shear shown as n/a, not 0)
  capeSeries: number[]; // next 12 h CAPE (J/kg) — the convective ribbon
  capeTimes: string[];
  nowcast: PrecipNowcast;
  nowcastTimes: string[];
  hazards: HazardScore[]; // the six current/peak hazard sub-scores
  freezingLevelM: number;
  lightningNow: number | null;
  gustMaxKmh: number;
  apparentMaxC: number;
  apparentMinC: number;
  timeline: HourSeverity[]; // next 48 h composite severity
  timelineTimes: string[];
  storm: { bearingDeg: number; speedKmh: number };
}

function alignIndex(times: string[], current: string): number {
  if (!times.length) return 0;
  const key = current.slice(0, 13);
  const i = times.findIndex((t) => t.slice(0, 13) === key);
  return i >= 0 ? i : 0;
}

/**
 * Map the /api/severe payload into the typed severe-weather brief. Every hazard
 * input is read defensively (null/ragged tolerant); a model that omits
 * lightning_potential or the 500 hPa winds degrades (lightning → CAPE×PoP, shear
 * → 0) rather than throwing, and the lightning tile reports `null` (n/a), never
 * 0-as-data.
 */
export function mapSevere(raw: SevForecastResponse): Severe {
  const cur = raw.current ?? ({} as SevForecastResponse["current"]);
  const hr = raw.hourly ?? ({ time: [] } as unknown as SevForecastResponse["hourly"]);
  const daily = raw.daily ?? ({ time: [] } as unknown as SevForecastResponse["daily"]);
  const times = (hr.time as string[] | undefined) ?? [];
  const idx = alignIndex(times, String(cur.time ?? ""));

  const col = (key: keyof SevForecastResponse["hourly"]) => (hr[key] as Array<number | null> | undefined) ?? [];
  const cape = col("cape");
  const gust = col("wind_gusts_10m");
  const precip = col("precipitation");
  const pop = col("precipitation_probability");
  const code = col("weather_code");
  const flh = col("freezing_level_height");
  const ws500 = col("wind_speed_500hPa");
  const wd500 = col("wind_direction_500hPa");
  const ws10 = col("wind_speed_10m");
  const wd10 = col("wind_direction_10m");
  const appt = col("apparent_temperature");
  const lp = col("lightning_potential");

  const win = (arr: Array<number | null>, from: number, len: number) => arr.slice(from, from + len).map((x) => num(x));
  const max = (arr: number[]) => (arr.length ? Math.max(...arr) : 0);

  // Shear at hour h from 500 hPa & 10 m winds (0 if the level is absent).
  const shearAt = (h: number) => {
    const s5 = num(ws500[h]);
    if (!Number.isFinite(s5) || s5 <= 0) return 0;
    return bulkShearMs(s5, num(wd500[h]), num(ws10[h]), num(wd10[h]));
  };

  // --- convective outlook over the next 12 h ---
  const cape12 = win(cape, idx, 12);
  const pop12 = win(pop, idx, 12);
  const capePeak = max(cape12);
  const peakPoP = max(pop12);
  const shearNow = shearAt(idx);
  const shearKnown = num(ws500[idx]) > 0; // the 500 hPa level is actually present
  const outlook = convectiveOutlook({ capePeak, shearMs: shearNow, peakPoP });

  // --- precip nowcast from minutely_15 (next ~120 min) ---
  // Align to the current QUARTER-hour, not the hour: alignIndex matches by hour
  // prefix (→ always the :00 step), which on a 12:45 "now" would start the
  // nowcast 45 min in the past. Pick the first 15-min step at/after current time.
  const mt = (raw.minutely_15?.time as string[] | undefined) ?? [];
  const mp = (raw.minutely_15?.precipitation as Array<number | null> | undefined) ?? [];
  const curFull = String(cur.time ?? "");
  let mIdx = mt.findIndex((t) => t >= curFull); // ISO strings compare chronologically
  if (mIdx < 0) mIdx = 0;
  // Window = up to 2 h of OBSERVED past (minutely_15 already carries today from
  // 00:00) + the next 2 h FORECAST. Showing the recent past stops a shower that
  // just ended from reading as a flat "no rain" (the user's last hour of rain was
  // simply discarded before). `nowIndex` is the past/future boundary in the slice.
  const PAST_STEPS = 8;
  const FUTURE_STEPS = 8;
  const winStart = Math.max(0, mIdx - PAST_STEPS);
  const winEnd = Math.min(mt.length, mIdx + FUTURE_STEPS);
  const nowIndex = mIdx - winStart;
  const nowcast = nowcastPrecip(mp.slice(winStart, winEnd), nowIndex);
  const nowcastTimes = mt.slice(winStart, winEnd);

  // --- current/peak hazard sub-scores ---
  const freezingLevelM = num(cur.freezing_level_height) || num(flh[idx]);
  const gustMaxKmh = Math.max(num(cur.wind_gusts_10m), max(win(gust, idx, 24)));
  const apparentMaxC = num(daily.apparent_temperature_max?.[0]) || max(win(appt, idx, 24));
  const apparentArr = win(appt, idx, 24);
  const apparentMinC = num(daily.apparent_temperature_min?.[0]) || (apparentArr.length ? Math.min(...apparentArr) : 0);
  const freezingPrecip = win(code, idx, 12).some((c) => FREEZING_CODES.has(Math.round(c)));
  const lightningNow = lightningScore(
    num(cur.lightning_potential) || num(lp[idx]) || null,
    num(cur.cape) || num(cape[idx]), // CURRENT CAPE (not the 12 h peak) for the now tile
    num(pop[idx]),
  );

  const hazards: HazardScore[] = [
    { key: "wind", score: windHazardScore(gustMaxKmh) },
    // "Now" tiles use HOUR-ALIGNED inputs: hail with the current-hour CAPE (not the
    // 12 h peak — pairing a late-afternoon CAPE peak with current shear/FL inflated
    // a calm morning), matching the lightning-now convention; flood with the
    // current-hour rate (not the 6 h-forward peak rate — that flagged a dry now).
    { key: "hail", score: hailProxyScore(num(cur.cape) || num(cape[idx]), shearNow, freezingLevelM) },
    { key: "flood", score: flashFloodScore(num(precip[idx]), num(precip[idx]), win(precip, idx, 3).reduce((a, b) => a + b, 0)) },
    { key: "lightning", score: lightningNow },
    { key: "heat", score: heatHazardScore(apparentMaxC) },
    { key: "cold", score: coldGlatteScore(apparentMinC, freezingLevelM, freezingPrecip) },
  ];

  // --- 48 h composite-severity timeline ---
  const end = Math.min(idx + 48, times.length);
  const timelineHours: Array<{ time: string; scores: HazardScore[] }> = [];
  for (let h = idx; h < end; h++) {
    const lpH = lightningScore(num(lp[h]) || null, num(cape[h]), num(pop[h]));
    const flCode = FREEZING_CODES.has(Math.round(num(code[h])));
    timelineHours.push({
      time: String(times[h] ?? ""),
      scores: [
        { key: "wind", score: windHazardScore(num(gust[h])) },
        { key: "hail", score: hailProxyScore(num(cape[h]), shearAt(h), num(flh[h])) },
        { key: "flood", score: flashFloodScore(num(precip[h]), num(precip[h]), num(precip[h]) + num(precip[h + 1]) + num(precip[h + 2])) },
        { key: "lightning", score: lpH },
        { key: "heat", score: heatHazardScore(num(appt[h])) },
        { key: "cold", score: coldGlatteScore(num(appt[h]), num(flh[h]), flCode) },
      ],
    });
  }
  const timeline = compositeSeverity(timelineHours);

  // --- storm motion from the 500 hPa steering wind (10 m fallback) ---
  const steerSpd = num(ws500[idx]) || num(cur.wind_speed_10m);
  const steerDir = num(ws500[idx]) ? num(wd500[idx]) : num(cur.wind_direction_10m);
  const storm = stormMotion(steerSpd, steerDir);

  return {
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    timezone: raw.timezone ?? "UTC",
    outlook,
    shearKnown,
    capeSeries: cape12,
    capeTimes: times.slice(idx, idx + 12),
    nowcast,
    nowcastTimes,
    hazards,
    freezingLevelM,
    lightningNow,
    gustMaxKmh,
    apparentMaxC,
    apparentMinC,
    timeline,
    timelineTimes: timeline.map((t) => t.time),
    storm,
  };
}

const API_SEVERE = "/api/severe";

/** Fetch + map the severe-weather brief. Throws `severe_<status>` on non-ok. */
export async function getSevere(lat: number, lon: number, signal?: AbortSignal): Promise<Severe> {
  const res = await fetch(`${API_SEVERE}?lat=${lat}&lon=${lon}`, { signal });
  if (!res.ok) throw new Error(`severe_${res.status}`);
  return { ...mapSevere((await res.json()) as SevForecastResponse), provenance: provenanceFromHeaders(res.headers) };
}
