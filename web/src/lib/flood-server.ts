import "server-only";
// SERVER-ONLY: Open-Meteo Flood API (GloFAS river discharge) fetch + analysis for the
// /flood-risk and /river-weather SEO views. GloFAS is a hydrological model providing
// *simulated* river discharge on a global 5 km grid — a 1984→ reanalysis plus an ensemble
// forecast out to ~7 months. It is NOT an official flood warning: the views must present
// it as model guidance and keep any official alert clearly separate and paramount.
//
// This module clones the getAirQualityExtended pattern (build URL → ssrFetch → map + derive
// a typed struct) and adds a lightweight hydrological analysis on top of the raw series:
// current level, deviation from the seasonal normal, 7/30/90-day trend, the ensemble spread,
// a 1991–2020 climatological reference (percentiles + monthly seasonality) and a derived
// seasonal flood-risk band. All maths are pure and unit-testable via analyseFlood().
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";

/** GloFAS daily discharge variables. The deterministic `river_discharge` spans past+forecast
 *  (seamless); the *_mean/_median/_min/_max/_p25/_p75 fields carry the ensemble spread and are
 *  only populated over the forecast horizon. */
const FLOOD_DAILY_VARS =
  "river_discharge,river_discharge_mean,river_discharge_median,river_discharge_min,river_discharge_max,river_discharge_p25,river_discharge_p75";

/** Climatological reference window. GloFAS coverage depth varies by cell (some start in the
 *  mid-1990s despite the documented 1984 reanalysis), so we request a broad fixed window and
 *  derive the ACTUAL covered years from the non-null data. Fixed dates keep the (heavy)
 *  climatology call ISR-cache-stable, and percentiles read against a ~30-year baseline. */
const CLIMO_START = "1992-01-01";
const CLIMO_END = "2024-12-31";

/** How far the ensemble forecast is pulled for the spread chart (days). */
const FORECAST_DAYS = 210;
/** Near-term horizon for the flood-risk assessment (days). Deliberately short: the 210-day
 *  ensemble envelope ALWAYS reaches into a high-flow winter tail, so judging "current risk"
 *  off the full horizon would flag a summer-low river as extreme. A month reflects an
 *  actionable outlook. */
const RISK_HORIZON_DAYS = 30;
/** Recent past window for the trend + sparkline (days). Covers the 90-day trend with headroom. */
const PAST_DAYS = 100;

export type FloodRiskLevel = 0 | 1 | 2 | 3; // 0 low · 1 elevated · 2 high · 3 very high

/** The return levels a flow is measured against — the annual-maxima quantiles of THIS river cell. */
export interface FloodReturnLevels {
  return2: number | null;
  return5: number | null;
  return20: number | null;
}

/** Which flood band a single discharge value falls in, against this river's own return levels.
 *
 *  Exported because the views rate individual forecast DAYS with it. They used to draw the
 *  ensemble as one undifferentiated band while the page headline carried a risk level computed
 *  here — two readings of the same numbers, and only one of them was a rule. Now there is one
 *  rule: the page's risk level is this function applied to the ensemble peak, and each day's
 *  colour is this function applied to that day.
 *
 *  A "2-year flood" is the flow exceeded on average once every two years, so a river sitting at
 *  its return2 is not in trouble — it is at the top of its normal range. That is why band 1 is
 *  "elevated" and not "high". */
export function floodBandOf(flow: number | null, levels: FloodReturnLevels): FloodRiskLevel {
  if (flow == null || levels.return2 == null) return 0;
  if (levels.return20 != null && flow >= levels.return20) return 3;
  if (levels.return5 != null && flow >= levels.return5) return 2;
  if (flow >= levels.return2) return 1;
  return 0;
}

/** One day of the ensemble forecast series (spread band). */
export interface FloodForecastDay {
  date: string;
  discharge: number | null; // deterministic / control member
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  p25: number | null;
  p75: number | null;
}

/** A single recent observation for the trend sparkline. */
export interface FloodPastDay {
  date: string;
  discharge: number | null;
}

export interface FloodData {
  /** Snapped river-cell coordinate (the GloFAS main-channel cell near the requested place). */
  lat: number;
  lon: number;
  /** Distance from the requested place to the snapped river cell (km) — 0 when already on it. */
  snapDistanceKm: number;
  units: string; // "m³/s"
  /** Current simulated discharge (today's value on the seamless series). */
  current: number;
  currentDate: string;
  /** Percent change over the trailing window ending today (null if the anchor value is missing). */
  trend7: number | null;
  trend30: number | null;
  trend90: number | null;
  /** 1991–2020 climatology. */
  longTermMean: number | null;
  seasonalNormal: number | null; // mean discharge for the current calendar month
  deviationPct: number | null; // (current − seasonalNormal) / seasonalNormal · 100
  percentile: number | null; // rank of `current` in the full 1991–2020 daily distribution (0–100)
  histMin: number | null;
  histMax: number | null;
  p10: number | null;
  p50: number | null;
  p90: number | null;
  climoStartYear: number;
  climoEndYear: number;
  /** Per-calendar-month climatological mean + 90th-percentile (seasonal high-water). Index 0 = Jan. */
  monthlyNormal: (number | null)[];
  monthlyHigh: (number | null)[];
  /** Estimated flood return levels (m³/s) from the annual-maxima distribution — the standard
   *  hydrological framing (a "2-year flood" is exceeded on average once every 2 years). */
  return2: number | null;
  return5: number | null;
  return20: number | null;
  /** Derived flood-risk band over the near-term (30-day) horizon + the ensemble peak driving it.
   *  `forecastPeak` is the highest ensemble UPPER-bound discharge within RISK_HORIZON_DAYS. */
  risk: FloodRiskLevel;
  forecastPeak: number | null;
  forecastPeakDate: string | null;
  forecastPeakPercentile: number | null;
  /** Series for charts. */
  forecast: FloodForecastDay[];
  past: FloodPastDay[];
}

/** Light current-only reading for the cross-link city/river lists (never throws → null per item). */
export interface FloodBrief {
  current: number | null;
  percentile: number | null;
}

/* ── pure maths (exported for tests) ─────────────────────────────────────────── */

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const clean = (arr: (number | null)[]): number[] => arr.filter(isNum);

/** Ascending-sorted-array quantile (linear interpolation). q in [0,1]. */
export function quantile(sorted: number[], q: number): number | null {
  if (sorted.length === 0) return null;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * Math.min(1, Math.max(0, q));
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/** Percentile rank (0–100) of `value` within an ascending-sorted distribution. */
export function percentileRank(sorted: number[], value: number): number | null {
  if (sorted.length === 0) return null;
  // Count strictly-below + half of ties → a stable mid-rank percentile.
  let below = 0;
  let equal = 0;
  for (const v of sorted) {
    if (v < value) below++;
    else if (v === value) equal++;
    else break; // sorted ascending
  }
  return ((below + equal / 2) / sorted.length) * 100;
}

const pct = (from: number, to: number): number | null => (from === 0 ? null : ((to - from) / from) * 100);

/** Raw Open-Meteo flood response (single coordinate). */
interface RawFlood {
  latitude?: number;
  longitude?: number;
  daily_units?: Record<string, string>;
  daily?: Record<string, (number | null)[] | string[]>;
}

/**
 * Turn the two raw responses (recent+forecast series, and the 1991–2020 climatology series)
 * into the analysed FloodData. Pure — `todayISO` is injected so it is deterministic in tests.
 * Returns null when there is no meaningful river signal at the grid cell.
 */
export function analyseFlood(
  lat: number,
  lon: number,
  recent: RawFlood,
  climo: RawFlood,
  todayISO: string,
  snapDistanceKm = 0,
): FloodData | null {
  const time = (recent.daily?.time as string[] | undefined) ?? [];
  const disc = (recent.daily?.river_discharge as (number | null)[] | undefined) ?? [];
  if (time.length === 0 || disc.length === 0) return null;

  // Locate "today" on the seamless series; fall back to the last observed value.
  let todayIdx = time.indexOf(todayISO);
  if (todayIdx < 0) {
    // Latest date not after today (handles GloFAS's few-day publication latency).
    for (let i = time.length - 1; i >= 0; i--) {
      if (time[i] <= todayISO && isNum(disc[i])) { todayIdx = i; break; }
    }
  }
  if (todayIdx < 0) todayIdx = disc.findIndex(isNum);
  if (todayIdx < 0) return null;
  const current = disc[todayIdx];
  if (!isNum(current)) return null;

  const at = (offset: number): number | null => {
    const v = disc[todayIdx + offset];
    return isNum(v) ? v : null;
  };
  const back = (n: number): number | null => {
    const v = at(-n);
    return v == null || !isNum(current) ? null : pct(v, current);
  };

  // Recent past series (for the sparkline) — everything up to and including today.
  const past: FloodPastDay[] = [];
  for (let i = Math.max(0, todayIdx - 90); i <= todayIdx; i++) {
    past.push({ date: time[i], discharge: isNum(disc[i]) ? disc[i] : null });
  }

  // Forecast ensemble series — today forward.
  const g = (k: string): (number | null)[] => (recent.daily?.[k] as (number | null)[] | undefined) ?? [];
  const [mean, median, mn, mx, p25, p75] = [
    g("river_discharge_mean"),
    g("river_discharge_median"),
    g("river_discharge_min"),
    g("river_discharge_max"),
    g("river_discharge_p25"),
    g("river_discharge_p75"),
  ];
  const forecast: FloodForecastDay[] = [];
  for (let i = todayIdx; i < time.length; i++) {
    forecast.push({
      date: time[i],
      discharge: isNum(disc[i]) ? disc[i] : null,
      mean: isNum(mean[i]) ? mean[i] : null,
      median: isNum(median[i]) ? median[i] : null,
      min: isNum(mn[i]) ? mn[i] : null,
      max: isNum(mx[i]) ? mx[i] : null,
      p25: isNum(p25[i]) ? p25[i] : null,
      p75: isNum(p75[i]) ? p75[i] : null,
    });
  }

  // Peak the ensemble UPPER bound reaches over the NEAR-TERM horizon (the risk driver). Judging
  // risk off the full 210-day envelope would always flag the winter tail; a 30-day window is an
  // actionable outlook.
  let forecastPeak: number | null = null;
  let forecastPeakDate: string | null = null;
  for (const d of forecast.slice(0, RISK_HORIZON_DAYS + 1)) {
    const hi = d.max ?? d.discharge;
    if (isNum(hi) && (forecastPeak == null || hi > forecastPeak)) {
      forecastPeak = hi;
      forecastPeakDate = d.date;
    }
  }

  // ── 1991–2020 climatology ────────────────────────────────────────────────────
  const cTime = (climo.daily?.time as string[] | undefined) ?? [];
  const cDisc = (climo.daily?.river_discharge as (number | null)[] | undefined) ?? [];
  const all = clean(cDisc);
  const sorted = [...all].sort((a, b) => a - b);
  const longTermMean = all.length ? all.reduce((s, v) => s + v, 0) / all.length : null;
  const histMin = sorted.length ? sorted[0] : null;
  const histMax = sorted.length ? sorted[sorted.length - 1] : null;

  // No real river at this cell → let the caller noindex / show "no major river".
  if (histMax == null || histMax <= 0) return null;

  // Monthly climatology (mean + p90 high-water) from the day-of-month → month mapping.
  // Also track the ACTUAL populated year range (GloFAS depth varies by cell).
  const monthBuckets: number[][] = Array.from({ length: 12 }, () => []);
  let firstYear = 0;
  let lastYear = 0;
  for (let i = 0; i < cTime.length; i++) {
    const v = cDisc[i];
    if (!isNum(v)) continue;
    const y = Number(cTime[i].slice(0, 4));
    if (firstYear === 0 || y < firstYear) firstYear = y;
    if (y > lastYear) lastYear = y;
    const m = Number(cTime[i].slice(5, 7)) - 1;
    if (m >= 0 && m < 12) monthBuckets[m].push(v);
  }
  const monthlyNormal = monthBuckets.map((b) => (b.length ? b.reduce((s, v) => s + v, 0) / b.length : null));
  const monthlyHigh = monthBuckets.map((b) => quantile([...b].sort((a, x) => a - x), 0.9));

  const curMonth = Number((time[todayIdx] ?? todayISO).slice(5, 7)) - 1;
  const seasonalNormal = curMonth >= 0 && curMonth < 12 ? monthlyNormal[curMonth] : null;
  const deviationPct = seasonalNormal != null && seasonalNormal !== 0 ? ((current - seasonalNormal) / seasonalNormal) * 100 : null;
  const percentile = percentileRank(sorted, current);
  const forecastPeakPercentile = forecastPeak != null ? percentileRank(sorted, forecastPeak) : null;

  // Return levels from the ANNUAL-MAXIMA distribution — the standard hydrological framing. With
  // ~30 annual maxima these are empirical estimates: the T-year flood is the (1 − 1/T) quantile
  // of the annual peaks. Labelled downstream as estimates, never as official design values.
  const yearMax = new Map<number, number>();
  for (let i = 0; i < cTime.length; i++) {
    const v = cDisc[i];
    if (!isNum(v)) continue;
    const y = Number(cTime[i].slice(0, 4));
    yearMax.set(y, Math.max(yearMax.get(y) ?? -Infinity, v));
  }
  const annualMax = [...yearMax.values()].filter(isNum).sort((a, b) => a - b);
  const return2 = quantile(annualMax, 0.5);
  const return5 = quantile(annualMax, 0.8);
  const return20 = quantile(annualMax, 0.95);

  // Flood-risk band: does a PLAUSIBLE flow within the next 30 days (the ensemble upper bound)
  // reach a flood return level? Floored by where the current flow already stands. This is model
  // guidance from GloFAS, NOT an official warning — the views state that prominently.
  const against = (flow: number | null): FloodRiskLevel => floodBandOf(flow, { return2, return5, return20 });
  const risk = Math.max(against(forecastPeak), against(current)) as FloodRiskLevel;

  return {
    lat,
    lon,
    snapDistanceKm,
    units: (recent.daily_units?.river_discharge as string) || "m³/s",
    current,
    currentDate: time[todayIdx],
    trend7: back(7),
    trend30: back(30),
    trend90: back(90),
    longTermMean,
    seasonalNormal,
    deviationPct,
    percentile,
    histMin,
    histMax,
    p10: quantile(sorted, 0.1),
    p50: quantile(sorted, 0.5),
    p90: quantile(sorted, 0.9),
    climoStartYear: firstYear || Number(CLIMO_START.slice(0, 4)),
    climoEndYear: lastYear || Number(CLIMO_END.slice(0, 4)),
    monthlyNormal,
    monthlyHigh,
    return2,
    return5,
    return20,
    risk,
    forecastPeak,
    forecastPeakDate,
    forecastPeakPercentile,
    forecast,
    past,
  };
}

/** ISO yyyy-mm-dd for "today" in UTC — GloFAS daily buckets are UTC-day aligned. */
function todayUtcISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Great-circle distance in km (haversine). */
export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** GloFAS v4 grid spacing (~5 km) and search radius (±0.10° ≈ ±11 km → a 5×5 probe). */
const SNAP_STEP = 0.05;
const SNAP_RING = 2; // (2*RING+1)² = 25 candidate cells

/**
 * Snap a place coordinate to the GloFAS main-channel cell nearby: probe a small grid in ONE
 * multi-coordinate call and pick the highest-discharge cell. A bare place coordinate usually
 * lands on a low-flow land cell (0.3 m³/s) rather than the river running through the town
 * (hundreds of m³/s), so every downstream figure would otherwise describe a ditch. Returns the
 * requested point unchanged on any failure (best-effort). `distanceKm` is 0 when unmoved.
 */
export async function snapToRiver(
  lat: number,
  lon: number,
): Promise<{ lat: number; lon: number; discharge: number; distanceKm: number }> {
  const fallback = { lat, lon, discharge: 0, distanceKm: 0 };
  try {
    const lats: number[] = [];
    const lons: number[] = [];
    for (let i = -SNAP_RING; i <= SNAP_RING; i++) {
      for (let j = -SNAP_RING; j <= SNAP_RING; j++) {
        lats.push(Number((lat + i * SNAP_STEP).toFixed(4)));
        lons.push(Number((lon + j * SNAP_STEP).toFixed(4)));
      }
    }
    const url = applyOpenMeteoKey(
      `${OM.flood}?latitude=${lats.join(",")}&longitude=${lons.join(",")}&daily=river_discharge&forecast_days=1&timeformat=iso8601`,
    );
    const res = await ssrFetch(url, { revalidate: 2_592_000 }); // river geometry is static → cache long
    if (!res.ok) return fallback;
    const body = (await res.json()) as RawFlood | RawFlood[];
    const arr = Array.isArray(body) ? body : [body];
    let best = fallback;
    for (const cell of arr) {
      const v = (cell.daily?.river_discharge as (number | null)[] | undefined)?.[0];
      const cLat = cell.latitude;
      const cLon = cell.longitude;
      if (!isNum(v) || !isNum(cLat) || !isNum(cLon)) continue;
      if (v > best.discharge) best = { lat: cLat, lon: cLon, discharge: v, distanceKm: haversineKm(lat, lon, cLat, cLon) };
    }
    return best;
  } catch {
    return fallback;
  }
}

/**
 * Fetch + analyse GloFAS discharge for a coordinate. Two upstream calls (recent+forecast, and
 * the 1991–2020 climatology), each ISR-cached — the climatology window is fixed so it caches
 * essentially forever. Throws on a hard upstream failure so the page renders its graceful
 * fallback / noindex; returns null when the cell has no real river.
 */
export async function getFloodData(lat: number, lon: number): Promise<FloodData | null> {
  // Snap to the nearby river channel first — every figure below then describes the actual
  // river, not the low-flow land cell under the town centre.
  const snap = await snapToRiver(lat, lon);
  const rLat = snap.lat;
  const rLon = snap.lon;

  const recentUrl = applyOpenMeteoKey(
    `${OM.flood}?latitude=${rLat}&longitude=${rLon}&daily=${FLOOD_DAILY_VARS}` +
      `&past_days=${PAST_DAYS}&forecast_days=${FORECAST_DAYS}&timeformat=iso8601`,
  );
  const climoUrl = applyOpenMeteoKey(
    `${OM.flood}?latitude=${rLat}&longitude=${rLon}&daily=river_discharge` +
      `&start_date=${CLIMO_START}&end_date=${CLIMO_END}&timeformat=iso8601`,
  );

  const [recentRes, climoRes] = await Promise.all([
    ssrFetch(recentUrl, { revalidate: 21_600 }), // 6 h — GloFAS updates daily
    ssrFetch(climoUrl, { revalidate: 2_592_000, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS }), // 30 d — static window
  ]);
  if (!recentRes.ok || !climoRes.ok) throw new Error(`flood upstream ${recentRes.status}/${climoRes.status}`);
  const [recent, climo] = (await Promise.all([recentRes.json(), climoRes.json()])) as [RawFlood, RawFlood];
  return analyseFlood(rLat, rLon, recent, climo, todayUtcISO(), snap.distanceKm);
}

/**
 * Batched current-discharge briefs for the "other rivers/cities" link lists. The Flood API
 * accepts comma-separated coordinates and returns an array; one call covers the whole list.
 * Never throws — a dead upstream degrades every item to null so the lists become plain links.
 */
export async function getFloodBriefs(points: { lat: number; lon: number }[]): Promise<(FloodBrief | null)[]> {
  if (points.length === 0) return [];
  try {
    const lats = points.map((p) => p.lat).join(",");
    const lons = points.map((p) => p.lon).join(",");
    const url = applyOpenMeteoKey(
      `${OM.flood}?latitude=${lats}&longitude=${lons}&daily=river_discharge&forecast_days=1&past_days=1&timeformat=iso8601`,
    );
    const res = await ssrFetch(url, { revalidate: 21_600 });
    if (!res.ok) return points.map(() => null);
    const body = (await res.json()) as RawFlood | RawFlood[];
    const arr = Array.isArray(body) ? body : [body];
    return points.map((_, i) => {
      const d = arr[i];
      const series = clean((d?.daily?.river_discharge as (number | null)[] | undefined) ?? []);
      const current = series.length ? series[series.length - 1] : null;
      return current == null ? null : { current, percentile: null };
    });
  } catch {
    return points.map(() => null);
  }
}

/** Meteorological drivers behind the discharge, from the ordinary Forecast API on the SNAPPED
 *  river cell — the "why" behind a rising or falling river: rain feeding it, how saturated the
 *  ground already is (saturated ground runs straight off), and any snowpack that can add
 *  meltwater. GloFAS itself only carries discharge, so this is a separate, best-effort call. */
export interface FloodDrivers {
  /** Current volumetric topsoil moisture, 0–1 cm (m³/m³; ~0.4 ≈ saturated). */
  soilMoisture: number | null;
  /** Current root-zone moisture, 3–9 cm (m³/m³). */
  soilMoistureMid: number | null;
  /** Current snow depth (m). */
  snowDepth: number | null;
  /** Total rain over the next 7 days (mm). */
  rain7: number | null;
  /** Wettest single day in the next 7 days (mm). */
  rainMaxDay: number | null;
  /** Peak daily precipitation probability over the next 7 days (%). */
  rainProbMax: number | null;
  /** Total snowfall over the next 7 days (cm) — potential future melt load. */
  snowfall7: number | null;
  /** Per-day rain for a small bar strip (up to 7). */
  days: { date: string; mm: number | null; prob: number | null }[];
}

const sumClean = (a: (number | null)[]): number | null => {
  const v = clean(a);
  return v.length ? v.reduce((s, x) => s + x, 0) : null;
};
const maxClean = (a: (number | null)[]): number | null => {
  const v = clean(a);
  return v.length ? Math.max(...v) : null;
};

/**
 * Fetch the meteorological drivers for a snapped river cell (best-effort, never throws → null).
 * One ordinary Forecast API call: 7-day rain + rain-probability + snowfall, plus the current
 * top/root-zone soil moisture and snow depth. ISR-cached at the page cadence.
 */
export async function getFloodDrivers(lat: number, lon: number): Promise<FloodDrivers | null> {
  try {
    const url = applyOpenMeteoKey(
      `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
        `&daily=precipitation_sum,precipitation_probability_max,snowfall_sum` +
        `&current=soil_moisture_0_to_1cm,soil_moisture_3_to_9cm,snow_depth` +
        `&forecast_days=7&timezone=auto`,
    );
    const res = await ssrFetch(url, { revalidate: 21_600 });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      current?: Record<string, number | null>;
      daily?: { time?: string[]; precipitation_sum?: (number | null)[]; precipitation_probability_max?: (number | null)[]; snowfall_sum?: (number | null)[] };
    };
    const cur = body.current ?? {};
    const daily = body.daily ?? {};
    const time = daily.time ?? [];
    const rain = daily.precipitation_sum ?? [];
    const prob = daily.precipitation_probability_max ?? [];
    const snow = daily.snowfall_sum ?? [];
    const num = (v: unknown): number | null => (isNum(v) ? v : null);
    const days = time.map((date, i) => ({ date, mm: isNum(rain[i]) ? rain[i] : null, prob: isNum(prob[i]) ? prob[i] : null }));
    const drivers: FloodDrivers = {
      soilMoisture: num(cur.soil_moisture_0_to_1cm),
      soilMoistureMid: num(cur.soil_moisture_3_to_9cm),
      snowDepth: num(cur.snow_depth),
      rain7: sumClean(rain),
      rainMaxDay: maxClean(rain),
      rainProbMax: maxClean(prob),
      snowfall7: sumClean(snow),
      days,
    };
    // No signal at all (dead cell) → let the caller hide the panel.
    if (drivers.rain7 == null && drivers.soilMoisture == null && drivers.snowDepth == null) return null;
    return drivers;
  } catch {
    return null;
  }
}

/** The real 50-member GloFAS ensemble forecast for the fan chart. */
export interface FloodMembers {
  dates: string[];
  /** Up to 50 member series, aligned to `dates`; gaps are NaN. */
  members: number[][];
}

/** How many days of the ensemble the fan chart shows (members diverge over the near term). */
const MEMBERS_DAYS = 120;

/**
 * Fetch the real 50-member ensemble (river_discharge_member01..50) for a snapped river cell,
 * for the spaghetti/fan chart — the honest picture of forecast spread, versus the summarised
 * min/median/max percentile bands. Returns null on failure or when the cell has no ensemble
 * (few members), so the caller falls back to the percentile chart.
 */
export async function getFloodMembers(lat: number, lon: number): Promise<FloodMembers | null> {
  const url = applyOpenMeteoKey(
    `${OM.flood}?latitude=${lat}&longitude=${lon}&daily=river_discharge&forecast_days=${MEMBERS_DAYS}&ensemble=true&timeformat=iso8601`,
  );
  // 51-series payload is heavier than the scalar calls → the more generous archive budget.
  const res = await ssrFetch(url, { revalidate: 21_600, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS });
  if (!res.ok) return null;
  const body = (await res.json()) as RawFlood;
  const daily = body.daily;
  if (!daily) return null;
  const dates = (daily.time as string[] | undefined) ?? [];
  const members: number[][] = [];
  for (let i = 1; i <= 50; i++) {
    const key = `river_discharge_member${String(i).padStart(2, "0")}`;
    const s = daily[key] as (number | null)[] | undefined;
    if (Array.isArray(s)) members.push(s.map((v) => (isNum(v) ? v : NaN)));
  }
  if (dates.length < 3 || members.length < 5) return null;
  return { dates, members };
}
