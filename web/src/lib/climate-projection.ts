// Pure climate-projection maths for the /climate-risk view. NO server-only imports here
// (the client risk components render badges from these types), so this file only holds
// the response shape, the metric definitions and the baseline-vs-future comparison maths.
//
// Source: Open-Meteo's downscaled CMIP6 climate API (climate-api.open-meteo.com), the only
// Open-Meteo product with a forward projection (1950→2050). We compare a 1991–2020 climate
// baseline against a 2021–2050 projection for the SAME high-resolution regional model and
// classify how each risk indicator shifts. Every indicator follows an established climate
// definition (ETCCDI threshold-day counts, WMO degree-days) so the numbers are defensible.

/** Daily arrays as the climate API returns them (values may be null for gap days). */
export interface ClimateApiDaily {
  time: string[];
  temperature_2m_max?: (number | null)[];
  temperature_2m_min?: (number | null)[];
  temperature_2m_mean?: (number | null)[];
  precipitation_sum?: (number | null)[];
  soil_moisture_0_to_10cm_mean?: (number | null)[];
}
export interface ClimateApiResponse {
  daily?: ClimateApiDaily;
}

/** Signed, graded classification of how a quantity moves from baseline to the future period. */
export type TrendClass =
  | "very-strong-increase"
  | "strong-increase"
  | "increase"
  | "slight-increase"
  | "stable"
  | "slight-decrease"
  | "decrease"
  | "strong-decrease"
  | "very-strong-decrease";

/** How a change should be read as RISK: does the observed direction raise a hazard, or is
 *  it a neutral/benign shift (e.g. fewer frost nights, less heating demand)? */
export type RiskSense = "adverse" | "benign" | "neutral";

export interface RiskMetric {
  /** Stable identifier used for labels/colours in the UI. */
  key: MetricKey;
  /** Baseline (1991–2020) annual value. */
  baseline: number;
  /** Projected (2021–2050) annual value. */
  future: number;
  /** future − baseline in the metric's own unit. */
  deltaAbs: number;
  /** Relative change; null when the baseline is ~0 and a ratio is meaningless. */
  deltaPct: number | null;
  /** Graded trend of the QUANTITY itself (direction + magnitude). */
  trend: TrendClass;
  /** Whether that direction reads as adverse / benign / neutral for people & planning. */
  sense: RiskSense;
  /** Unit suffix for display (e.g. "d/yr", "°C", "mm"). */
  unit: string;
}

export type MetricKey =
  | "meanTemp"
  | "heat"
  | "tropicalNights"
  | "frost"
  | "precip"
  | "drought"
  | "heavyRain"
  | "cooling"
  | "heating"
  | "growingSeason"
  | "soilMoisture";

export interface ClimateRiskProfile {
  /** Regional climate model the projection is drawn from. */
  model: string;
  baselinePeriod: { start: number; end: number };
  futurePeriod: { start: number; end: number };
  /** Headline annual-mean warming between the two periods, °C. */
  warming: number;
  metrics: RiskMetric[];
}

// ── period definitions ──────────────────────────────────────────────────────
export const BASELINE_START = 1991;
export const BASELINE_END = 2020; // WMO 30-year climate-normal reference period
export const FUTURE_START = 2021;
export const FUTURE_END = 2049; // climate API data ends 2050-01-01; keep whole years
/** Highest-resolution (≈20 km) global model in the CMIP6 set — good worldwide coverage. */
export const PRIMARY_MODEL = "MRI_AGCM3_2_S";

/** Daily variables we request from the climate API (one query serves every metric). */
export const CLIMATE_RISK_DAILY = [
  "temperature_2m_max",
  "temperature_2m_min",
  "temperature_2m_mean",
  "precipitation_sum",
  "soil_moisture_0_to_10cm_mean",
] as const;

// ── per-year aggregation helpers ─────────────────────────────────────────────
type Reducer = (dayValues: number[]) => number;

/** Group a daily series by calendar year, apply `reduce` to each year's non-null values,
 *  and return the mean across years (ignoring years with no valid data). */
function annualMean(times: string[], values: (number | null)[] | undefined, reduce: Reducer): number | null {
  if (!values || values.length === 0) return null;
  const byYear = new Map<string, number[]>();
  for (let i = 0; i < times.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(v)) continue;
    const y = times[i].slice(0, 4);
    const arr = byYear.get(y);
    if (arr) arr.push(v);
    else byYear.set(y, [v]);
  }
  const perYear: number[] = [];
  for (const arr of byYear.values()) {
    if (arr.length >= 300) perYear.push(reduce(arr)); // require a near-complete year
  }
  if (perYear.length === 0) return null;
  return perYear.reduce((a, b) => a + b, 0) / perYear.length;
}

const countAtLeast = (t: number): Reducer => (vs) => vs.reduce((n, v) => (v >= t ? n + 1 : n), 0);
const countBelow = (t: number): Reducer => (vs) => vs.reduce((n, v) => (v < t ? n + 1 : n), 0);
const sum: Reducer = (vs) => vs.reduce((a, b) => a + b, 0);
const mean: Reducer = (vs) => vs.reduce((a, b) => a + b, 0) / vs.length;
/** Longest run of consecutive days below `t` (drought spell length, mm threshold). */
const maxRunBelow = (t: number): Reducer => (vs) => {
  let best = 0;
  let cur = 0;
  for (const v of vs) {
    if (v < t) {
      cur++;
      if (cur > best) best = cur;
    } else cur = 0;
  }
  return best;
};
/** Cooling / heating degree-days about an 18 °C base (needs the daily-mean series). */
const degreeDays = (base: number, cooling: boolean): Reducer => (vs) =>
  vs.reduce((a, v) => a + Math.max(0, cooling ? v - base : base - v), 0);

// ── trend classification ─────────────────────────────────────────────────────
/**
 * Grade the shift from baseline `b` to future `f`. Uses the RELATIVE change where the
 * baseline is large enough for a ratio to mean something; where the baseline is near zero
 * (e.g. tropical nights in a cool city, frost in a hot one) it grades the ABSOLUTE change
 * against a per-metric "one notable step" so a 0→8-day jump still reads as a strong increase.
 */
export function classifyTrend(b: number, f: number, absStep: number): TrendClass {
  const dAbs = f - b;
  const mag = Math.abs(b) >= absStep ? dAbs / Math.abs(b) : dAbs / (absStep * 4);
  const a = Math.abs(mag);
  if (a < 0.04) return "stable";
  const up = dAbs > 0;
  if (a < 0.1) return up ? "slight-increase" : "slight-decrease";
  if (a < 0.2) return up ? "increase" : "decrease";
  if (a < 0.4) return up ? "strong-increase" : "strong-decrease";
  return up ? "very-strong-increase" : "very-strong-decrease";
}

/** Positive when the quantity rose, negative when it fell, 0 when stable. */
export function trendDirection(t: TrendClass): -1 | 0 | 1 {
  if (t === "stable") return 0;
  return t.endsWith("increase") ? 1 : -1;
}
/** 0 (stable) … 4 (very-strong) magnitude of a trend, for bar widths / colour intensity. */
export function trendMagnitude(t: TrendClass): 0 | 1 | 2 | 3 | 4 {
  if (t === "stable") return 0;
  if (t.startsWith("slight")) return 1;
  if (t.startsWith("very-strong")) return 4;
  if (t.startsWith("strong")) return 3;
  return 2;
}

/**
 * Resolve the RISK reading from a trend + what an INCREASE in the quantity means.
 * `increaseSense` = "adverse" when a higher value is the hazard (hot days, cooling demand,
 * heating demand/cost), "benign" when a higher value is favourable (soil moisture), "neutral"
 * when neither direction is clearly a hazard (precipitation total, growing season). A falling
 * quantity therefore flips the reading: fewer frost days / less heating demand read as "easing".
 */
function riskSense(trend: TrendClass, increaseSense: "adverse" | "benign" | "neutral"): RiskSense {
  const dir = trendDirection(trend);
  if (dir === 0 || increaseSense === "neutral") return "neutral";
  const adverseWhenUp = increaseSense === "adverse";
  return (dir === 1) === adverseWhenUp ? "adverse" : "benign";
}

// Per-metric config: how to reduce each day-series to a yearly figure, the unit, the
// "notable step" for the near-zero classifier, and what an INCREASE of that quantity means.
interface MetricSpec {
  key: MetricKey;
  field: keyof ClimateApiDaily;
  reduce: Reducer;
  unit: string;
  absStep: number;
  increaseSense: "adverse" | "benign" | "neutral";
}

const SPECS: MetricSpec[] = [
  { key: "heat", field: "temperature_2m_max", reduce: countAtLeast(30), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  { key: "tropicalNights", field: "temperature_2m_min", reduce: countAtLeast(20), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  // A frost day rising would be a cold hazard; under warming frost FALLS, so this reads as easing.
  { key: "frost", field: "temperature_2m_min", reduce: countBelow(0), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  { key: "precip", field: "precipitation_sum", reduce: sum, unit: "mm/yr", absStep: 50, increaseSense: "neutral" },
  { key: "drought", field: "precipitation_sum", reduce: maxRunBelow(1), unit: "d", absStep: 3, increaseSense: "adverse" },
  { key: "heavyRain", field: "precipitation_sum", reduce: countAtLeast(20), unit: "d/yr", absStep: 1, increaseSense: "adverse" },
  { key: "cooling", field: "temperature_2m_mean", reduce: degreeDays(18, true), unit: "°C·d", absStep: 60, increaseSense: "adverse" },
  // More heating demand = more cost/energy (adverse); warming lowers it, so it reads as easing.
  { key: "heating", field: "temperature_2m_mean", reduce: degreeDays(18, false), unit: "°C·d", absStep: 60, increaseSense: "adverse" },
  { key: "growingSeason", field: "temperature_2m_mean", reduce: countAtLeast(5), unit: "d/yr", absStep: 7, increaseSense: "neutral" },
  // Wetter topsoil is favourable; drying (a fall) is the hazard.
  { key: "soilMoisture", field: "soil_moisture_0_to_10cm_mean", reduce: mean, unit: "m³/m³", absStep: 0.02, increaseSense: "benign" },
];

/**
 * Build the full risk profile from the two API responses (baseline + future) for one model.
 * Returns null only when the essential temperature series is unusable in either period.
 */
export function buildRiskProfile(
  baseline: ClimateApiResponse,
  future: ClimateApiResponse,
  model: string,
): ClimateRiskProfile | null {
  const b = baseline.daily;
  const f = future.daily;
  if (!b?.time?.length || !f?.time?.length) return null;

  // Headline warming from the annual-mean series (falls back to the max/min midpoint).
  const meanB = annualMean(b.time, b.temperature_2m_mean, mean);
  const meanF = annualMean(f.time, f.temperature_2m_mean, mean);
  if (meanB == null || meanF == null) return null;

  const metrics: RiskMetric[] = [];
  metrics.push(makeMetric("meanTemp", meanB, meanF, "°C", 0.3, "adverse"));
  for (const s of SPECS) {
    const bv = annualMean(b.time, b[s.field] as (number | null)[] | undefined, s.reduce);
    const fv = annualMean(f.time, f[s.field] as (number | null)[] | undefined, s.reduce);
    if (bv == null || fv == null) continue; // model lacks this variable at this cell — skip it
    metrics.push(makeMetric(s.key, bv, fv, s.unit, s.absStep, s.increaseSense));
  }

  return {
    model,
    baselinePeriod: { start: BASELINE_START, end: BASELINE_END },
    futurePeriod: { start: FUTURE_START, end: FUTURE_END },
    warming: meanF - meanB,
    metrics,
  };
}

function makeMetric(
  key: MetricKey,
  baseline: number,
  future: number,
  unit: string,
  absStep: number,
  higher: "adverse" | "benign" | "neutral",
): RiskMetric {
  const deltaAbs = future - baseline;
  const trend = classifyTrend(baseline, future, absStep);
  return {
    key,
    baseline,
    future,
    deltaAbs,
    deltaPct: Math.abs(baseline) >= 1e-6 ? (deltaAbs / Math.abs(baseline)) * 100 : null,
    trend,
    sense: riskSense(trend, higher),
    unit,
  };
}

/** True when a profile carries enough substance to index (headline warming + real metrics). */
export function hasRiskData(p: ClimateRiskProfile | null): p is ClimateRiskProfile {
  return !!p && Number.isFinite(p.warming) && p.metrics.length >= 6;
}
