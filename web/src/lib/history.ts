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
  weatherCode: number | null;
  tempMax: number | null;
  tempMin: number | null;
  tempMean: number | null;
  apparentMax: number | null;
  apparentMin: number | null;
  precipitationSum: number | null; // mm
  rainSum: number | null; // mm
  snowfallSum: number | null; // cm
  precipitationHours: number | null; // h
  windMax: number | null; // km/h
  windGustMax: number | null; // km/h
  windDirection: number | null; // dominant, degrees (meteorological "from")
  sunshineHours: number | null; // h (from sunshine_duration seconds)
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

function measurement(raw: number | string | null | undefined): number | null {
  if (raw == null || (typeof raw === "string" && !raw.trim())) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function consecutiveHistoryDays(previous: string, next: string): boolean {
  return Date.parse(next) - Date.parse(previous) === 86_400_000;
}

/**
 * Map Open-Meteo's daily history payload into the typed series. Keep days with
 * any measurement so a gap in one field never discards the other fields.
 */
export function mapHistory(raw: RawHistory): History {
  const dy = raw.daily ?? {};
  const time = (dy.time as string[] | undefined) ?? [];
  const days: HistoryDay[] = [];
  for (let i = 0; i < time.length; i++) {
    const date = time[i];
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) continue;
    const sunshineSeconds = measurement(dy.sunshine_duration?.[i]);
    const measurements = {
      tempMax: measurement(dy.temperature_2m_max?.[i]),
      weatherCode: measurement(dy.weather_code?.[i]),
      tempMin: measurement(dy.temperature_2m_min?.[i]),
      tempMean: measurement(dy.temperature_2m_mean?.[i]),
      apparentMax: measurement(dy.apparent_temperature_max?.[i]),
      apparentMin: measurement(dy.apparent_temperature_min?.[i]),
      precipitationSum: measurement(dy.precipitation_sum?.[i]),
      rainSum: measurement(dy.rain_sum?.[i]),
      snowfallSum: measurement(dy.snowfall_sum?.[i]),
      precipitationHours: measurement(dy.precipitation_hours?.[i]),
      windMax: measurement(dy.wind_speed_10m_max?.[i]),
      windGustMax: measurement(dy.wind_gusts_10m_max?.[i]),
      windDirection: measurement(dy.wind_direction_10m_dominant?.[i]),
      sunshineHours: sunshineSeconds === null ? null : round1(sunshineSeconds / 3600),
    };
    if (Object.values(measurements).some(value => value !== null)) days.push({ date, ...measurements });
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
  /** Day-over-day mean-temp change; null across gaps, aligned with days[1..n-1]. */
  tempDeltas: (number | null)[];
  /** Day-over-day max-wind change. */
  windDeltas: (number | null)[];
  /** Whole-window change = mean(recent half) − mean(earlier half). + = warming/windier. */
  tempChange: number | null;
  windChange: number | null;
  meanTemp: number | null;
  totalPrecip: number | null;
  totalSunshine: number | null; // h, summed over the window
  warmest: HistoryDay | null;
  coldest: HistoryDay | null;
  wettest: HistoryDay | null;
  windiest: HistoryDay | null;
  /** Biggest single day-over-day swings (the most notable "change"). */
  biggestTempJump: { date: string; delta: number } | null;
  biggestWindJump: { date: string; delta: number } | null;
}

type DayMetric = (day: HistoryDay) => number | null;

function aggregate(days: HistoryDay[], metric: DayMetric, average = false): number | null {
  let count = 0;
  let total = 0;
  for (const day of days) {
    const value = metric(day);
    if (value === null) continue;
    count++;
    total += value;
  }
  return count === 0 ? null : total / (average ? count : 1);
}

function difference(previous: number | null, next: number | null): number | null {
  return previous === null || next === null ? null : round1(next - previous);
}

function changes(days: HistoryDay[], metric: DayMetric) {
  let biggest: HistoryTrends["biggestTempJump"] = null;
  const deltas: (number | null)[] = [];
  for (let i = 1; i < days.length; i++) {
    const previous = days[i - 1];
    const day = days[i];
    const delta = consecutiveHistoryDays(previous.date, day.date) ? difference(metric(previous), metric(day)) : null;
    if (delta !== null && (!biggest || Math.abs(delta) > Math.abs(biggest.delta))) biggest = { date: day.date, delta };
    deltas.push(delta);
  }
  return { deltas, biggest };
}

function extreme(days: HistoryDay[], metric: DayMetric, lowest = false): HistoryDay | null {
  let best: HistoryDay | null = null;
  let bestValue = lowest ? Infinity : -Infinity;
  for (const day of days) {
    const value = metric(day);
    if (value !== null && (lowest ? value < bestValue : value > bestValue)) {
      best = day;
      bestValue = value;
    }
  }
  return best;
}

/**
 * Derive the changes the History view surfaces. `tempChange`/`windChange` compare
 * the window's recent half against its earlier half (a robust "is it trending
 * warmer / windier?" that a single endpoint-to-endpoint delta would miss on a
 * noisy series). `biggest*Jump` flags the single most dramatic day-over-day swing.
 */
export function historyTrends(h: History): HistoryTrends {
  const days = h.days;
  const half = Math.floor(days.length / 2);
  const earlier = days.slice(0, half);
  const recent = days.slice(days.length - half);
  const temperature = changes(days, day => day.tempMean);
  const wind = changes(days, day => day.windMax);
  const windowChange = (metric: DayMetric) => difference(aggregate(earlier, metric, true), aggregate(recent, metric, true));
  const rounded = (value: number | null) => value === null ? null : round1(value);
  return {
    count: days.length,
    tempDeltas: temperature.deltas,
    windDeltas: wind.deltas,
    tempChange: windowChange(day => day.tempMean),
    windChange: windowChange(day => day.windMax),
    meanTemp: rounded(aggregate(days, day => day.tempMean, true)),
    totalPrecip: rounded(aggregate(days, day => day.precipitationSum)),
    totalSunshine: rounded(aggregate(days, day => day.sunshineHours)),
    warmest: extreme(days, day => day.tempMax),
    coldest: extreme(days, day => day.tempMin, true),
    wettest: extreme(days, day => day.precipitationSum),
    windiest: extreme(days, day => day.windGustMax),
    biggestTempJump: temperature.biggest,
    biggestWindJump: wind.biggest,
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
    if (day.windDirection === null || !Number.isFinite(day.windDirection) || day.windMax === null || day.windMax <= 0) continue;
    const norm = ((day.windDirection % 360) + 360) % 360; // wrap into [0,360)
    const idx = Math.round(norm / 22.5) % 16; // nearest of 16 sectors
    acc[idx].freq += 1;
    acc[idx].sum += day.windMax;
  }
  return acc.map((s) => ({ freq: s.freq, speed: s.freq ? round1(s.sum / s.freq) : 0 }));
}
