import { dtf, safeTimeZone } from "./intl-cache";
import type { Forecast, HourPoint } from "./types";

export const DEFAULT_WEATHER_RETRY_MS = 60_000;

export function weatherRetryDelay(value: string | null): number | undefined {
  if (!value?.trim()) return undefined;
  const seconds = Number(value);
  const delay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(delay) ? Math.max(0, delay) : undefined;
}

export class WeatherRateLimitError extends Error {
  constructor(message: string, public readonly retryAfterMs = DEFAULT_WEATHER_RETRY_MS) {
    super(message);
    this.name = "WeatherRateLimitError";
  }
}

const labels: Record<string, string> = {
  de: "Beispieldaten · Live-Wetter vorübergehend nicht verfügbar",
  es: "Datos de ejemplo · El tiempo en directo no está disponible temporalmente",
  fr: "Données d'exemple · Météo en direct temporairement indisponible",
  it: "Dati di esempio · Meteo in tempo reale temporaneamente non disponibile",
  nl: "Voorbeeldgegevens · Actueel weer tijdelijk niet beschikbaar",
  pl: "Dane przykładowe · Aktualna pogoda jest chwilowo niedostępna",
  pt: "Dados de exemplo · Meteorologia em tempo real temporariamente indisponível",
  tr: "Örnek veriler · Canlı hava durumu geçici olarak kullanılamıyor",
};

export function exampleWeatherLabel(lang: string): string {
  const label = labels[lang.toLowerCase().split(/[-_]/)[0]];
  return typeof label === "string" ? label : "Example data · Live weather temporarily unavailable";
}

/** Illustrative values for rendering only. They are never observations or model output. */
export function exampleForecast(latitude: number, longitude: number, zone?: string, now = Date.now()): Forecast {
  const timezone = safeTimeZone(zone) ?? "UTC";
  const clock = dtf("en-CA", { timeZone: timezone, hour: "2-digit", hourCycle: "h23" });
  const base = 17 + Math.round(3 * Math.sin(latitude + longitude));
  const step = 3_600_000;
  const anchor = Math.floor(now / step) * step;
  const hourly: HourPoint[] = Array.from({ length: 48 }, (_, index) => {
    const instant = new Date(anchor + index * step);
    const localHour = Number(clock.format(instant));
    const isDay = localHour >= 7 && localHour < 19;
    const temperature = base + Math.round(4 * Math.cos((localHour - 15) * Math.PI / 12));
    return { time: instant.toISOString(), temperature, apparentTemperature: temperature - 1,
      weatherCode: 2, isDay, precipitationProbability: 10, precipitation: 0, windSpeed: 12,
      windDirection: 240, windGusts: 20, humidity: 62, pressure: 1016, cloudCover: 38,
      uvIndex: isDay ? 2 : 0, visibility: 19000 };
  });
  const local = dtf("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(anchor);
  const localPart = (type: Intl.DateTimeFormatPartTypes) => Number(local.find(part => part.type === type)?.value);
  const today = Date.UTC(localPart("year"), localPart("month") - 1, localPart("day"));
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + index * 24 * step).toISOString().slice(0, 10);
    return { date, weatherCode: 2, tempMax: base + 4 + index % 2, tempMin: base - 4,
      precipitationProbability: 10, precipitationSum: 0, sunrise: `${date}T07:00`, sunset: `${date}T19:00`,
      uvIndexMax: 2, windSpeedMax: 15, windGustsMax: 22 };
  });
  return { example: true, latitude, longitude, timezone, hourly, daily,
    current: { ...hourly[0], windDirection: 240, pressure: 1016, visibility: 19000 } };
}
