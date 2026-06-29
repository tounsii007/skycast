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

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function mean(xs: unknown[]): number {
  const f = xs.filter(isNum);
  return f.length ? f.reduce((a, b) => a + b, 0) / f.length : NaN;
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
        const out: number[] = new Array(n);
        for (let i = 0; i < n; i++) {
          const vals = arrays.map((a) => a[i]);
          const v = CODE_VARS.has(base) ? mode(vals) : mean(vals);
          out[i] = Number.isFinite(v as number) ? (v as number) : 0;
        }
        block[base] = out;
      }
    } else {
      // Scalar (current).
      if (DETERMINISTIC.has(base)) {
        block[base] = series.find((v) => v != null) ?? null;
      } else if (CODE_VARS.has(base)) {
        block[base] = mode(series) ?? 0;
      } else {
        const m = mean(series);
        block[base] = Number.isFinite(m) ? m : 0;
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
  for (const blk of ["current", "hourly", "daily"]) {
    const block = b[blk];
    if (block && typeof block === "object" && !Array.isArray(block)) {
      collapseBlock(block as Record<string, unknown>);
    }
  }
  return body;
}
