// Historische Wetterdaten (/climate) — the pure, unit-tested climatology core:
// WMO-method climate normals (1991-2020), anomalies + percentile class, records,
// heating/cooling/growing degree-days, ETCCDI threshold-day counts, and an
// ordinary-least-squares decadal temperature trend — plus the mapper + multi-fetch
// loader over the keyless ERA5 archive (archive-api.open-meteo.com, ~5-day latency).
//
// Distinct from the 14-30 day Rückblick (/history): this works on the multi-decade
// archive and frames everything against a fixed 1991-2020 baseline (CLINO).
import { num } from "./weathervio-api";
import type { ArchiveResponse, ClimateSet } from "./climate-fields";
import { numRange } from "./i18n-punctuation";

/* ------------------------------ pure helpers ------------------------------- */

const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1; // 0..11
const yearOf = (iso: string) => Number(iso.slice(0, 4));
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Mean of a numeric array (0 for empty). */
function mean(a: number[]): number {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
}

/** Linear-interpolated quantile (type-7) of an already-SORTED ascending array. */
export function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * Math.max(0, Math.min(1, q));
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export type PercentileClass = "muchAbove" | "above" | "near" | "below";

/** Classify a value against a baseline sample: >p90 muchAbove, >p66.6 above,
 *  ≥p33.3 near, else below (Copernicus/WMO tercile+90th thresholds). */
export function percentileClass(value: number, baseline: number[]): PercentileClass {
  if (baseline.length < 3) return "near";
  const s = [...baseline].sort((a, b) => a - b);
  if (value > quantile(s, 0.9)) return "muchAbove";
  if (value > quantile(s, 0.666)) return "above";
  if (value >= quantile(s, 0.333)) return "near";
  return "below";
}

/** Per-calendar-month mean of `values` over the date range; null for a month with
 *  no data (so an incomplete baseline shows a gap rather than a wrong 0). */
export function monthlyMeans(dates: string[], values: Array<number | null>): Array<number | null> {
  const buckets: number[][] = Array.from({ length: 12 }, () => []);
  for (let i = 0; i < dates.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(Number(v))) continue;
    buckets[monthOf(dates[i])].push(Number(v));
  }
  return buckets.map((b) => (b.length ? round1(mean(b)) : null));
}

/** Per-calendar-month TOTAL precipitation normal = (sum over the window) / #years. */
export function monthlyPrecipNormal(dates: string[], precip: Array<number | null>): Array<number | null> {
  const sums = Array.from({ length: 12 }, () => 0);
  const present = Array.from({ length: 12 }, () => false);
  const years = new Set<number>();
  for (let i = 0; i < dates.length; i++) {
    const v = precip[i];
    years.add(yearOf(dates[i]));
    if (v == null || !Number.isFinite(Number(v))) continue;
    sums[monthOf(dates[i])] += Number(v);
    present[monthOf(dates[i])] = true;
  }
  const ny = Math.max(1, years.size);
  return sums.map((s, m) => (present[m] ? round1(s / ny) : null));
}

/** Per-calendar-month mean number of WET days — daily precipitation ≥ `threshold` mm (the WMO
 *  1 mm convention) — = (count over the window) / #years. Divided by the days of the month this is
 *  the chance that a given day is wet, which is what a traveller means by "chance of rain". null
 *  for a month with no data, so an incomplete baseline shows a gap rather than a wrong 0. */
export function monthlyWetDays(dates: string[], precip: Array<number | null>, threshold = 1): Array<number | null> {
  const counts = Array.from({ length: 12 }, () => 0);
  const present = Array.from({ length: 12 }, () => false);
  const years = new Set<number>();
  for (let i = 0; i < dates.length; i++) {
    const v = precip[i];
    years.add(yearOf(dates[i]));
    if (v == null || !Number.isFinite(Number(v))) continue;
    const m = monthOf(dates[i]);
    present[m] = true;
    if (Number(v) >= threshold) counts[m]++;
  }
  const ny = Math.max(1, years.size);
  return counts.map((c, m) => (present[m] ? round1(c / ny) : null));
}

export interface DegreeDays {
  hdd: number; // heating degree days, base 18
  cdd: number; // cooling degree days, base 18
  gdd: number; // growing degree days, base 10
}

/** Degree-day integrals over a daily series. HDD=Σmax(18−Tmean,0),
 *  CDD=Σmax(Tmean−18,0), GDD=Σmax((Tmax+Tmin)/2−10,0). */
export function degreeDays(means: number[], maxes: number[], mins: number[]): DegreeDays {
  let hdd = 0;
  let cdd = 0;
  let gdd = 0;
  for (let i = 0; i < means.length; i++) {
    hdd += Math.max(0, 18 - means[i]);
    cdd += Math.max(0, means[i] - 18);
  }
  for (let i = 0; i < maxes.length; i++) gdd += Math.max(0, (maxes[i] + mins[i]) / 2 - 10);
  return { hdd: Math.round(hdd), cdd: Math.round(cdd), gdd: Math.round(gdd) };
}

export interface ThresholdDays {
  frost: number; // Tmin < 0
  ice: number; // Tmax < 0
  summer: number; // Tmax ≥ 25
  hot: number; // Tmax ≥ 30
  tropicalNights: number; // Tmin ≥ 20
}

/** ETCCDI/DWD threshold-day counts. */
export function thresholdDays(maxes: number[], mins: number[]): ThresholdDays {
  const out: ThresholdDays = { frost: 0, ice: 0, summer: 0, hot: 0, tropicalNights: 0 };
  for (const t of mins) {
    if (t < 0) out.frost++;
    if (t >= 20) out.tropicalNights++;
  }
  for (const t of maxes) {
    if (t < 0) out.ice++;
    if (t >= 25) out.summer++;
    if (t >= 30) out.hot++;
  }
  return out;
}

export interface OlsTrend {
  slopePerYear: number;
  slopePerDecade: number;
  intercept: number;
  r2: number;
  n: number;
}

/** Ordinary-least-squares trend of {x:year, y:value}. slopePerDecade = 10·b. */
export function olsTrend(points: Array<{ x: number; y: number }>): OlsTrend {
  const n = points.length;
  if (n < 2) return { slopePerYear: 0, slopePerDecade: 0, intercept: n ? points[0].y : 0, r2: 0, n };
  const xb = mean(points.map((p) => p.x));
  const yb = mean(points.map((p) => p.y));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const p of points) {
    sxy += (p.x - xb) * (p.y - yb);
    sxx += (p.x - xb) ** 2;
    syy += (p.y - yb) ** 2;
  }
  const b = sxx === 0 ? 0 : sxy / sxx;
  const intercept = yb - b * xb;
  const r2 = sxx === 0 || syy === 0 ? 0 : (sxy * sxy) / (sxx * syy);
  return { slopePerYear: b, slopePerDecade: round1(b * 10), intercept, r2: Math.round(r2 * 100) / 100, n };
}

/** Per-calendar-year mean of a daily series, dropping years with <90% of days
 *  present (so a partial first/last year never biases a trend). */
export function annualMeans(dates: string[], values: Array<number | null>): Array<{ year: number; value: number }> {
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < dates.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(Number(v))) continue;
    const y = yearOf(dates[i]);
    (buckets.get(y) ?? buckets.set(y, []).get(y)!).push(Number(v));
  }
  const out: Array<{ year: number; value: number }> = [];
  for (const [year, vals] of [...buckets.entries()].sort((a, b) => a[0] - b[0])) {
    if (vals.length >= 0.9 * 365) out.push({ year, value: round1(mean(vals)) });
  }
  return out;
}

export type Season = "DJF" | "MAM" | "JJA" | "SON";
export function seasonOf(month: number): Season {
  if (month === 11 || month <= 1) return "DJF";
  if (month <= 4) return "MAM";
  if (month <= 7) return "JJA";
  return "SON";
}

/* -------------------------------- the mapper ------------------------------- */

export interface ClimateRecord {
  date: string;
  value: number;
  /** The most-extreme DISTINCT occurrences (incl. the headline at [0]), each a
   *  separate event ≥~10 days apart, most-extreme first — so a tile can list
   *  several record days across the decade, not one heat-/cold-wave's run. */
  top: Array<{ date: string; value: number }>;
}
export interface ClimateTrend {
  annualMeans: Array<{ year: number; value: number }>;
  slopePerDecade: number; // °C / decade
  r2: number;
  totalChange: number; // °C across the record (slope × span)
  firstYear: number;
  lastYear: number;
}

export interface Climate {
  latitude: number;
  longitude: number;
  timezone: string;
  /** ISO timestamp of when this brief was computed server-side (set by the
   *  /api/climate-brief route + its cache). Absent for a direct client compute. */
  computedAt?: string;
  /** Das Etikett des Basiszeitraums, wie es VOR v1.28.28 gebaut wurde ("2016–2025").
   *  Nur noch der Rueckfall: der Strich darin ist sprachlos, und im Japanischen ist er falsch.
   *  Lies es ueber `baselineLabel(c, lang)`, nie direkt. Bleibt liegen, weil Briefs aus dem
   *  Redis-Cache (bis zu einem Jahr) die beiden Jahresfelder darunter noch nicht tragen. */
  baseline: string;
  /** Die Jahre des Basiszeitraums als ZAHLEN, damit das Etikett erst beim Rendern entsteht.
   *  OPTIONAL, obwohl mapClimate sie immer setzt — dieselbe Cache-Vorsicht wie bei
   *  monthlyMaxNormal: ein aelterer Brief hat sie nicht, und der Leser faellt dann auf
   *  `baseline` zurueck statt "undefined〜undefined" zu drucken. */
  baselineFrom?: number;
  baselineTo?: number;
  refYear: number;
  refYearDays: number; // N of days present for the reference year (partial-year guard)
  monthlyTempNormal: Array<number | null>;
  monthlyPrecipNormal: Array<number | null>;
  /** Mean daily HIGH / LOW per calendar month over the baseline. OPTIONAL on the type although
   *  mapClimate always sets them: briefs cached before 13.09.2026 (Redis, up to 12 h for the current
   *  year, a year for past ones) do not carry them, and every reader must degrade to the mean. */
  monthlyMaxNormal?: Array<number | null>;
  monthlyMinNormal?: Array<number | null>;
  /** Mean number of days with ≥ 1 mm per calendar month (see monthlyWetDays). Same caveat. */
  monthlyWetDays?: Array<number | null>;
  monthlyTempThisYear: Array<number | null>;
  monthlyAnomaly: Array<number | null>;
  annualAnomaly: number; // refYear annual mean − baseline annual mean
  anomalyClass: PercentileClass;
  /** Reference-year total precipitation (mm) over the fetched days; null when no data. */
  refYearPrecip: number | null;
  /** Mittlere Niederschlagssumme der Basisjahre (mm) - aber nur bis zum GLEICHEN Stichtag wie
   *  das Bezugsjahr (siehe `lastMd` im Mapper). Fuer ein abgeschlossenes Jahr ist das die
   *  Jahressumme, fuer das laufende die Summe bis heute; nur so ist der Vergleich einer
   *  halben Jahressumme mit dem Normalwert ueberhaupt zulaessig. Null ohne Daten. */
  baselinePrecip: number | null;
  /** Abweichung der Niederschlagssumme des Bezugsjahres vom Basiszeitraum, in Prozent -
   *  gerechnet gegen denselben Zeitraum (siehe `baselinePrecip`), nicht gegen die Jahressumme.
   *  Null, solange zu wenige Tage vorliegen, damit die Prozentzahl nicht an einem
   *  Januarwochenende entsteht. */
  precipAnomalyPct: number | null;
  warmest: ClimateRecord | null;
  coldest: ClimateRecord | null;
  wettest: ClimateRecord | null;
  warmestNight: ClimateRecord | null; // highest daily MIN temp
  coldestDay: ClimateRecord | null; // lowest daily MAX temp ("never warmed up")
  biggestSwing: ClimateRecord | null; // largest single-day max−min range (°C)
  degreeDaysYear: DegreeDays;
  degreeDaysNormal: DegreeDays; // per-year average over the baseline
  thresholdYear: ThresholdDays;
  thresholdNormal: ThresholdDays; // per-year average over the baseline
  trend: ClimateTrend | null; // null when the long pull failed/absent
}

const arr = (a: ArchiveResponse, k: string): Array<number | null> =>
  ((a?.daily as unknown as Record<string, Array<number | null>> | undefined)?.[k]) ?? [];
const nums = (a: Array<number | null>): number[] => a.map((x) => num(x)).filter((x) => Number.isFinite(x));

/** The most-extreme value (argmax/argmin) plus up to `n` DISTINCT record events
 *  (≥ `gapDays` apart) most-extreme first — so a record carries several dates
 *  across the window, not consecutive days of one heatwave. */
/** Das Etikett des Basiszeitraums in der Schreibweise der Seitensprache — 「2016〜2025」 im
 *  Japanischen, „2016–2025“ sonst. Ein Brief aus dem Cache, der die Jahresfelder noch nicht
 *  traegt, faellt auf das mitgelieferte Etikett zurueck. */
export function baselineLabel(c: Pick<Climate, "baseline" | "baselineFrom" | "baselineTo">, lang: string): string {
  return c.baselineFrom != null && c.baselineTo != null ? numRange(c.baselineFrom, c.baselineTo, lang) : c.baseline;
}

function extreme(
  dates: string[],
  values: Array<number | null>,
  kind: "max" | "min",
  n = 4,
  gapDays = 10,
): ClimateRecord | null {
  const pts: Array<{ date: string; value: number; t: number }> = [];
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(Number(v))) continue;
    pts.push({ date: dates[i], value: round1(Number(v)), t: Date.parse(`${dates[i]}T00:00:00Z`) });
  }
  if (!pts.length) return null;
  pts.sort((a, b) => (kind === "max" ? b.value - a.value : a.value - b.value));
  const gapMs = gapDays * 86_400_000;
  const top: Array<{ date: string; value: number }> = [];
  const picked: number[] = [];
  for (const p of pts) {
    if (top.length >= n) break;
    if (Number.isNaN(p.t) || picked.every((t) => Math.abs(t - p.t) >= gapMs)) {
      top.push({ date: p.date, value: p.value });
      picked.push(p.t);
    }
  }
  return { date: top[0].date, value: top[0].value, top };
}

/** Decadal warming trend from the long (1960→) temp-mean pull. Extracted so it can be
 *  computed on its own — the /climate view loads the core brief first, then fills the
 *  trend in a second phase (the long pull is the slowest of the three). null when the
 *  pull is absent or too short to fit a line. */
export function buildTrend(trendRaw: ArchiveResponse | null): ClimateTrend | null {
  if (!trendRaw) return null;
  const tDates = (trendRaw.daily?.time as string[] | undefined) ?? [];
  const tMean = arr(trendRaw, "temperature_2m_mean");
  const yearly = annualMeans(tDates, tMean);
  if (yearly.length < 5) return null;
  const ols = olsTrend(yearly.map((p) => ({ x: p.year, y: p.value })));
  const span = yearly[yearly.length - 1].year - yearly[0].year;
  return {
    annualMeans: yearly,
    slopePerDecade: ols.slopePerDecade,
    r2: ols.r2,
    totalChange: round1(ols.slopePerYear * span),
    firstYear: yearly[0].year,
    lastYear: yearly[yearly.length - 1].year,
  };
}

/** Build the typed climate brief from the baseline (1991-2020), reference-year,
 *  and optional long-trend archive responses. Tolerant of ragged/partial data. */
export function mapClimate(
  normalsRaw: ArchiveResponse,
  yearRaw: ArchiveResponse,
  trendRaw: ArchiveResponse | null,
  refYear: number,
): Climate {
  const nDates = (normalsRaw?.daily?.time as string[] | undefined) ?? [];
  const nMean = arr(normalsRaw, "temperature_2m_mean");
  const nMax = arr(normalsRaw, "temperature_2m_max");
  const nMin = arr(normalsRaw, "temperature_2m_min");
  const nPrecip = arr(normalsRaw, "precipitation_sum");

  const yDates = (yearRaw?.daily?.time as string[] | undefined) ?? [];
  const yMean = arr(yearRaw, "temperature_2m_mean");
  const yMax = arr(yearRaw, "temperature_2m_max");
  const yMin = arr(yearRaw, "temperature_2m_min");

  const monthlyTempNormal = monthlyMeans(nDates, nMean);
  const monthlyPrecipNorm = monthlyPrecipNormal(nDates, nPrecip);
  const monthlyTempThisYear = monthlyMeans(yDates, yMean);
  const monthlyAnomaly = monthlyTempThisYear.map((v, m) =>
    v == null || monthlyTempNormal[m] == null ? null : round1(v - (monthlyTempNormal[m] as number)),
  );

  // LIKE-FOR-LIKE anomaly: compare the reference year's mean ONLY against the
  // baseline restricted to the SAME calendar months that are present (so a
  // year-to-date year is never compared to a full-year normal — the classic
  // climatology footgun where Jan-Jun reads "below normal" just for being winter).
  const presentMonths = new Set(yDates.map(monthOf));
  const refYearMean = nums(yMean).length ? round1(mean(nums(yMean))) : 0;
  const baseSamePeriod = new Map<number, number[]>();
  for (let i = 0; i < nDates.length; i++) {
    const v = nMean[i];
    if (v == null || !Number.isFinite(Number(v)) || !presentMonths.has(monthOf(nDates[i]))) continue;
    const y = yearOf(nDates[i]);
    (baseSamePeriod.get(y) ?? baseSamePeriod.set(y, []).get(y)!).push(Number(v));
  }
  const baseSamePeriodMeans = [...baseSamePeriod.values()].filter((a) => a.length).map((a) => round1(mean(a)));
  const baselineSamePeriodMean = baseSamePeriodMeans.length ? mean(baseSamePeriodMeans) : refYearMean;
  const annualAnomaly = round1(refYearMean - baselineSamePeriodMean);
  const anomalyClass = percentileClass(refYearMean, baseSamePeriodMeans);
  const baseYearNums = [...new Set(nDates.map(yearOf))].sort((a, b) => a - b);
  const baseYears = Math.max(1, baseYearNums.length);
  // Label the actual fetched window (e.g. "2016–2025") rather than a fixed CLINO.
  const baseFrom = baseYearNums.length ? baseYearNums[0] : refYear - 10;
  const baseTo = baseYearNums.length ? baseYearNums[baseYearNums.length - 1] : refYear - 1;
  // Das Rueckfall-Etikett im Brief: bewusst die LATEINISCHE Form, weil die Datenschicht keine
  // Seitensprache kennt. Gelesen wird es nur, wenn ein alter Cache-Eintrag die beiden Jahre
  // nicht traegt — `baselineLabel(c, lang)` setzt es sonst in der Sprache der Seite.
  const baseSpan = numRange(baseFrom, baseTo, "en");

  // Records over the BASELINE window only (the last 10 complete years) — not the
  // partial reference year — so "records" means exactly "in the last 10 years".
  const warmest = extreme(nDates, nMax, "max");
  const coldest = extreme(nDates, nMin, "min");
  const wettest = extreme(nDates, nPrecip, "max");
  // Derived records from the same series (no extra fetch): the warmest night
  // (highest daily min), the coldest day (lowest daily max — never warmed up),
  // and the day with the largest diurnal swing (max−min).
  const warmestNight = extreme(nDates, nMin, "max");
  const coldestDay = extreme(nDates, nMax, "min");
  const swings = nDates.map((_, i) => {
    const hi = nMax[i];
    const lo = nMin[i];
    return hi != null && lo != null && Number.isFinite(Number(hi)) && Number.isFinite(Number(lo))
      ? Number(hi) - Number(lo)
      : null;
  });
  const biggestSwing = extreme(nDates, swings, "max");

  // Reference-year PRECIPITATION anomaly vs the baseline — PERIOD-MATCHED (like the temperature
  // anomaly above): the reference year's total up to its last day-of-year is compared to each
  // baseline year's total over that SAME calendar span, so a year-to-date total is never measured
  // against a full-year normal. The reference-year `precipitation_sum` was previously fetched but
  // never read (baseline precip drove only the monthly normal + the wettest-day record).
  const yPrecip = arr(yearRaw, "precipitation_sum");
  const yPrecipFinite: Array<{ md: string; v: number }> = [];
  for (let i = 0; i < yDates.length; i++) {
    const v = yPrecip[i];
    if (v != null && Number.isFinite(Number(v))) yPrecipFinite.push({ md: yDates[i].slice(5), v: Number(v) });
  }
  // The last calendar day (MM-DD) present in the reference year — the period boundary.
  const lastMd = yPrecipFinite.reduce<string | null>((mx, p) => (mx == null || p.md > mx ? p.md : mx), null);
  const refYearPrecip = yPrecipFinite.length ? Math.round(yPrecipFinite.reduce((s, p) => s + p.v, 0)) : null;
  const basePrecipByYear = new Map<number, number>();
  if (lastMd) {
    for (let i = 0; i < nDates.length; i++) {
      const v = nPrecip[i];
      if (v == null || !Number.isFinite(Number(v)) || nDates[i].slice(5) > lastMd) continue;
      const y = yearOf(nDates[i]);
      basePrecipByYear.set(y, (basePrecipByYear.get(y) ?? 0) + Number(v));
    }
  }
  const basePrecipTotals = [...basePrecipByYear.values()];
  const baselinePrecip = basePrecipTotals.length ? Math.round(mean(basePrecipTotals)) : null;
  // Guard against a near-empty early-January year: need a meaningful span before the % is stable.
  const precipAnomalyPct = yPrecipFinite.length >= 20 && refYearPrecip != null && baselinePrecip && baselinePrecip > 0
    ? Math.round(((refYearPrecip - baselinePrecip) / baselinePrecip) * 100)
    : null;

  // Degree days + threshold days: reference year vs the baseline average — but
  // PERIOD-MATCHED. The reference year holds only `presentMonths` (year-to-date
  // for the current year), so we accumulate the baseline over those SAME months
  // too, otherwise a half-year's degree/threshold days are compared to a full
  // year's normal (the same footgun the anomaly above guards against — e.g. June
  // YTD has ~0 summer days yet would read "far below" a full-year normal).
  const inPeriod = (i: number) => presentMonths.has(monthOf(nDates[i]));
  const nMeanP = nMean.filter((_, i) => inPeriod(i));
  const nMaxP = nMax.filter((_, i) => inPeriod(i));
  const nMinP = nMin.filter((_, i) => inPeriod(i));
  const degreeDaysYear = degreeDays(nums(yMean), nums(yMax), nums(yMin));
  const baseDD = degreeDays(nums(nMeanP), nums(nMaxP), nums(nMinP));
  const degreeDaysNormal: DegreeDays = {
    hdd: Math.round(baseDD.hdd / baseYears),
    cdd: Math.round(baseDD.cdd / baseYears),
    gdd: Math.round(baseDD.gdd / baseYears),
  };
  const thresholdYear = thresholdDays(nums(yMax), nums(yMin));
  const baseTd = thresholdDays(nums(nMaxP), nums(nMinP));
  const thresholdNormal: ThresholdDays = {
    frost: Math.round(baseTd.frost / baseYears),
    ice: Math.round(baseTd.ice / baseYears),
    summer: Math.round(baseTd.summer / baseYears),
    hot: Math.round(baseTd.hot / baseYears),
    tropicalNights: Math.round(baseTd.tropicalNights / baseYears),
  };

  // Decadal trend from the long temp-mean pull (optional).
  const trend = buildTrend(trendRaw);

  return {
    latitude: num(normalsRaw?.latitude),
    longitude: num(normalsRaw?.longitude),
    timezone: normalsRaw?.timezone ?? "UTC",
    baseline: baseSpan,
    baselineFrom: baseFrom,
    baselineTo: baseTo,
    refYear,
    refYearDays: nums(yMean).length, // days that actually have data (ERA5 lags ~5d)
    monthlyTempNormal,
    monthlyPrecipNormal: monthlyPrecipNorm,
    // Travel figures from series that were already fetched for the records below — no extra pull.
    monthlyMaxNormal: monthlyMeans(nDates, nMax),
    monthlyMinNormal: monthlyMeans(nDates, nMin),
    monthlyWetDays: monthlyWetDays(nDates, nPrecip),
    monthlyTempThisYear,
    monthlyAnomaly,
    annualAnomaly,
    anomalyClass,
    refYearPrecip,
    baselinePrecip,
    precipAnomalyPct,
    warmest,
    coldest,
    wettest,
    warmestNight,
    coldestDay,
    biggestSwing,
    degreeDaysYear,
    degreeDaysNormal,
    thresholdYear,
    thresholdNormal,
    trend,
  };
}

/* -------------------------------- the loader ------------------------------- */

const API_CLIMATE = "/api/climate";

/** Typed archive-fetch failure carrying the HTTP status, so callers can tell a
 *  429 (throttled — retry/back off) from a 400/500 (client/server error) without
 *  string-matching the message. */
export class ClimateFetchError extends Error {
  constructor(public readonly status: number) {
    super(`climate_${status}`);
    this.name = "ClimateFetchError";
  }
}

async function fetchArchive(
  lat: number,
  lon: number,
  start: string,
  end: string,
  set: ClimateSet,
  signal?: AbortSignal,
  base = "",
): Promise<ArchiveResponse> {
  // `base` is "" in the browser (same-origin relative) and an absolute origin
  // when the server-side /api/climate-brief loader calls back into the cached
  // /api/climate proxy.
  const res = await fetch(`${base}${API_CLIMATE}?lat=${lat}&lon=${lon}&start=${start}&end=${end}&set=${set}`, { signal });
  if (!res.ok) throw new ClimateFetchError(res.status);
  return (await res.json()) as ArchiveResponse;
}

/**
 * Load + map the climate brief for a coordinate. Three ERA5 pulls: the 1991-2020
 * baseline + the reference year (both the full var set), and a long temp-mean
 * series for the decadal trend. The trend pull is OPTIONAL — if it throttles/
 * fails the rest of the view still renders (trend → null). `nowYear`/`today` are
 * injected for testability.
 */
export async function getClimate(
  lat: number,
  lon: number,
  refYear: number,
  signal?: AbortSignal,
  today: Date = new Date(),
  base = "",
  opts?: { skipTrend?: boolean },
): Promise<Climate> {
  const currentYear = today.getUTCFullYear();
  const yearEnd = refYear < currentYear ? `${refYear}-12-31` : today.toISOString().slice(0, 10);
  const trendEnd = `${currentYear - 1}-12-31`;
  // Baseline = the 10 COMPLETE years immediately before the reference year, so
  // every comparison (normals, anomaly, records, threshold/degree days) is framed
  // against the recent decade rather than the fixed 1991–2020 CLINO. A 10-year
  // pull is also ~3× smaller/faster than the 30-year one.
  const baseStart = `${refYear - 10}-01-01`;
  const baseEnd = `${refYear - 1}-12-31`;

  const [normals, year, trend] = await Promise.all([
    fetchArchive(lat, lon, baseStart, baseEnd, "full", signal, base),
    fetchArchive(lat, lon, `${refYear}-01-01`, yearEnd, "full", signal, base),
    // The long 1960→ trend pull is the slowest of the three. When skipTrend is set
    // (the /climate two-phase core), omit it entirely so the core brief returns fast;
    // the trend is then fetched separately via getClimateTrend().
    opts?.skipTrend ? Promise.resolve(null) : fetchArchive(lat, lon, "1960-01-01", trendEnd, "temp", signal, base).catch(() => null),
  ]);
  return mapClimate(normals, year, trend, refYear);
}

/** Phase-2 of the /climate load: ONLY the long (1960→) decadal-trend pull + fit, so the
 *  core brief can render first and the warming-trend chart fills in after. Year-independent
 *  (always 1960 → last complete year). Returns null if the pull throttles or is too short. */
export async function getClimateTrend(
  lat: number,
  lon: number,
  signal?: AbortSignal,
  today: Date = new Date(),
  base = "",
): Promise<ClimateTrend | null> {
  const trendEnd = `${today.getUTCFullYear() - 1}-12-31`;
  const trendRaw = await fetchArchive(lat, lon, "1960-01-01", trendEnd, "temp", signal, base).catch(() => null);
  return buildTrend(trendRaw);
}
