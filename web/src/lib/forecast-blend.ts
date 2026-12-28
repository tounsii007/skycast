// Server-side multi-model ENSEMBLE BLENDING for the forecast bodies of the city pages
// (lib/forecast-server), /api/forecast and /api/brief.
//
// A single model (Open-Meteo best_match) is a commodity; the mean of several models
// (best_match, ECMWF, ICON, GFS, GEM) usually beats any one of them. We request
// `&models=…`, which returns every variable suffixed per model (temperature_2m_ecmwf_ifs025, …).
// This collapses those per-model keys back into the plain base key (temperature_2m), so the
// downstream consumers — the client mapper, assertForecastShape, the SEO loader — are untouched.
//
// Continuous variables → mean. Categorical weather_code → model CONSENSUS (mode).
// Deterministic fields (is_day/sunrise/sunset) → first model (all models agree).
// Graceful: a body with no per-model keys (single-model, or the MET Norway
// fallback) passes through unchanged.
//
// Open-Meteo suffixes per model ONLY in hourly/daily (and minutely_15). `current` comes back
// unsuffixed even with `&models=…`, and its values are those of models=best_match alone —
// checked 16.09.2026: Munich 26.3 °C / 12.6 km/h / 47 % with and without the other models, ECMWF
// alone 21.7 / 11.5 / 73; New York and Tokyo likewise. Until then "now" was one model next to an
// hourly strip and a day range from five. So both the model spreads for "now" and the current
// values themselves are read from the per-model hourly series at the current hour; see
// addCurrentHourSpreads and addCurrentFromBlend.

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
/** Current values taken from the blend of the hourly series at current.time instead of from the
 *  unsuffixed `current` block (best_match alone). Measured 16.09.2026 over 8,040 hours in 45 cities:
 *  best_match's rounded "now" lay outside the day range printed in the same sentence ("26 °C …
 *  today between 14 and 25 °C", Munich that noon) in 4.8 % of the hours, and differed by 2° or more
 *  from the first hour of the strip in 9.8 % — a single-model page would show 2.1 %; from the blend,
 *  0 % and 1.4 %. Against 144 airport observations (METAR) the blend was also the closer "now":
 *  temperature off by 0.95 °C on average against 1.12 °C, humidity and wind likewise.
 *  Not taken from the blend: `precipitation` — in `current` it is the sum of the preceding
 *  15 minutes, in the hourly series the sum of the hour (Tokyo 0.2 mm against 0.6 mm), not the same
 *  quantity — and `is_day`, which the delivered block has exact to the quarter hour. */
const CURRENT_FROM_BLEND = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_speed_10m",
  "wind_gusts_10m",
  "wind_direction_10m",
  "pressure_msl",
  "cloud_cover",
];
/** The variables of a `current=` list that addCurrentFromBlend takes from the blend: the hourly
 *  series a request needs so its current values are blended (/api/brief asks for exactly these). */
export function currentVarsFromBlend(currentVars: string): string {
  return currentVars
    .split(",")
    .filter((v) => CURRENT_FROM_BLEND.includes(v))
    .join(",");
}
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

/** The blend of `base` at hourly slot `i` from its per-model series; undefined where no model has a
 *  value there, or where the body carries no per-model series for `base` at all. */
function blendedAt(hourly: Record<string, unknown>, base: string, i: number): number | undefined {
  const values = MODELS.map((model) => {
    const series = hourly[`${base}_${model}`];
    return Array.isArray(series) ? series[i] : undefined;
  });
  const v = blendValues(base, values);
  return isNum(v) ? v : undefined;
}

/** A bearing interpolated the short way round: from 350° to 10°, halfway is 0°, not 180°. */
function lerpBearing(a: number, b: number, f: number): number {
  const turn = ((b - a + 540) % 360) - 180;
  return (a + turn * f + 360) % 360;
}

/** Replace the current values in CURRENT_FROM_BLEND with the blend at current.time: the blended
 *  hour current.time falls in, moved toward the next hour by the minutes past — as Open-Meteo's own
 *  current value moves between two hours (Munich 13:45: 25.2 °C between 26.2 and 24.9). Where the
 *  hour is missing or no model has a value, the delivered value stays: best_match is a degraded
 *  "now", not a wrong one. Where only the next hour is missing (the end of a series — /api/brief
 *  fetches two hours) the hour itself is used. Must run before the hourly per-model keys are
 *  collapsed; a body without them (single model, MET Norway) keeps its current block as it is. */
function addCurrentFromBlend(current: Record<string, unknown>, hourly: Record<string, unknown>): void {
  const i = currentHourIndex(hourly.time, current.time);
  if (i < 0) return;
  const minutes = Number(String(current.time).slice(14, 16));
  const f = minutes > 0 && minutes < 60 ? minutes / 60 : 0;
  for (const base of CURRENT_FROM_BLEND) {
    const here = blendedAt(hourly, base, i);
    if (here === undefined) continue;
    const next = f > 0 ? blendedAt(hourly, base, i + 1) : undefined;
    current[base] =
      next === undefined ? here : isDirection(base) ? lerpBearing(here, next, f) : here + (next - here) * f;
  }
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
        const n = Array.isArray(block.time) ? block.time.length : Math.max(...arrays.map((a) => a.length));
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
        block[base] = series.find((v) => v != null) ?? block[base] ?? null;
      } else {
        const v = blendValues(base, series);
        block[base] = isNum(v) ? v : isNum(block[base]) ? block[base] : null;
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
  // The model spreads for the current hour → forecast confidence (additive: consumers that don't
  // read the *_spread keys are unaffected), and the current values from the blend of that hour.
  // Before the collapse, which deletes the per-model keys. Should Open-Meteo ever suffix `current`
  // itself, collapsing it below puts its own per-model "now" over these.
  const current = block(b.current);
  const hourly = block(b.hourly);
  if (current && hourly) {
    addCurrentHourSpreads(current, hourly);
    addCurrentFromBlend(current, hourly);
  }
  for (const blk of ["current", "hourly", "daily", "minutely_15"]) {
    const target = block(b[blk]);
    if (target) collapseBlock(target);
  }
  return body;
}
