"use client";

import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocaleOptional } from "@/lib/i18n";
import { DEFAULT_WEATHER_RETRY_MS, exampleForecast } from "@/lib/example-weather";
import { fmtTemp, fmtZoned } from "@/lib/units";
import { ForecastAvailability } from "./ForecastAvailability";

export interface ExamplePlace {
  latitude: number;
  longitude: number;
  timezone?: string;
  name?: string;
}

function RefreshWeatherRoute() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), DEFAULT_WEATHER_RETRY_MS);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

export function WeatherExample({ place, onRetry, refreshRoute = false }: {
  place: ExamplePlace;
  onRetry?: () => void;
  refreshRoute?: boolean;
}) {
  const locale = useLocaleOptional();
  const code = locale?.code ?? "en";
  const tag = locale?.tag ?? "en";
  const { latitude, longitude, timezone } = place;
  const [stamp, setStamp] = useState<number | null>(null);
  const retry = useEffectEvent(() => onRetry?.());
  const canRetry = onRetry !== undefined;
  useEffect(() => {
    const timer = setTimeout(() => setStamp(Date.now()), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!canRetry) return;
    const timer = setInterval(() => retry(), DEFAULT_WEATHER_RETRY_MS);
    return () => clearInterval(timer);
  }, [canRetry]);

  const forecast = useMemo(() => stamp == null ? null : exampleForecast(latitude, longitude, timezone, stamp),
    [latitude, longitude, timezone, stamp]);
  if (!forecast) return null;
  return (
    <section className="w-full max-w-lg rounded-2xl border border-border bg-veil p-3 text-start"
      aria-label={locale?.t("sec.hourly") ?? "Hourly forecast"}>
      {refreshRoute && <RefreshWeatherRoute />}
      {place.name && <p className="font-semibold text-ink">{place.name}</p>}
      <ForecastAvailability forecast={forecast} lang={code} />
      <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {forecast.hourly.filter((_, index) => index % 3 === 0).slice(0, 4).map(hour => (
          <li key={hour.time} className="rounded-xl bg-veil p-2 text-center">
            <time dateTime={hour.time} className="block text-xs text-ink-soft">
              {fmtZoned(hour.time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone)}
            </time>
            <strong className="mt-1 block text-ink">{fmtTemp(hour.temperature, "metric", false, tag)} °C</strong>
            <span className="text-xs text-ink-soft">{locale?.t("chart.precip") ?? "Precipitation"} {formatPrecipitationProbability(hour.precipitationProbability, tag)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
