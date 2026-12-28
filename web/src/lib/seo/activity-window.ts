import { activityScore, type Activity, type ActivityInput } from "./activity-score";
import { dtf } from "../intl-cache";

export interface ActivityHour extends ActivityInput { time: string; isDay: boolean }
export interface ActivityForecast { now: string; timezone: string; hours: ActivityHour[] }

/** Wall-clock timestamps from timezone=auto. Never interpret them in the server's zone. */
const wallTime = (time: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(time)
  ? Date.parse(`${time}Z`) : NaN;

export function activityWindow(activity: Activity, forecast: ActivityForecast) {
  const now = wallTime(forecast.now);
  if (!Number.isFinite(now)) return null;
  const startHour = activity === "camping" ? 20 : activity === "grilling" ? 18 : null;
  const length = activity === "camping" ? 12 : activity === "grilling" ? 5 : 3;
  const start = forecast.hours.findIndex(h => wallTime(h.time) >= now &&
    (startHour === null || Number(h.time.slice(11, 13)) === startHour));
  if (start < 0) return null;
  const hours = forecast.hours.slice(start, start + length);
  if (hours.length !== length || hours.some((h, i) =>
    ![h.temp, h.windSpeed, h.precipProb, h.cloudCover, h.weatherCode].every(Number.isFinite) ||
    wallTime(h.time) !== wallTime(hours[0].time) + i * 3600_000)) return null;
  const temperatures = hours.map(h => h.temp);
  const tempMin = Math.min(...temperatures), tempMax = Math.max(...temperatures);
  const temp = activity === "camping" ? tempMin : temperatures.reduce((a, b) => a + b, 0) / length;
  const windSpeed = Math.max(...hours.map(h => h.windSpeed));
  const precip = Math.max(...hours.map(h => h.precipProb));
  const cloudCover = hours.reduce((a, h) => a + h.cloudCover, 0) / length;
  const worst = hours.reduce((a, b) => activityScore(activity, a) <= activityScore(activity, b) ? a : b);
  const score = activityScore(activity, { temp, windSpeed, precipProb: precip, cloudCover, weatherCode: worst.weatherCode });
  return { score, temp, tempMin, tempMax, windSpeed, precip, code: worst.weatherCode,
    isDay: hours[0].isDay, start: hours[0].time, end: hours.at(-1)!.time, timezone: forecast.timezone };
}

export function activityWindowLabel(start: string, end: string, timezone: string, lang: string): string {
  const format = dtf(lang, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${format.format(wallTime(start))} – ${format.format(wallTime(end))} (${timezone})`;
}
