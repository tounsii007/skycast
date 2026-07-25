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
  // Added for the extended hazard indicators (heat stress, aridity, fire weather, snow). Every
  // ensemble model carries these at ~20 km resolution; a model missing one simply drops that
  // metric (buildRiskProfile skips a null series), so coverage stays global.
  relative_humidity_2m_mean?: (number | null)[];
  et0_fao_evapotranspiration_sum?: (number | null)[];
  wind_speed_10m_max?: (number | null)[];
  snowfall_sum?: (number | null)[];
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
  /** Ensemble only: fraction of models (0–1) that agree with the mean direction of change. */
  agreement?: number;
}

/** One year's annual-mean temperature — the raw material for the warming-stripes hero. */
export interface YearTemp {
  year: number;
  temp: number;
}

export type MetricKey =
  | "meanTemp"
  | "heat"
  | "veryHot"
  | "tropicalNights"
  | "humidHeat"
  | "frost"
  | "precip"
  | "drought"
  | "aridity"
  | "fireRisk"
  | "heavyRain"
  | "cooling"
  | "heating"
  | "growingSeason"
  | "snow"
  | "soilMoisture";

export interface ClimateRiskProfile {
  /** Regional climate model (or "N-model ensemble") the projection is drawn from. */
  model: string;
  /** Every model that contributed (1 entry for a single-model profile). */
  models: string[];
  baselinePeriod: { start: number; end: number };
  futurePeriod: { start: number; end: number };
  /** Headline annual-mean warming between the two periods, °C. */
  warming: number;
  metrics: RiskMetric[];
  /** Annual-mean temperature per year across both windows, for the warming-stripes hero. */
  stripes: YearTemp[];
}

// ── period definitions ──────────────────────────────────────────────────────
export const BASELINE_START = 1991;
export const BASELINE_END = 2020; // WMO 30-year climate-normal reference period
export const FUTURE_START = 2021;
export const FUTURE_END = 2049; // climate API data ends 2050-01-01; keep whole years
/** Highest-resolution (≈20 km) global model in the CMIP6 set — good worldwide coverage. */
export const PRIMARY_MODEL = "MRI_AGCM3_2_S";

/** Daily variables we request from the climate API (one query serves every metric). Every model
 *  is requested in a SINGLE call, so adding variables here costs no extra HTTP request — only a
 *  slightly larger body. The four extended variables power the heat-stress, aridity, fire-weather
 *  and snow indicators. */
export const CLIMATE_RISK_DAILY = [
  "temperature_2m_max",
  "temperature_2m_min",
  "temperature_2m_mean",
  "precipitation_sum",
  "soil_moisture_0_to_10cm_mean",
  "relative_humidity_2m_mean",
  "et0_fao_evapotranspiration_sum",
  "wind_speed_10m_max",
  "snowfall_sum",
] as const;

// ── per-year aggregation helpers ─────────────────────────────────────────────
type Reducer = (dayValues: number[]) => number;

/** Group a daily series by calendar year and apply `reduce` to each near-complete year's
 *  non-null values. Returns one {year, value} per qualifying year, ascending. */
function annualValues(times: string[], values: (number | null)[] | undefined, reduce: Reducer): YearTemp[] {
  if (!values || values.length === 0) return [];
  const byYear = new Map<number, number[]>();
  for (let i = 0; i < times.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(v)) continue;
    const y = Number(times[i].slice(0, 4));
    const arr = byYear.get(y);
    if (arr) arr.push(v);
    else byYear.set(y, [v]);
  }
  const out: YearTemp[] = [];
  for (const [year, arr] of byYear) {
    if (arr.length >= 300) out.push({ year, temp: reduce(arr) }); // require a near-complete year
  }
  return out.sort((a, b) => a.year - b.year);
}

/** Mean across qualifying years (ignoring years with no valid data), or null. */
function annualMean(times: string[], values: (number | null)[] | undefined, reduce: Reducer): number | null {
  const per = annualValues(times, values, reduce);
  if (per.length === 0) return null;
  return per.reduce((a, b) => a + b.temp, 0) / per.length;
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
// `series` pulls (or derives) the per-day input aligned to `daily.time`, so a metric can combine
// several variables (heat + humidity, precip − evapotranspiration, hot·dry·windy) — not just one.
interface MetricSpec {
  key: MetricKey;
  series: (d: ClimateApiDaily) => (number | null)[] | undefined;
  reduce: Reducer;
  unit: string;
  absStep: number;
  increaseSense: "adverse" | "benign" | "neutral";
}

/** Pull a single daily field as the per-day series. */
const field = (k: keyof ClimateApiDaily) => (d: ClimateApiDaily): (number | null)[] | undefined =>
  d[k] as (number | null)[] | undefined;

/** Per-day 1/0 flag from a predicate over several aligned daily fields — null on any day where an
 *  input is missing, so incomplete days drop out of the annual count (reduce with `sum`). */
function flagSeries(
  d: ClimateApiDaily,
  fields: (keyof ClimateApiDaily)[],
  pred: (vals: number[]) => boolean,
): (number | null)[] | undefined {
  const cols = fields.map((f) => d[f] as (number | null)[] | undefined);
  if (cols.some((c) => !c)) return undefined; // this model lacks one of the inputs → skip metric
  const n = d.time.length;
  const out: (number | null)[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const vals = cols.map((c) => c![i]);
    out[i] = vals.every((v) => v != null && Number.isFinite(v)) ? (pred(vals as number[]) ? 1 : 0) : null;
  }
  return out;
}

/** Per-day climatic water balance P − ET0 (mm); null where either input is missing. Summed over a
 *  year this is the annual water surplus/deficit — the standard aridity signal. */
function waterBalanceSeries(d: ClimateApiDaily): (number | null)[] | undefined {
  const p = d.precipitation_sum;
  const e = d.et0_fao_evapotranspiration_sum;
  if (!p || !e) return undefined;
  return p.map((pv, i) => {
    const ev = e[i];
    return pv != null && ev != null && Number.isFinite(pv) && Number.isFinite(ev) ? pv - ev : null;
  });
}

const SPECS: MetricSpec[] = [
  { key: "heat", series: field("temperature_2m_max"), reduce: countAtLeast(30), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  // Extreme-heat days (≥35 °C) — the dangerous tail beyond an ordinary hot day.
  { key: "veryHot", series: field("temperature_2m_max"), reduce: countAtLeast(35), unit: "d/yr", absStep: 2, increaseSense: "adverse" },
  { key: "tropicalNights", series: field("temperature_2m_min"), reduce: countAtLeast(20), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  // Heat-stress days: hot AND humid (≥30 °C max with ≥60 % mean humidity) — sweat can't cool you.
  { key: "humidHeat", series: (d) => flagSeries(d, ["temperature_2m_max", "relative_humidity_2m_mean"], ([t, rh]) => t >= 30 && rh >= 60), reduce: sum, unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  // A frost day rising would be a cold hazard; under warming frost FALLS, so this reads as easing.
  { key: "frost", series: field("temperature_2m_min"), reduce: countBelow(0), unit: "d/yr", absStep: 4, increaseSense: "adverse" },
  { key: "precip", series: field("precipitation_sum"), reduce: sum, unit: "mm/yr", absStep: 50, increaseSense: "neutral" },
  { key: "drought", series: field("precipitation_sum"), reduce: maxRunBelow(1), unit: "d", absStep: 3, increaseSense: "adverse" },
  // Climatic water balance P − ET0: higher = wetter (benign), a fall towards deficit is the hazard.
  { key: "aridity", series: waterBalanceSeries, reduce: sum, unit: "mm/yr", absStep: 50, increaseSense: "benign" },
  // Fire-weather days: hot, dry and windy together (≥30 °C, <1 mm, ≥25 km/h gusts of daily max wind).
  { key: "fireRisk", series: (d) => flagSeries(d, ["temperature_2m_max", "precipitation_sum", "wind_speed_10m_max"], ([t, p, w]) => t >= 30 && p < 1 && w >= 25), reduce: sum, unit: "d/yr", absStep: 3, increaseSense: "adverse" },
  { key: "heavyRain", series: field("precipitation_sum"), reduce: countAtLeast(20), unit: "d/yr", absStep: 1, increaseSense: "adverse" },
  { key: "cooling", series: field("temperature_2m_mean"), reduce: degreeDays(18, true), unit: "°C·d", absStep: 60, increaseSense: "adverse" },
  // More heating demand = more cost/energy (adverse); warming lowers it, so it reads as easing.
  { key: "heating", series: field("temperature_2m_mean"), reduce: degreeDays(18, false), unit: "°C·d", absStep: 60, increaseSense: "adverse" },
  { key: "growingSeason", series: field("temperature_2m_mean"), reduce: countAtLeast(5), unit: "d/yr", absStep: 7, increaseSense: "neutral" },
  // Annual snowfall (cm). A shift is shown neutrally: less snow eases cold hazards but stresses
  // snow-fed water supply, so we surface the change without labelling a direction good or bad.
  { key: "snow", series: field("snowfall_sum"), reduce: sum, unit: "cm/yr", absStep: 5, increaseSense: "neutral" },
  // Wetter topsoil is favourable; drying (a fall) is the hazard.
  { key: "soilMoisture", series: field("soil_moisture_0_to_10cm_mean"), reduce: mean, unit: "m³/m³", absStep: 0.02, increaseSense: "benign" },
];

/** Headline annual-mean spec (rendered separately from the grid, but shares the config path). */
const MEAN_TEMP_SPEC: MetricSpec = { key: "meanTemp", series: field("temperature_2m_mean"), reduce: mean, unit: "°C", absStep: 0.3, increaseSense: "adverse" };
const SPEC_BY_KEY = Object.fromEntries([MEAN_TEMP_SPEC, ...SPECS].map((s) => [s.key, s])) as Record<MetricKey, MetricSpec>;

/** Curated high-resolution CMIP6 models for the consensus ensemble. Models that lack data at a
 *  given cell simply drop out (buildRiskProfile → null for that model), so coverage stays global. */
export const ENSEMBLE_MODELS = ["MRI_AGCM3_2_S", "EC_Earth3P_HR", "MPI_ESM1_2_XR", "CMCC_CM2_VHR4"] as const;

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

  const metrics: RiskMetric[] = [makeMetric("meanTemp", meanB, meanF, "°C", 0.3, "adverse")];
  for (const s of SPECS) {
    const bv = annualMean(b.time, s.series(b), s.reduce);
    const fv = annualMean(f.time, s.series(f), s.reduce);
    if (bv == null || fv == null) continue; // model lacks this variable at this cell — skip it
    metrics.push(makeMetric(s.key, bv, fv, s.unit, s.absStep, s.increaseSense));
  }
  const stripes = [
    ...annualValues(b.time, b.temperature_2m_mean, mean),
    ...annualValues(f.time, f.temperature_2m_mean, mean),
  ];

  return {
    model,
    models: [model],
    baselinePeriod: { start: BASELINE_START, end: BASELINE_END },
    futurePeriod: { start: FUTURE_START, end: FUTURE_END },
    warming: meanF - meanB,
    metrics,
    stripes,
  };
}

/** Pull one model's series out of a multi-model climate-API response. Open-Meteo suffixes each
 *  variable with `_<MODEL>` when several models are requested; a single-model response is
 *  unsuffixed — so fall back to the bare field name for that case. */
export function extractModelDaily(daily: ClimateApiDaily | undefined, model: string): ClimateApiDaily | undefined {
  if (!daily) return undefined;
  const rec = daily as unknown as Record<string, unknown>;
  const pick = (field: string) => rec[`${field}_${model}`] ?? rec[field];
  return {
    time: daily.time,
    temperature_2m_max: pick("temperature_2m_max") as (number | null)[] | undefined,
    temperature_2m_min: pick("temperature_2m_min") as (number | null)[] | undefined,
    temperature_2m_mean: pick("temperature_2m_mean") as (number | null)[] | undefined,
    precipitation_sum: pick("precipitation_sum") as (number | null)[] | undefined,
    soil_moisture_0_to_10cm_mean: pick("soil_moisture_0_to_10cm_mean") as (number | null)[] | undefined,
    relative_humidity_2m_mean: pick("relative_humidity_2m_mean") as (number | null)[] | undefined,
    et0_fao_evapotranspiration_sum: pick("et0_fao_evapotranspiration_sum") as (number | null)[] | undefined,
    wind_speed_10m_max: pick("wind_speed_10m_max") as (number | null)[] | undefined,
    snowfall_sum: pick("snowfall_sum") as (number | null)[] | undefined,
  };
}

/**
 * Build a MULTI-MODEL consensus profile from one multi-model baseline + future response. Each
 * model is reduced independently, then per-metric baseline/future are averaged across the models
 * that carry data, and the trend is re-graded from the averaged values. `agreement` records how
 * many models moved the same way as the mean — a robustness signal shown in the UI. Falls back to
 * the single-model profile when only one model has data, or null when none do.
 */
export function buildEnsembleProfile(
  baseline: ClimateApiResponse,
  future: ClimateApiResponse,
  models: readonly string[],
): ClimateRiskProfile | null {
  const perModel = models
    .map((m) => buildRiskProfile({ daily: extractModelDaily(baseline.daily, m) }, { daily: extractModelDaily(future.daily, m) }, m))
    .filter((p): p is ClimateRiskProfile => hasRiskData(p));
  if (perModel.length === 0) return null;
  if (perModel.length === 1) return perModel[0];

  const usedModels = perModel.map((p) => p.model);
  // Union of metric keys, keeping the first-seen order (heat, tropicalNights, …).
  const keys: MetricKey[] = [];
  for (const p of perModel) for (const m of p.metrics) if (!keys.includes(m.key)) keys.push(m.key);

  const metrics: RiskMetric[] = [];
  for (const key of keys) {
    const present = perModel.map((p) => p.metrics.find((m) => m.key === key)).filter((m): m is RiskMetric => !!m);
    if (present.length === 0) continue;
    const baseAvg = present.reduce((a, m) => a + m.baseline, 0) / present.length;
    const futAvg = present.reduce((a, m) => a + m.future, 0) / present.length;
    const spec = SPEC_BY_KEY[key];
    const meanDir = Math.sign(futAvg - baseAvg);
    const agree = present.filter((m) => trendDirection(m.trend) === meanDir).length / present.length;
    metrics.push(makeMetric(key, baseAvg, futAvg, spec.unit, spec.absStep, spec.increaseSense, agree));
  }

  const warming = perModel.reduce((a, p) => a + p.warming, 0) / perModel.length;
  // Warming stripes: average each year's mean across the models that reported it.
  const stripeSum = new Map<number, { sum: number; n: number }>();
  for (const p of perModel) {
    for (const s of p.stripes) {
      const e = stripeSum.get(s.year) ?? { sum: 0, n: 0 };
      e.sum += s.temp;
      e.n += 1;
      stripeSum.set(s.year, e);
    }
  }
  const stripes = [...stripeSum.entries()].map(([year, e]) => ({ year, temp: e.sum / e.n })).sort((a, b) => a.year - b.year);

  return {
    model: `${usedModels.length}-model ensemble`,
    models: usedModels,
    baselinePeriod: perModel[0].baselinePeriod,
    futurePeriod: perModel[0].futurePeriod,
    warming,
    metrics,
    stripes,
  };
}

function makeMetric(
  key: MetricKey,
  baseline: number,
  future: number,
  unit: string,
  absStep: number,
  higher: "adverse" | "benign" | "neutral",
  agreement?: number,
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
    ...(agreement != null ? { agreement } : {}),
  };
}

/** True when a profile carries enough substance to index (headline warming + real metrics). */
export function hasRiskData(p: ClimateRiskProfile | null): p is ClimateRiskProfile {
  return !!p && Number.isFinite(p.warming) && p.metrics.length >= 6;
}
