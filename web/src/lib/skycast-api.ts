import type { CurrentWeather, DayPoint, Forecast, HourPoint } from "./types";

// Shared SKYCAST Spring Boot backend — the same API the mobile app calls.
const BASE = process.env.NEXT_PUBLIC_SKYCAST_API ?? "http://localhost:8080/api/v1";

interface RawBackend {
  latitude: number;
  longitude: number;
  timezone: string;
  current: Record<string, number | string | boolean>;
  hourly: Array<Record<string, number | string | boolean>>;
  daily: Array<Record<string, number | string | boolean>>;
}

/**
 * Best-effort fetch from the SKYCAST backend (Open-Meteo + MET Norway consensus).
 * Returns null on any failure so callers transparently fall back to direct APIs.
 */
export async function backendForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<Forecast | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    signal?.addEventListener("abort", () => ctrl.abort());
    const res = await fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    return map((await res.json()) as RawBackend);
  } catch {
    return null;
  }
}

const n = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

function map(d: RawBackend): Forecast {
  const c = d.current;
  const current: CurrentWeather = {
    time: String(c.time),
    temperature: n(c.temperature),
    apparentTemperature: n(c.apparentTemperature),
    weatherCode: n(c.weatherCode),
    isDay: c.isDay === true,
    windSpeed: n(c.windSpeed),
    windDirection: n(c.windDirection),
    windGusts: n(c.windGusts),
    humidity: n(c.humidity),
    pressure: n(c.pressure),
    precipitation: n(c.precipitation),
    cloudCover: n(c.cloudCover),
    uvIndex: n(c.uvIndex),
    visibility: n(c.visibility),
  };
  const hourly: HourPoint[] = d.hourly.map((h) => ({
    time: String(h.time),
    temperature: n(h.temperature),
    weatherCode: n(h.weatherCode),
    precipitationProbability: n(h.precipitationProbability),
    isDay: h.isDay === true,
    windSpeed: n(h.windSpeed),
    apparentTemperature: n(h.apparentTemperature),
    windGusts: n(h.windGusts),
    humidity: n(h.humidity),
    precipitation: n(h.precipitation),
    uvIndex: n(h.uvIndex),
    cloudCover: n(h.cloudCover),
  }));
  const daily: DayPoint[] = d.daily.map((day) => ({
    date: String(day.date),
    weatherCode: n(day.weatherCode),
    tempMax: n(day.tempMax),
    tempMin: n(day.tempMin),
    precipitationProbability: n(day.precipitationProbability),
    precipitationSum: n(day.precipitationSum),
    sunrise: String(day.sunrise),
    sunset: String(day.sunset),
    uvIndexMax: n(day.uvIndexMax),
    windSpeedMax: n(day.windSpeedMax),
  }));
  return { latitude: d.latitude, longitude: d.longitude, timezone: d.timezone, current, hourly, daily };
}
