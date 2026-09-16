// Server-side multi-model ENSEMBLE BLENDING for the /api/forecast proxy.
//
// A single model (Open-Meteo best_match) is a commodity; the mean of several
// independent global models (ECMWF/ICON/GFS/GEM) reliably beats any one of them.
// We request `&models=…`, which returns every variable suffixed per model
// (temperature_2m_ecmwf_ifs025, …). This collapses those per-model keys back into
// the plain base key (temperature_2m), so EVERY downstream consumer — the client
// mapper, assertForecastShape, the SEO loader — is untouched and sees blended values.
//
// Continuous variables → mean. Categorical weather_code → model CONSENSUS (mode).
// Deterministic fields (is_day/sunrise/sunset) → first model (all models agree).
// Graceful: a body with no per-model keys (single-model, or the MET Norway
// fallback) passes through unchanged.
//
// Open-Meteo suffixes per model ONLY in hourly/daily (and minutely_15). `current` comes back
// unsuffixed even with `&models=…` — checked 16.09.2026: current carried time, interval,
// temperature_2m, …, hourly temperature_2m_best_match, temperature_2m_ecmwf_ifs025, … So
// the model spreads for "now" are read from the hourly series at the current hour; see
// addCurrentHourSpreads.

export const FORECAST_MODELS = "best_match,ecmwf_ifs025,icon_seamless,gfs_seamless,gem_seamless";
const MODELS = ["best_match", "ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"];
/** Variables whose model spread at the current hour becomes a confidence signal
 *  (Forecast.tempSpread / windSpread / precipSpread). */
const SPREAD_VARS = ["temperature_2m", "wind_speed_10m", "precipitation"];
/** The models the spread compares: the four the confidence card names. best_match stays in the
 *  blended values but not here — in Europe, North Africa and Turkey it IS the icon_seamless run,
 *  value for value, in North America the gfs_seamless run (48 % of 8,085 hours in 45 cities,
 *  16.09.2026). Counted twice, that model could never be set aside as the outlier (robustSpread). */
const SPREAD_MODELS = ["ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"];
const CODE_VARS = new Set(["weather_code"]);
const DETERMINISTIC = new Set(["is_day", "sunrise", "sunset"]);
/** Bearing variables must use a CIRCULAR mean (averaging 350° and 10° is 0°, not 180°). */
const isDirection = (base: string): boolean => base.includes("direction");

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function mean(xs: unknown[]): number {
  const f = xs.filter(isNum);
  return f.length ? f.reduce((a, b) => a + b, 0) / f.length : NaN;
}

/** Circular mean of bearings in degrees (vector average), normalized to [0, 360). */
function circularMean(xs: unknown[]): number {
  const f = xs.filter(isNum);
  if (!f.length) return NaN;
  let sx = 0;
  let sy = 0;
  for (const d of f) {
    const r = (d * Math.PI) / 180;
    sx += Math.cos(r);
    sy += Math.sin(r);
  }
  const a = (Math.atan2(sy, sx) * 180) / Math.PI;
  return (a + 360) % 360;
}

/** Blend one set of per-model values for [base]: consensus for codes, circular mean
 *  for bearings, arithmetic mean otherwise. */
function blendValues(base: string, vals: unknown[]): number | undefined {
  if (CODE_VARS.has(base)) return mode(vals);
  return isDirection(base) ? circularMean(vals) : mean(vals);
}

/** Spread of the models at one hour, robust against a single outlier: from four values on, the
 *  range once the one model farthest from the rest is set aside; with two or three, the full range
 *  (setting one aside would leave too little to speak of agreement). At the current hour a coarse
 *  grid cell on a coast or in the mountains often decides the whole range — of the city-hours with
 *  a four-model temperature range of 1.5 °C or more, 54 % shrank to less than half without their
 *  farthest model, and Zermatt would have read "low" in 75 % of its hours (16.09.2026). Rounded to
 *  0.01, so 18.6 − 17.5 reads 1.1 and not 1.1000000000000014. Callers pass at least two values. */
function robustSpread(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  const range = n >= 4 ? Math.min(s[n - 2] - s[0], s[n - 1] - s[1]) : s[n - 1] - s[0];
  return Math.round(range * 100) / 100;
}

/** Most frequent finite value; ties favour the first (highest-priority) model. */
function mode(xs: unknown[]): number | undefined {
  const f = xs.filter(isNum);
  if (!f.length) return undefined;
  const counts = new Map<number, number>();
  for (const x of f) counts.set(x, (counts.get(x) ?? 0) + 1);
  let best: number | undefined;
  let bestCount = 0;
  for (const x of f) {
    const c = counts.get(x)!;
    if (c > bestCount) {
      best = x;
      bestCount = c;
    }
  }
  return best;
}

/** Group a block's per-model keys by their base variable, in model-priority order. */
function groupByBase(block: Record<string, unknown>): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const model of MODELS) {
    const suffix = `_${model}`;
    for (const key of Object.keys(block)) {
      if (key.endsWith(suffix)) {
        const base = key.slice(0, -suffix.length);
        const list = groups.get(base) ?? [];
        list.push(key);
        groups.set(base, list);
      }
    }
  }
  return groups;
}

/** Index of the hourly slot `now` falls in ("2026-09-16T12:15" → the "…T12:00" slot), or -1.
 *  The alignment mapRawForecast uses for UV and visibility, without its fall-back to slot 0:
 *  a spread from some other hour would be a wrong statement, not a degraded one. */
function currentHourIndex(times: unknown, now: unknown): number {
  if (!Array.isArray(times) || typeof now !== "string" || now.length < 13) return -1;
  const hour = now.slice(0, 13);
  return times.findIndex((t) => typeof t === "string" && t.slice(0, 13) === hour);
}

/** Write `<var>_spread` for the current hour into `current`, from the per-model HOURLY values
 *  (Open-Meteo leaves `current` unsuffixed, so the spread cannot come from there — until
 *  16.09.2026 it was read from there, never existed, and the confidence card and the
 *  model-consensus insight stayed hidden on every city page). A spread needs at least two
 *  models with a value at that hour; otherwise the key is left out, never set to 0, because 0
 *  is a real reading: the models agree exactly. `spread_models` names the models that were
 *  compared (including one set aside as the outlier), so the page lists what was actually
 *  compared. Must run before the hourly per-model keys are collapsed. */
function addCurrentHourSpreads(current: Record<string, unknown>, hourly: Record<string, unknown>): void {
  const i = currentHourIndex(hourly.time, current.time);
  if (i < 0) return;
  const used = new Set<string>();
  for (const base of SPREAD_VARS) {
    const values: number[] = [];
    const models: string[] = [];
    for (const model of SPREAD_MODELS) {
      const series = hourly[`${base}_${model}`];
      const v = Array.isArray(series) ? series[i] : undefined;
      if (isNum(v)) {
        values.push(v);
        models.push(model);
      }
    }
    if (values.length < 2) continue;
    current[`${base}_spread`] = robustSpread(values);
    for (const m of models) used.add(m);
  }
  if (used.size > 0) current.spread_models = SPREAD_MODELS.filter((m) => used.has(m));
}

function collapseBlock(block: Record<string, unknown>): void {
  for (const [base, keys] of groupByBase(block)) {
    const series = keys.map((k) => block[k]);
    const arrays = series.filter(Array.isArray) as unknown[][];

    if (arrays.length > 0) {
      // Series (hourly/daily).
      if (DETERMINISTIC.has(base)) {
        block[base] = arrays[0];
      } else {
        const n = Math.min(...arrays.map((a) => a.length));
        const out: Array<number | null> = new Array(n);
        for (let i = 0; i < n; i++) {
          const v = blendValues(base, arrays.map((a) => a[i]));
          // A slot NO model filled stays null — "missing", exactly as a single-model body reports
          // it. It was 0: on the last day of a 16-day run every model is empty, so temperature
          // became 0 °C and weather_code 0 = clear sky, and the two-week strips ended in a sunny
          // "0° / 0°" day (15.09.2026). mapRawForecast drops such a day; hourly num(null) is 0 as before.
          out[i] = Number.isFinite(v as number) ? (v as number) : null;
        }
        block[base] = out;
      }
    } else {
      // Scalar (current).
      if (DETERMINISTIC.has(base)) {
        block[base] = series.find((v) => v != null) ?? null;
      } else {
        const v = blendValues(base, series);
        block[base] = Number.isFinite(v as number) ? (v as number) : 0;
      }
    }

    for (const k of keys) delete block[k];
  }
}

/** Collapse per-model keys in current/hourly/daily into blended base keys, in place.
 *  Returns the same object. Never throws on unexpected shapes. */
export function blendForecastBody(body: unknown): unknown {
  if (!body || typeof body !== "object") return body;
  const b = body as Record<string, unknown>;
  const block = (v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  // The model spreads for the current hour → forecast confidence. Additive: consumers that don't
  // read the *_spread keys are unaffected. Before the collapse, which deletes the per-model keys.
  const current = block(b.current);
  const hourly = block(b.hourly);
  if (current && hourly) addCurrentHourSpreads(current, hourly);
  for (const blk of ["current", "hourly", "daily", "minutely_15"]) {
    const target = block(b[blk]);
    if (target) collapseBlock(target);
  }
  return body;
}
