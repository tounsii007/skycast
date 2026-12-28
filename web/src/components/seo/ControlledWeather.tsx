import "server-only";
import { connection } from "next/server";
import { headers } from "next/headers";
import { ControlledReading } from "@/components/weather/ControlledReading";
import { fetchControlledWeather } from "@/lib/server/controlled-weather";
import type { City } from "@/lib/world-cities";
import type { ForecastVariant } from "@/lib/seo/forecast-variant";

export { controlledWeatherUi } from "@/lib/server/controlled-weather";

function load(city: City, days: number, current: boolean, cacheOnly: boolean) {
  return fetchControlledWeather({ lat: city.lat, lon: city.lon, country: city.countryCode,
    timezone: city.timezone, days, current, cacheOnly });
}

function horizon(variant?: ForecastVariant): number {
  return variant === "14-days" ? 14 : variant === "hourly" ? 2 : 5;
}

export async function controlledWeatherMetadata(city: City, variant?: ForecastVariant) {
  const days = horizon(variant);
  const view = await load(city, days, false, true);
  if (!view) return { available: false, days: 0 };
  const model = view.result.forecast;
  const usableDays = model.days.filter(day => day.minC != null || day.maxC != null);
  const usableSamples = model.samples.filter(point => point.temperatureC != null && Date.parse(point.time) >= view.renderedAt);
  return { available: usableDays.length > 0 || usableSamples.length > 0, days: Math.min(days, usableDays.length) };
}

export async function ControlledWeather({ city, lang, locale, variant, unavailable }: {
  city: City; lang: string; locale: string; variant?: ForecastVariant; unavailable: string;
}) {
  await connection();
  const request = await headers();
  const cacheOnly = request.get("next-router-prefetch") === "1"
    || /\bprefetch\b/i.test([request.get("purpose"), request.get("sec-purpose")].filter(Boolean).join(" "));
  const requestedDays = horizon(variant);
  const view = await load(city, requestedDays, !variant, cacheOnly);
  if (!view) return <p>{unavailable}</p>;
  return <ControlledReading result={view.result} renderedAt={view.renderedAt} lang={lang} locale={locale}
    requestedDays={requestedDays} mode={variant === "hourly" ? "hourly" : "overview"} />;
}
