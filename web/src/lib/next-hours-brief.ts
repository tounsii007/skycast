import type { Forecast, HourPoint } from "./types";
import { precipitationChance, weatherKind } from "./weather-codes";

const HOUR = 3_600_000;
// Open-Meteo uses local wall clocks; the fallback can use real instants. Keep
// these two axes separate and never interpret a wall clock in the browser zone.
function timestamp(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::\d{2}(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/.exec(value);
  if (!match) return null;
  const local = Date.parse(`${match[1]}Z`);
  if (!Number.isFinite(local) || new Date(local).toISOString().slice(0, 16) !== match[1]) return null;
  const absolute = !!match[2];
  const at = Date.parse(absolute ? value : `${value}Z`);
  return Number.isFinite(at) ? { at, absolute } : null;
}
const chance = (h: HourPoint) => precipitationChance(h.precipitationProbability);
const pop = (h: HourPoint) => chance(h).value ?? -1;
const complete = (h: HourPoint) => [h.temperature, h.precipitation,
  h.weatherCode, h.windSpeed, h.windGusts].every(Number.isFinite) &&
  (h.precipitationProbability == null || chance(h).value != null);
const wet = (h: HourPoint) => ["rain", "drizzle", "thunder", "snow"].includes(weatherKind(h.weatherCode));

export function nextHoursBrief(forecast: Forecast) {
  const current = timestamp(forecast.current.time);
  if (!current) return null;
  const samples = forecast.hourly.map(hour => ({ hour, stamp: timestamp(hour.time) }));
  if (samples.some(({ stamp }) => !stamp || stamp.absolute !== current.absolute)) return null;
  const ordered = samples.map(({ hour, stamp }) => ({ ...hour, at: stamp!.at })).sort((a, b) => a.at - b.at);
  // Anchor to the actual provider interval, including half/quarter-hour offsets.
  const start = ordered.find(h => h.at <= current.at && h.at + HOUR > current.at)?.at;
  if (start == null) return null;
  const hours = ordered.filter(h => h.at >= start && h.at < start + 12 * HOUR);
  const intervalEnd = (at: number) => {
    const iso = new Date(at + HOUR).toISOString();
    return current.absolute ? iso : iso.slice(0, 16);
  };
  // A broken/gapped series cannot support a compact outlook.
  if (hours.length < 2 || hours.some((h, i) => !complete(h) || h.at !== start + i * HOUR)) return null;
  const precipitation = hours.find(h => pop(h) >= 50 || h.precipitation >= 0.2 || wet(h));
  const calm = (h: HourPoint) => h.isDay && h.precipitationProbability != null && pop(h) <= 20 && h.precipitation <= 0.1 &&
    h.temperature >= 5 && h.temperature <= 28 && h.windSpeed <= 25 && h.windGusts <= 40 &&
    !wet(h) && weatherKind(h.weatherCode) !== "fog";
  let window: { start: string; end: string; score: number } | null = null;
  for (let i = 0; i < hours.length - 1; i++) {
    const pair = hours.slice(i, i + 2);
    // Do not advertise an interval whose first part has already elapsed.
    if (pair[0].at < current.at || !pair.every(calm)) continue;
    const score = pair.reduce((sum, h) => sum + pop(h) + h.windSpeed + Math.abs(h.temperature - 20), 0);
    if (!window || score < window.score) {
      window = { start: pair[0].time, end: intervalEnd(pair[1].at), score };
    }
  }
  const peak = hours.reduce((best, hour) => pop(hour) > pop(best) ? hour : best);
  return { peakProbability: chance(peak).value, rainAt: precipitation?.time ?? null,
    rainEstimated: chance(precipitation ?? peak).estimated,
    rainProbability: precipitation ? chance(precipitation).value : null, rainNow: !!precipitation && precipitation.at <= current.at,
    window, start: hours[0].time, end: intervalEnd(hours.at(-1)!.at) };
}
