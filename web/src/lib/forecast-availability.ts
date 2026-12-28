import type { Forecast } from "./types";
import { latnDigits } from "./intl-cache";

export type ForecastSource = "open-meteo" | "metno" | "backend";
export const FORECAST_SOURCES: Record<ForecastSource, string> = { "open-meteo": "Open-Meteo", metno: "MET Norway", backend: "Weathervio" };

export function forecastSourceFromHeaders(headers: Headers): ForecastSource | undefined {
  const value = headers.get("x-forecast-source");
  return value && Object.hasOwn(FORECAST_SOURCES, value) ? value as ForecastSource : undefined;
}

export function forecastDaysLabel(forecast: Pick<Forecast, "daily"> | null, lang: string): string {
  return forecastDayCountLabel(forecast?.daily.length ?? 0, lang);
}

export function forecastDayCountLabel(days: number, lang: string): string {
  return new Intl.NumberFormat(latnDigits(lang), { style: "unit", unit: "day", unitDisplay: "long" }).format(Number.isInteger(days) && days > 0 ? days : 0);
}

export function forecastHeading(forecast: Pick<Forecast, "daily">, lang: string, label: string): string {
  return `${label} · ${forecastDaysLabel(forecast, lang)}`;
}

export function cityForecastMeta(forecast: Pick<Forecast, "daily"> | null, lang: string, heading: string, conditions: string,
                                 normalizedDays?: number) {
  const days = normalizedDays ?? forecast?.daily.length ?? 0;
  const period = days > 0 ? forecastDayCountLabel(days, lang) : null;
  return {
    title: [heading, period].filter(Boolean).join(" · "),
    description: [heading, conditions, period].filter(Boolean).join(". "),
  };
}
