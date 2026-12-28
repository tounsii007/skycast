// Per-city CLIMATE-CHANGE projection core (the /climate/<city>/future dashboard and
// its temperature-change / heat-risk / rainfall-change deep pages).
//
// Distinct from lib/climate.ts, which describes the RECENT climate from the ERA5
// reanalysis (what the weather has been). THIS module describes the FUTURE climate
// from the Open-Meteo CMIP6 Climate API: 7 high-resolution global models, statistically
// downscaled to ~10 km and bias-corrected to ERA5-Land, with daily series to 2050.
//
// Method (the professionally-correct one for a small model ensemble):
//   • Two fixed windows — a 1991–2020 WMO baseline and a 2031–2050 future period.
//   • Each metric is computed PER MODEL for both windows, then the per-model DIFFERENCE
//     (future − baseline) is averaged across models. Taking the difference first cancels
//     each model's systematic bias, so the change signal is far more robust than any
//     single model's absolute value (which can run several °C hot or cold — see NICAM
//     vs FGOALS). The model spread (min/max of the per-model deltas) is carried through
//     as an honest uncertainty range, and "agreement" reports how many models concur on
//     the sign of the change.
//
// Cost: a full 7-model × 4-variable × 50-year pull is a heavy, call-weighted request, so
// it is computed at most once per city (rounded coordinate) and cached in Redis for
// months — climate projections are static. A hot page render never touches the upstream.
import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch } from "@/lib/server/upstream";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { numRange } from "@/lib/i18n-punctuation";

/** The 7 high-resolution CMIP6/HighResMIP models Open-Meteo exposes (exact identifiers). */
export const CLIMATE_MODELS = [
  "CMCC_CM2_VHR4",
  "FGOALS_f3_H",
  "HiRAM_SIT_HR",
  "MRI_AGCM3_2_S",
  "EC_Earth3P_HR",
  "MPI_ESM1_2_XR",
  "NICAM16_8S",
] as const;
export type ClimateModel = (typeof CLIMATE_MODELS)[number];

/** WMO-style reference period (the "normal" everything is measured against). */
export const BASELINE_PERIOD = { start: "1991-01-01", end: "2020-12-31", startYear: 1991, endYear: 2020 } as const;
/** Mid-century future period (the user-facing "2031–2050 vs 1991–2020" comparison). */
export const FUTURE_PERIOD = { start: "2031-01-01", end: "2050-12-31", startYear: 2031, endYear: 2050 } as const;

/** The period as a user-facing year span, in the range notation of the page language —
 *  「1991〜2020」 in Japanese, "1991–2020" everywhere else.
 *
 *  Both constants carried a ready-made `label` string before, and a constant has no language:
 *  the Japanese page printed 「1991–2020年」 next to the very sentences this campaign was
 *  fixing. The years stay data; the DASH is a rendering decision and belongs to the caller. */
export function periodLabel(p: { startYear: number; endYear: number }, lang: string): string {
  return numRange(p.startYear, p.endYear, lang);
}

/** Daily variables requested from every model. The last three power the extended hazard
 *  indicators (heat-stress, water balance, fire weather) and ride along in the SAME batched
 *  request — no extra HTTP call. Not every model carries wind (2 of 7 omit it); such a model
 *  is simply excluded from the affected metric, never zero-filled. */
const DAILY_VARS = [
  "temperature_2m_mean",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_sum",
  "relative_humidity_2m_mean",
  "et0_fao_evapotranspiration_sum",
  "wind_speed_10m_max",
] as const;

/* ----------------------------- pure computation ---------------------------- */

/** Raw per-model daily series for one window. Arrays are index-aligned with `dates`. The
 *  humidity/evapotranspiration/wind series are optional — a model that omits one drops out of
 *  the metric that needs it (rather than being counted as zero). */
export interface DailySeries {
  dates: string[];
  mean: Array<number | null>;
  max: Array<number | null>;
  min: Array<number | null>;
  precip: Array<number | null>;
  rh?: Array<number | null>;
  et0?: Array<number | null>;
  wind?: Array<number | null>;
}

/** The set of climate indicators computed for a single model over a single window,
 *  all expressed as PER-YEAR figures so baseline and future are directly comparable. */
export interface PeriodStats {
  years: number; // distinct calendar years with data
  meanTemp: number; // annual mean of daily-mean temperature (°C)
  hotDays: number; // Tmax ≥ 30 °C  (days/yr)
  veryHotDays: number; // Tmax ≥ 35 °C  (days/yr) — extreme-heat tail
  summerDays: number; // Tmax ≥ 25 °C  (days/yr)
  iceDays: number; // Tmax < 0 °C   (days/yr)
  frostDays: number; // Tmin < 0 °C   (days/yr)
  tropicalNights: number; // Tmin ≥ 20 °C  (nights/yr)
  humidHeatDays: number | null; // Tmax ≥ 30 °C AND RH ≥ 60 % (days/yr); null if no humidity data
  waterBalance: number | null; // annual Σ(precip − ET0), mm/yr; null if no evapotranspiration data
  fireWeatherDays: number | null; // Tmax ≥ 30 °C, precip < 1 mm, wind ≥ 25 km/h; null if no wind data
  annualPrecip: number; // mm/yr
  wetDays: number; // precip ≥ 1 mm  (days/yr)
  heavyRainDays: number; // precip ≥ 20 mm (days/yr)
  maxDailyPrecip: number; // mean annual wettest-day total, Rx1day (mm)
  hdd: number; // heating degree-days, base 18 °C (per yr)
  cdd: number; // cooling degree-days, base 18 °C (per yr)
  /** Per meteorological season: mean temperature (°C) and total precipitation (mm/yr). */
  seasons: Record<Season, { temp: number; precip: number }>;
  /** Ensemble-input helper: this model's per-year annual-mean temperature, for the trajectory. */
  annualTemp: Array<{ year: number; temp: number }>;
}

export type Season = "DJF" | "MAM" | "JJA" | "SON";
const SEASONS: Season[] = ["DJF", "MAM", "JJA", "SON"];
const seasonOfMonth = (m0: number): Season => {
  if (m0 === 11 || m0 <= 1) return "DJF";
  if (m0 <= 4) return "MAM";
  if (m0 <= 7) return "JJA";
  return "SON";
};

const finite = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1;
const yearOf = (iso: string) => Number(iso.slice(0, 4));
const round1 = (v: number) => Math.round(v * 10) / 10;
const roundN = (v: number, d = 1) => { const f = 10 ** d; return Math.round(v * f) / f; };
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/** How many valid mean-temperature samples a model must have in a window to be usable
 *  (guards against a model that returns mostly nulls for a coordinate). ~5 years of days. */
const MIN_VALID_DAYS = 5 * 300;

/** Compute all per-year climate indicators for one model's daily series over one window.
 *  Returns null if the series is too sparse to trust. */
export function computePeriodStats(s: DailySeries): PeriodStats | null {
  const n = s.dates.length;
  if (!n) return null;

  // Derive a usable daily mean where the model omitted it: (max+min)/2.
  const meanAt = (i: number): number | null => {
    if (finite(s.mean[i])) return s.mean[i] as number;
    if (finite(s.max[i]) && finite(s.min[i])) return ((s.max[i] as number) + (s.min[i] as number)) / 2;
    return null;
  };

  let validMean = 0;
  const yearSet = new Set<number>();
  let hot = 0, summer = 0, ice = 0, frost = 0, tropical = 0, wet = 0, heavy = 0;
  let precipTotal = 0, hdd = 0, cdd = 0;
  // Extended hazard accumulators + their input-availability counters (a model missing an input
  // is excluded from that metric rather than zero-filled).
  let veryHot = 0, humidHeat = 0, fire = 0, wbTotal = 0;
  let validHumid = 0, validEt0 = 0, validWind = 0;
  const meanByYear = new Map<number, number[]>();
  const precipMaxByYear = new Map<number, number>();
  const seasonTemp: Record<Season, number[]> = { DJF: [], MAM: [], JJA: [], SON: [] };
  const seasonPrecip: Record<Season, number> = { DJF: 0, MAM: 0, JJA: 0, SON: 0 };

  for (let i = 0; i < n; i++) {
    const iso = s.dates[i];
    const y = yearOf(iso);
    yearSet.add(y);
    const season = seasonOfMonth(monthOf(iso));
    const tmean = meanAt(i);
    const tmax = s.max[i];
    const tmin = s.min[i];
    const p = s.precip[i];

    if (finite(tmean)) {
      validMean++;
      hdd += Math.max(0, 18 - tmean);
      cdd += Math.max(0, tmean - 18);
      (meanByYear.get(y) ?? meanByYear.set(y, []).get(y)!).push(tmean);
      seasonTemp[season].push(tmean);
    }
    if (finite(tmax)) {
      if (tmax >= 30) hot++;
      if (tmax >= 35) veryHot++;
      if (tmax >= 25) summer++;
      if (tmax < 0) ice++;
    }
    if (finite(tmin)) {
      if (tmin < 0) frost++;
      if (tmin >= 20) tropical++;
    }
    if (finite(p)) {
      precipTotal += p;
      seasonPrecip[season] += p;
      if (p >= 1) wet++;
      if (p >= 20) heavy++;
      const prev = precipMaxByYear.get(y) ?? 0;
      if (p > prev) precipMaxByYear.set(y, p);
    }
    // Extended indicators (each guarded by the availability of its own inputs).
    const rh = s.rh?.[i];
    const et0 = s.et0?.[i];
    const wind = s.wind?.[i];
    if (finite(tmax) && finite(rh)) {
      validHumid++;
      if (tmax >= 30 && rh >= 60) humidHeat++;
    }
    if (finite(p) && finite(et0)) {
      validEt0++;
      wbTotal += p - et0;
    }
    if (finite(tmax) && finite(p) && finite(wind)) {
      validWind++;
      if (tmax >= 30 && p < 1 && wind >= 25) fire++;
    }
  }

  if (validMean < MIN_VALID_DAYS) return null;
  const years = Math.max(1, yearSet.size);

  const annualTemp = [...meanByYear.entries()]
    .filter(([, vals]) => vals.length >= 300) // near-complete years only
    .map(([year, vals]) => ({ year, temp: round1(mean(vals)) }))
    .sort((a, b) => a.year - b.year);

  const rx1 = [...precipMaxByYear.values()];
  const seasons = SEASONS.reduce((acc, se) => {
    acc[se] = { temp: seasonTemp[se].length ? round1(mean(seasonTemp[se])) : NaN, precip: roundN(seasonPrecip[se] / years, 0) };
    return acc;
  }, {} as Record<Season, { temp: number; precip: number }>);

  return {
    years,
    meanTemp: round1(mean([...meanByYear.values()].flat())),
    hotDays: roundN(hot / years, 1),
    veryHotDays: roundN(veryHot / years, 1),
    summerDays: roundN(summer / years, 1),
    iceDays: roundN(ice / years, 1),
    frostDays: roundN(frost / years, 1),
    tropicalNights: roundN(tropical / years, 1),
    humidHeatDays: validHumid > 0 ? roundN(humidHeat / years, 1) : null,
    waterBalance: validEt0 > 0 ? roundN(wbTotal / years, 0) : null,
    fireWeatherDays: validWind > 0 ? roundN(fire / years, 1) : null,
    annualPrecip: roundN(precipTotal / years, 0),
    wetDays: roundN(wet / years, 1),
    heavyRainDays: roundN(heavy / years, 1),
    maxDailyPrecip: rx1.length ? round1(mean(rx1)) : 0,
    hdd: Math.round(hdd / years),
    cdd: Math.round(cdd / years),
    seasons,
    annualTemp,
  };
}

/** One climate indicator's baseline → future change, with the ensemble spread. */
export interface ProjMetric {
  baseline: number;
  future: number;
  delta: number; // ensemble-mean of the per-model (future − baseline) deltas
  deltaLow: number; // most-conservative model delta (min)
  deltaHigh: number; // most-extreme model delta (max)
  pctChange: number | null; // (future/baseline − 1)·100 for volume metrics; null for temps / day-counts
  agreement: number; // 0..1 — fraction of models whose delta shares the ensemble sign
}

export interface SeasonChange {
  season: Season;
  tempBaseline: number;
  tempFuture: number;
  tempDelta: number;
  precipBaseline: number;
  precipFuture: number;
  precipPct: number | null;
}

/** The complete, cache-serialisable projection for a city — the single object every
 *  /climate/<city>/… sub-page reads from. */
export interface ClimateProjection {
  latitude: number;
  longitude: number;
  hemisphere: "N" | "S";
  models: ClimateModel[]; // the models that actually returned usable data
  computedAt: string; // ISO — when this projection was computed server-side
  meanTemp: ProjMetric;
  hotDays: ProjMetric;
  veryHotDays: ProjMetric;
  summerDays: ProjMetric;
  iceDays: ProjMetric;
  frostDays: ProjMetric;
  tropicalNights: ProjMetric;
  /** Extended hazards — null when too few models carry the required input variable. */
  humidHeatDays: ProjMetric | null;
  waterBalance: ProjMetric | null;
  fireWeatherDays: ProjMetric | null;
  annualPrecip: ProjMetric;
  heavyRainDays: ProjMetric;
  wetDays: ProjMetric;
  maxDailyPrecip: ProjMetric;
  hdd: ProjMetric;
  cdd: ProjMetric;
  /** Warm/cold half-year precipitation, chosen by hemisphere (warm = JJA in N, DJF in S). */
  warmSeasonPrecip: ProjMetric;
  coldSeasonPrecip: ProjMetric;
  seasons: SeasonChange[]; // DJF, MAM, JJA, SON
  /** Ensemble-mean annual-mean temperature per year (both windows; 2021–2030 gap left empty). */
  trajectory: Array<{ year: number; temp: number }>;
}

const sign = (v: number) => (v > 0 ? 1 : v < 0 ? -1 : 0);

/** Diverging blue→white→red ramp (Ed-Hawkins-style) for a temperature anomaly in °C,
 *  saturating at ±`span`. Returns an rgb() string — a deliberate data encoding, not a
 *  theme token. Pure, so it lives here with the projection maths and is unit-tested. */
export function anomalyColor(anomaly: number, span = 3): string {
  const t = Math.max(-1, Math.min(1, anomaly / span));
  const cold = [44, 123, 182]; // #2c7bb6
  const midc = [247, 247, 247]; // #f7f7f7
  const hot = [215, 25, 28]; // #d7191c
  const lerp = (a: number[], b: number[], f: number) => a.map((x, i) => Math.round(x + (b[i] - x) * f));
  const rgb = t < 0 ? lerp(midc, cold, -t) : lerp(midc, hot, t);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/** Build a ProjMetric from the per-model baseline/future values. `volume` metrics also
 *  carry a % change (precipitation, degree-days); temperatures and day-counts do not. */
function metric(baseVals: number[], futVals: number[], opts?: { volume?: boolean; decimals?: number }): ProjMetric {
  const d = opts?.decimals ?? 1;
  const deltas = baseVals.map((b, i) => futVals[i] - b);
  const baseline = roundN(mean(baseVals), d);
  const future = roundN(mean(futVals), d);
  const delta = roundN(mean(deltas), d);
  const deltaLow = roundN(Math.min(...deltas), d);
  const deltaHigh = roundN(Math.max(...deltas), d);
  const s = sign(delta);
  const agreement = deltas.length ? deltas.filter((x) => sign(x) === s).length / deltas.length : 0;
  const pctChange = opts?.volume && baseline > 0 ? Math.round(((future - baseline) / baseline) * 100) : null;
  return { baseline, future, delta, deltaLow, deltaHigh, pctChange, agreement: roundN(agreement, 2) };
}

/** Assemble the ensemble projection from each model's two-window stats. Returns null when
 *  fewer than 2 models produced usable data for BOTH windows (nothing trustworthy to show). */
export function buildProjection(
  lat: number,
  lon: number,
  perModel: Array<{ model: ClimateModel; baseline: PeriodStats | null; future: PeriodStats | null }>,
): ClimateProjection | null {
  const usable = perModel.filter((m) => m.baseline && m.future) as Array<{ model: ClimateModel; baseline: PeriodStats; future: PeriodStats }>;
  if (usable.length < 2) return null;

  const pick = (sel: (p: PeriodStats) => number, opts?: { volume?: boolean; decimals?: number }) =>
    metric(usable.map((m) => sel(m.baseline)), usable.map((m) => sel(m.future)), opts);

  /** Like `pick`, but for metrics a model may lack (returns null there): keep only the models
   *  that carry the value in BOTH windows, and require ≥2 of them or the whole metric is null. */
  const pickOpt = (sel: (p: PeriodStats) => number | null, opts?: { volume?: boolean; decimals?: number }): ProjMetric | null => {
    const pairs = usable
      .map((m) => [sel(m.baseline), sel(m.future)] as const)
      .filter((pr): pr is readonly [number, number] => finite(pr[0]) && finite(pr[1]));
    if (pairs.length < 2) return null;
    return metric(pairs.map((p) => p[0]), pairs.map((p) => p[1]), opts);
  };

  const hemisphere: "N" | "S" = lat >= 0 ? "N" : "S";
  const warm: Season = hemisphere === "N" ? "JJA" : "DJF";
  const cold: Season = hemisphere === "N" ? "DJF" : "JJA";

  const seasons: SeasonChange[] = SEASONS.map((se) => {
    const tB = usable.map((m) => m.baseline.seasons[se].temp).filter(Number.isFinite);
    const tF = usable.map((m) => m.future.seasons[se].temp).filter(Number.isFinite);
    const pB = usable.map((m) => m.baseline.seasons[se].precip);
    const pF = usable.map((m) => m.future.seasons[se].precip);
    const tempBaseline = round1(mean(tB));
    const tempFuture = round1(mean(tF));
    const precipBaseline = Math.round(mean(pB));
    const precipFuture = Math.round(mean(pF));
    return {
      season: se,
      tempBaseline,
      tempFuture,
      tempDelta: round1(tempFuture - tempBaseline),
      precipBaseline,
      precipFuture,
      precipPct: precipBaseline > 0 ? Math.round(((precipFuture - precipBaseline) / precipBaseline) * 100) : null,
    };
  });

  // Ensemble-mean annual temperature per year, across models that have that year.
  const yearTemps = new Map<number, number[]>();
  for (const m of usable) {
    for (const { year, temp } of [...m.baseline.annualTemp, ...m.future.annualTemp]) {
      (yearTemps.get(year) ?? yearTemps.set(year, []).get(year)!).push(temp);
    }
  }
  const trajectory = [...yearTemps.entries()]
    .map(([year, temps]) => ({ year, temp: round1(mean(temps)) }))
    .sort((a, b) => a.year - b.year);

  return {
    latitude: lat,
    longitude: lon,
    hemisphere,
    models: usable.map((m) => m.model),
    computedAt: new Date().toISOString(),
    meanTemp: pick((p) => p.meanTemp),
    hotDays: pick((p) => p.hotDays),
    veryHotDays: pick((p) => p.veryHotDays),
    summerDays: pick((p) => p.summerDays),
    iceDays: pick((p) => p.iceDays),
    frostDays: pick((p) => p.frostDays),
    tropicalNights: pick((p) => p.tropicalNights),
    humidHeatDays: pickOpt((p) => p.humidHeatDays),
    waterBalance: pickOpt((p) => p.waterBalance, { decimals: 0 }),
    fireWeatherDays: pickOpt((p) => p.fireWeatherDays),
    annualPrecip: pick((p) => p.annualPrecip, { volume: true, decimals: 0 }),
    heavyRainDays: pick((p) => p.heavyRainDays),
    wetDays: pick((p) => p.wetDays),
    maxDailyPrecip: pick((p) => p.maxDailyPrecip, { volume: true }),
    hdd: pick((p) => p.hdd, { volume: true, decimals: 0 }),
    cdd: pick((p) => p.cdd, { volume: true, decimals: 0 }),
    warmSeasonPrecip: pick((p) => p.seasons[warm].precip, { volume: true, decimals: 0 }),
    coldSeasonPrecip: pick((p) => p.seasons[cold].precip, { volume: true, decimals: 0 }),
    seasons,
    trajectory,
  };
}

/* ------------------------------- fetch + cache ----------------------------- */

interface ClimateApiResponse {
  latitude: number;
  longitude: number;
  daily?: { time?: string[] } & Record<string, Array<number | null>>;
}

/** Pull one window (all models, all daily vars) and split it into per-model DailySeries. */
async function fetchWindow(lat: number, lon: number, start: string, end: string, signal?: AbortSignal): Promise<Map<ClimateModel, DailySeries>> {
  const url = applyOpenMeteoKey(
    `${OM.climate}?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}` +
      `&models=${CLIMATE_MODELS.join(",")}&daily=${DAILY_VARS.join(",")}`,
  );
  const res = await ssrFetch(url, { revalidate: PROJECTION_REVALIDATE_S, timeoutMs: PROJECTION_TIMEOUT_MS, signal });
  if (!res.ok) throw new Error(`climate_projection_${res.status}`);
  const json = (await res.json()) as ClimateApiResponse;
  const daily = json.daily ?? {};
  const dates = (daily.time as string[] | undefined) ?? [];
  const out = new Map<ClimateModel, DailySeries>();
  for (const model of CLIMATE_MODELS) {
    out.set(model, {
      dates,
      mean: daily[`temperature_2m_mean_${model}`] ?? [],
      max: daily[`temperature_2m_max_${model}`] ?? [],
      min: daily[`temperature_2m_min_${model}`] ?? [],
      precip: daily[`precipitation_sum_${model}`] ?? [],
      rh: daily[`relative_humidity_2m_mean_${model}`] ?? [],
      et0: daily[`et0_fao_evapotranspiration_sum_${model}`] ?? [],
      wind: daily[`wind_speed_10m_max_${model}`] ?? [],
    });
  }
  return out;
}

/** Redis TTL (seconds) — projections are static, so cache for months. Env-tunable. */
const PROJECTION_REDIS_TTL_S = Number(process.env.CLIMATE_PROJECTION_TTL_S) > 0 ? Number(process.env.CLIMATE_PROJECTION_TTL_S) : 180 * 24 * 60 * 60;
/** ISR revalidate for the underlying upstream fetch (mirrors the Redis TTL, capped for fetch). */
const PROJECTION_REVALIDATE_S = 30 * 24 * 60 * 60;
/** These are big, slow, call-weighted requests fetched at most once per city — a generous
 *  wall-clock budget (not the tight 6 s archive default), since nothing hot ever waits on it.
 *
 *  25_000 -> 15_000 am 08.10.2026, auf Ansage des Betreibers. Begruendung und Messung:
 *
 *  • In der Abnahme von v1.39.60 (31 Minuten, 12.989 Seiten) blieb GENAU EINE Anfruf ueber 20 s
 *    uebrig: `rt=26,012` auf /zh/climate/luzhou/future. Das waren diese 25 s plus Render-Nachlauf —
 *    also kein Loch, sondern ein Budget, das greift, nur ueber der Abnahmegrenze von 20 s gesetzt.
 *    Eine Grenze von 20 s war damit per Konstruktion unerreichbar.
 *  • Die zwei Fenster unten laufen in EINEM `Promise.all` (`fetchWindow` fuer BASELINE_PERIOD und
 *    FUTURE_PERIOD), die Decke ist also das LAENGERE der beiden und nicht ihre Summe. 15 s ergeben
 *    eine Seitendecke von ~16 s — unter 20 s, und weit unter nginx' `proxy_read_timeout 75s`.
 *  • Diese Frist bindet ueberhaupt erst, seit `ssrFetch` sie als Wanduhr fuehrt (v1.39.57). Vorher
 *    war `timeoutMs` nur ein `AbortSignal` an einem cachebaren `fetch`, und das erreicht die
 *    Cache-Arbeit nicht, die Nexts Ersatz-`fetch` davor verrichtet — siehe lib/server/deadline.ts.
 *    Dass in der Abnahme 26 s und nicht 75 s zu sehen waren, ist der Beleg dafuer.
 *
 *  Was es kostet: mehr `/climate/<ort>/future`-Seiten zeigen ihren Ausweichzweig. Was es NICHT kostet:
 *  die Indexierung — `getClimateProjectionProbeCached` laeuft durch `probeUpstream`, und
 *  components/seo/climate/render.tsx gated ueber `gateHasData`, ein Zeitablauf kann also keine
 *  echte Stadt auf noindex setzen (lib/seo/data-probe). Es bleibt die ISR-Abwaegung: eine
 *  degradierte Seite haelt ihr Fenster.
 *
 *  ACHTUNG beim Nachstellen per Umgebung: `CLIMATE_PROJECTION_TIMEOUT_MS` erreicht die Container
 *  NICHT ueber `/opt/weathervio/.env` — die Compose-`environment:`-Bloecke von `frontend` und
 *  `backend` fuehren den Schluessel nicht, und nur gelistete Schluessel werden interpoliert. Der
 *  einzige Env-Weg ist `web/.env.local` (das `env_file` beider Dienste). Deshalb steht der Wert
 *  hier als Vorgabe und nicht in einer .env. Gleiches gilt fuer SSR_UPSTREAM_* in .env.example. */
export const PROJECTION_TIMEOUT_MS = Math.max(5_000, Math.min(60_000, Number(process.env.CLIMATE_PROJECTION_TIMEOUT_MS) || 15_000));

// L1 in-process cache + in-flight de-dupe, so a burst of crawler hits on the same city
// computes once (the L2 Redis populate races otherwise).
const l1 = new Map<string, { proj: ClimateProjection; expires: number }>();
const inflight = new Map<string, Promise<ClimateProjection | null>>();
const L1_TTL_MS = 6 * 60 * 60_000;
const L1_MAX = 300;

function cacheKey(lat: number, lon: number): string {
  return `climproj:v1:${lat.toFixed(2)},${lon.toFixed(2)}`;
}

/**
 * The climate-change projection for a coordinate, computed once and cached for months
 * across replicas (Redis L2) and in-process (L1). Returns null when the upstream is
 * unreachable or too few models cover the point — callers render a graceful fallback,
 * exactly like the ERA5 climate page. Never throws.
 */
export async function getClimateProjection(lat: number, lon: number, signal?: AbortSignal): Promise<ClimateProjection | null> {
  const key = cacheKey(lat, lon);
  const now = Date.now();
  const hit = l1.get(key);
  if (hit && hit.expires > now) return hit.proj;

  const shared = await cacheGet<ClimateProjection>(key);
  if (shared) {
    l1.set(key, { proj: shared, expires: now + L1_TTL_MS });
    return shared;
  }

  const existing = inflight.get(key);
  if (existing) return existing;

  const p = (async (): Promise<ClimateProjection | null> => {
    try {
      const [base, fut] = await Promise.all([
        fetchWindow(lat, lon, BASELINE_PERIOD.start, BASELINE_PERIOD.end, signal),
        fetchWindow(lat, lon, FUTURE_PERIOD.start, FUTURE_PERIOD.end, signal),
      ]);
      const perModel = CLIMATE_MODELS.map((model) => ({
        model,
        baseline: computePeriodStats(base.get(model)!),
        future: computePeriodStats(fut.get(model)!),
      }));
      const proj = buildProjection(lat, lon, perModel);
      if (!proj) return null;
      if (l1.size >= L1_MAX) {
        const oldest = l1.keys().next().value;
        if (oldest !== undefined) l1.delete(oldest);
      }
      l1.set(key, { proj, expires: now + L1_TTL_MS });
      await cacheSet(key, proj, PROJECTION_REDIS_TTL_S); // best-effort
      return proj;
    } catch {
      return null; // upstream unreachable / throttled → graceful fallback (never cached)
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return p;
}

/** True when a projection is complete enough to index the page (needs the ensemble core). */
export function hasProjectionData(p: ClimateProjection | null): p is ClimateProjection {
  return !!p && p.models.length >= 2 && Number.isFinite(p.meanTemp.delta) && p.trajectory.length >= 10;
}

/** Test seam: clear the in-process cache between cases. */
export function __clearProjectionCache(): void {
  l1.clear();
  inflight.clear();
}
