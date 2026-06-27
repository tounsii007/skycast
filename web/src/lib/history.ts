// Weather HISTORY for the last ~14–30 days (the /history "Rückblick" view).
// Fetches the same-origin /api/history proxy (Open-Meteo `past_days`) and maps the
// daily-aggregate arrays into a typed, gap-free series, plus `historyTrends` which
// derives the day-over-day + whole-window changes the view highlights ("was it
// warmer / windier than before?").
import { num } from "./weathervio-api";

const API_HISTORY = "/api/history";

export interface HistoryDay {
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  tempMean: number;
  apparentMax: number;
  apparentMin: number;
  precipitationSum: number; // mm
  rainSum: number; // mm
  snowfallSum: number; // cm
  precipitationHours: number; // h
  windMax: number; // km/h
  windGustMax: number; // km/h
  windDirection: number; // dominant, degrees (meteorological "from")
  sunshineHours: number; // h (from sunshine_duration seconds)
}

export interface History {
  latitude: number;
  longitude: number;
  timezone: string;
  /** Chronological (oldest → newest); ONLY days with valid data (gaps dropped). */
  days: HistoryDay[];
}

export interface RawHistory {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  daily?: Record<string, Array<number | string | null> | undefined>;
}

const round1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Map Open-Meteo's daily history payload into the typed series. Days whose max
 * temperature is missing/non-finite are DROPPED — Open-Meteo can return short or
 * NaN-padded arrays for remote/ocean points, and the view's promise is "14–30
 * days depending on what the API actually has". Tolerates ragged arrays (each
 * field guarded independently) so a partial upstream never throws.
 */
export function mapHistory(raw: RawHistory): History {
  const dy = raw.daily ?? {};
  const time = (dy.time as string[] | undefined) ?? [];
  const days: HistoryDay[] = [];
  for (let i = 0; i < time.length; i++) {
    const tMaxRaw = dy.temperature_2m_max?.[i];
    if (tMaxRaw == null || !Number.isFinite(Number(tMaxRaw))) continue; // drop no-data days
    days.push({
      date: String(time[i] ?? ""),
      weatherCode: num(dy.weather_code?.[i]),
      tempMax: num(dy.temperature_2m_max?.[i]),
      tempMin: num(dy.temperature_2m_min?.[i]),
      tempMean: num(dy.temperature_2m_mean?.[i]),
      apparentMax: num(dy.apparent_temperature_max?.[i]),
      apparentMin: num(dy.apparent_temperature_min?.[i]),
      precipitationSum: num(dy.precipitation_sum?.[i]),
      rainSum: num(dy.rain_sum?.[i]),
      snowfallSum: num(dy.snowfall_sum?.[i]),
      precipitationHours: num(dy.precipitation_hours?.[i]),
      windMax: num(dy.wind_speed_10m_max?.[i]),
      windGustMax: num(dy.wind_gusts_10m_max?.[i]),
      windDirection: num(dy.wind_direction_10m_dominant?.[i]),
      sunshineHours: round1(num(dy.sunshine_duration?.[i]) / 3600),
    });
  }
  return {
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    timezone: raw.timezone ?? "UTC",
    days,
  };
}

/** Fetch + map the last `days` (clamped 14–30) of history for a coordinate. */
export async function getHistory(
  lat: number,
  lon: number,
  days = 30,
  signal?: AbortSignal,
): Promise<History> {
  const d = Math.max(14, Math.min(30, Math.round(Number.isFinite(days) ? days : 30)));
  const res = await fetch(`${API_HISTORY}?lat=${lat}&lon=${lon}&days=${d}`, { signal });
  if (!res.ok) throw new Error(`history_${res.status}`);
  return mapHistory((await res.json()) as RawHistory);
}

export interface HistoryTrends {
  count: number;
  /** Day-over-day mean-temp change; aligned with days[1..n-1]. */
  tempDeltas: number[];
  /** Day-over-day max-wind change. */
  windDeltas: number[];
  /** Whole-window change = mean(recent half) − mean(earlier half). + = warming/windier. */
  tempChange: number;
  windChange: number;
  meanTemp: number;
  totalPrecip: number;
  totalSunshine: number; // h, summed over the window
  warmest: HistoryDay | null;
  coldest: HistoryDay | null;
  wettest: HistoryDay | null;
  windiest: HistoryDay | null;
  /** Biggest single day-over-day swings (the most notable "change"). */
  biggestTempJump: { date: string; delta: number } | null;
  biggestWindJump: { date: string; delta: number } | null;
}

const EMPTY_TRENDS: HistoryTrends = {
  count: 0,
  tempDeltas: [],
  windDeltas: [],
  tempChange: 0,
  windChange: 0,
  meanTemp: 0,
  totalPrecip: 0,
  totalSunshine: 0,
  warmest: null,
  coldest: null,
  wettest: null,
  windiest: null,
  biggestTempJump: null,
  biggestWindJump: null,
};

/**
 * Derive the changes the History view surfaces. `tempChange`/`windChange` compare
 * the window's recent half against its earlier half (a robust "is it trending
 * warmer / windier?" that a single endpoint-to-endpoint delta would miss on a
 * noisy series). `biggest*Jump` flags the single most dramatic day-over-day swing.
 */
export function historyTrends(h: History): HistoryTrends {
  const d = h.days;
  const n = d.length;
  if (n === 0) return { ...EMPTY_TRENDS };

  const tempDeltas: number[] = [];
  const windDeltas: number[] = [];
  let biggestTempJump: HistoryTrends["biggestTempJump"] = null;
  let biggestWindJump: HistoryTrends["biggestWindJump"] = null;
  for (let i = 1; i < n; i++) {
    const dt = round1(d[i].tempMean - d[i - 1].tempMean);
    const dw = round1(d[i].windMax - d[i - 1].windMax);
    tempDeltas.push(dt);
    windDeltas.push(dw);
    if (!biggestTempJump || Math.abs(dt) > Math.abs(biggestTempJump.delta)) {
      biggestTempJump = { date: d[i].date, delta: dt };
    }
    if (!biggestWindJump || Math.abs(dw) > Math.abs(biggestWindJump.delta)) {
      biggestWindJump = { date: d[i].date, delta: dw };
    }
  }

  const half = Math.max(1, Math.floor(n / 2));
  const mean = (arr: HistoryDay[], f: (x: HistoryDay) => number) =>
    arr.length ? arr.reduce((a, x) => a + f(x), 0) / arr.length : 0;
  const earlier = d.slice(0, half);
  const recent = d.slice(n - half);
  const tempChange = round1(mean(recent, (x) => x.tempMean) - mean(earlier, (x) => x.tempMean));
  const windChange = round1(mean(recent, (x) => x.windMax) - mean(earlier, (x) => x.windMax));

  let warmest = d[0];
  let coldest = d[0];
  let wettest = d[0];
  let windiest = d[0];
  for (const day of d) {
    if (day.tempMax > warmest.tempMax) warmest = day;
    if (day.tempMin < coldest.tempMin) coldest = day;
    if (day.precipitationSum > wettest.precipitationSum) wettest = day;
    if (day.windGustMax > windiest.windGustMax) windiest = day;
  }

  return {
    count: n,
    tempDeltas,
    windDeltas,
    tempChange,
    windChange,
    meanTemp: round1(mean(d, (x) => x.tempMean)),
    totalPrecip: round1(d.reduce((a, x) => a + x.precipitationSum, 0)),
    totalSunshine: round1(d.reduce((a, x) => a + x.sunshineHours, 0)),
    warmest,
    coldest,
    wettest,
    windiest,
    biggestTempJump,
    biggestWindJump,
  };
}

/** One compass sector of the wind rose: how often the wind blew from it over the
 *  window (freq, in days) and the mean of those days' max wind (speed, km/h). */
export interface RoseSector {
  freq: number;
  speed: number;
}

/**
 * Aggregate the window's daily DOMINANT wind directions into the 16 compass
 * sectors the WindRose renders (index 0 = N, going clockwise: N, NNE, NE, …).
 * Each day is binned by its dominant direction; the sector tallies the day count
 * (petal length) and the mean of those days' max wind (petal colour). Days with a
 * non-finite direction or no wind are skipped, so a calm/garbled upstream simply
 * yields shorter petals rather than a skewed rose.
 */
export function windRose(h: History): RoseSector[] {
  const acc = Array.from({ length: 16 }, () => ({ freq: 0, sum: 0 }));
  for (const day of h.days) {
    if (!Number.isFinite(day.windDirection) || day.windMax <= 0) continue;
    const norm = ((day.windDirection % 360) + 360) % 360; // wrap into [0,360)
    const idx = Math.round(norm / 22.5) % 16; // nearest of 16 sectors
    acc[idx].freq += 1;
    acc[idx].sum += day.windMax;
  }
  return acc.map((s) => ({ freq: s.freq, speed: s.freq ? round1(s.sum / s.freq) : 0 }));
}
