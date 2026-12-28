// Pure builders that turn a Forecast into rows for an accessible <table> — the semantic,
// no-JS fallback that mirrors the interactive charts/map. Numbers are pre-rounded; times are
// reduced to HH:MM / date so the render layer stays presentational. Same data the chart
// shows (never a hidden keyword copy).
import type { Forecast } from "@/lib/types";

export interface HourRow {
  /** HH:MM local label. */
  time: string;
  temp: number; // °C
  precipProb: number | null; // %
  precip: number; // mm
  wind: number; // km/h
}

export interface DailyRow {
  /** YYYY-MM-DD. */
  date: string;
  tempMax: number;
  tempMin: number;
  precipProb: number | null;
  wind: number;
}

const r0 = (n: number) => Math.round(n);
const r1 = (n: number) => Math.round(n * 10) / 10;
const hhmm = (iso: string) => (iso.length >= 16 ? iso.slice(11, 16) : iso);

/** Next `n` hourly rows from "now" (falls back to the array head if all are past-labelled). */
export function hourlyRows(fc: Forecast, n = 24): HourRow[] {
  const now = fc.current.time;
  const ahead = fc.hourly.filter((h) => h.time >= now);
  return (ahead.length ? ahead : fc.hourly).slice(0, n).map((h) => ({
    time: hhmm(h.time),
    temp: r0(h.temperature),
    precipProb: h.precipitationProbability == null ? null : r0(h.precipitationProbability),
    precip: r1(h.precipitation ?? 0),
    wind: r0(h.windSpeed ?? 0),
  }));
}

/** First `n` daily rows. */
export function dailyRows(fc: Forecast, n = 7): DailyRow[] {
  return fc.daily.slice(0, n).map((d) => ({
    date: d.date,
    tempMax: r0(d.tempMax),
    tempMin: r0(d.tempMin),
    precipProb: d.precipitationProbability == null ? null : r0(d.precipitationProbability),
    wind: r0(d.windSpeedMax ?? 0),
  }));
}
