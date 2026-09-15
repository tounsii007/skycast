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

export const FORECAST_MODELS = "best_match,ecmwf_ifs025,icon_seamless,gfs_seamless,gem_seamless";
const MODELS = ["best_match", "ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"];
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

/** Spread (max−min) of the finite per-model values — a confidence signal. 0 with
 *  fewer than two contributing models. */
function spread(xs: unknown[]): number {
  const f = xs.filter(isNum);
  if (f.length < 2) return 0;
  return Math.max(...f) - Math.min(...f);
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

function collapseBlock(block: Record<string, unknown>, spreadFor?: string[]): void {
  for (const [base, keys] of groupByBase(block)) {
    const series = keys.map((k) => block[k]);
    const arrays = series.filter(Array.isArray) as unknown[][];

    // Expose the model spread for designated scalars (e.g. current temperature, wind,
    // precipitation) as confidence signals, BEFORE the per-model keys are deleted below.
    if (spreadFor && spreadFor.includes(base) && arrays.length === 0) {
      block[`${base}_spread`] = spread(series);
    }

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
  for (const blk of ["current", "hourly", "daily", "minutely_15"]) {
    const block = b[blk];
    if (block && typeof block === "object" && !Array.isArray(block)) {
      // Surface the current temperature/wind/precipitation model spreads → forecast
      // confidence. Additive: consumers that don't read the *_spread keys are unaffected.
      collapseBlock(
        block as Record<string, unknown>,
        blk === "current" ? ["temperature_2m", "wind_speed_10m", "precipitation"] : undefined,
      );
    }
  }
  return body;
}
