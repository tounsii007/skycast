"use client";

// SELF-HEALING client fallback for the city weather page. The SSR render calls
// getForecastDirect (Open-Meteo → MET Norway); if BOTH are transiently unavailable at
// render time the page would show only its <h1> — AND ISR would cache that empty shell
// for the whole revalidate window (the "only the title renders" bug on Kinshasa,
// Hyderabad, …). This component is mounted in that empty branch: on the client it
// live-fetches the forecast via /api/forecast (a DIFFERENT, request-time path with its
// own MET Norway fallback), so a visitor served a cached-empty page can recover live weather.
import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { useForecast, useRetryCountdown } from "@/lib/hooks";
import { useHeroImage, type HeroPlace } from "@/lib/images/use-hero";
import { WeatherHero } from "@/components/weather/WeatherHero";
import { forecastDaysLabel } from "@/lib/forecast-availability";
import { weatherTheme } from "@/lib/weather/themes";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass, fmtNum, fmtPercent, fmtZoned, localizeDigits, speedUnit, tempInk } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { CityHourly } from "@/app/(en)/weather/[...slug]/CityHourly";
import { Cloud, Droplets, Eye, Gauge, SunMedium, Thermometer, Wind } from "lucide-react";

export interface FallbackLabels {
  error: string;
  retry: string;
  feelsLike: string;
  humidity: string;
  pressure: string;
  wind: string;
  cloud: string;
  uv: string;
  visibility: string;
  hourlyForecast: string;
  hourlyAria: string;
}

const round = (n: number) => Math.round(n);

export function CityWeatherFallback({
  lat,
  lon,
  timezone,
  lang,
  bcp,
  labels,
  place,
  preview,
}: {
  lat: number;
  lon: number;
  /** Best-effort IANA zone from the resolved place, so hourly ticks read in city-local time. */
  timezone?: string;
  lang: string;
  bcp: string;
  labels: FallbackLabels;
  place?: HeroPlace;
  preview?: ReactNode;
}) {
  const { data, loading, error, stale, retry, retryAt } = useForecast(lat, lon, timezone);
  const retryInSeconds = useRetryCountdown(error || data?.example ? retryAt : undefined);
  const candidate = data && !data.example ? data : stale?.forecast;
  const fc = candidate?.example ? undefined : candidate;
  const hero = useHeroImage(place ?? null);

  if (!fc) {
    return (
      <div className="space-y-3 rounded-3xl glass p-5" aria-busy={loading || undefined}>
        <p className="text-sm text-ink-soft">{labels.error}</p>
        {preview}
        {(error || data?.example) && <button
          type="button"
          onClick={retry}
          disabled={loading}
          aria-busy={loading}
          className="mt-3 inline-flex items-center gap-2 rounded-full inset-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-veil disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          {labels.retry}
          {retryInSeconds !== undefined && <span className="tnum text-ink-dim">({retryInSeconds}s)</span>}
        </button>}
      </div>
    );
  }

  const c = fc.current;
  const dailyLabel = forecastDaysLabel(fc, lang);
  const tz = fc.timezone || timezone || "UTC";
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang as never);
  const today = fc.daily[0];
  const startIdx = Math.max(0, fc.hourly.findIndex((h) => h.time >= c.time));
  const hours = fc.hourly.slice(startIdx, startIdx + 24);
  const kmh = speedUnit("metric", lang);
  const feels =
    Number.isFinite(c.apparentTemperature) && Math.abs(c.apparentTemperature - c.temperature) >= 1
      ? c.apparentTemperature
      : null;

  const facts: Array<{ icon: typeof Wind; label: string; value: string }> = [
    { icon: Droplets, label: labels.feelsLike, value: `${fmtNum(round(c.apparentTemperature), bcp)} °C` },
    { icon: Droplets, label: labels.humidity, value: fmtPercent(round(c.humidity), bcp) },
    { icon: Wind, label: labels.wind, value: `${fmtNum(round(c.windSpeed), bcp)} ${kmh} ${compass(c.windDirection, lang)}` },
    { icon: Gauge, label: labels.pressure, value: `${fmtNum(round(c.pressure), bcp)} hPa` },
    { icon: Cloud, label: labels.cloud, value: fmtPercent(round(c.cloudCover), bcp) },
    { icon: SunMedium, label: labels.uv, value: `${fmtNum(round(c.uvIndex), bcp)}` },
    { icon: Eye, label: labels.visibility, value: c.visibility > 0 ? `${fmtNum(round(c.visibility / 1000), bcp)} km` : "—" },
    { icon: Thermometer, label: "Min · Max", value: today ? `${round(today.tempMin)}° / ${round(today.tempMax)}°` : "—" },
  ];

  const fmtDay = (iso: string) => fmtZoned(iso, bcp, { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className="space-y-5">
      {stale && <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-veil p-3">
        <StaleBadge ts={stale.ts} />
        <button type="button" className="chip" onClick={retry} disabled={loading} aria-busy={loading}>{labels.retry}{retryInSeconds !== undefined ? ` (${retryInSeconds}s)` : ""}</button>
      </div>}
      {place && <WeatherHero as="div" place={place.name} placeContext={place.country}
        temperature={`${fmtNum(round(c.temperature), bcp)}°`} condition={cond} rawTemperature={c.temperature}
        weatherCode={c.weatherCode} isDay={c.isDay} windSpeed={c.windSpeed}
        theme={weatherTheme({ code: c.weatherCode, kind: weatherInfo(c.weatherCode).kind, isDay: c.isDay, temperature: c.temperature })}
        hero={hero} photoAlt={[place.name, place.country].filter(Boolean).join(", ")} metrics={[]} priority />}
      {/* Current conditions */}
      <section className="rounded-3xl glass p-5">
        {!place && <div className="flex items-end gap-4">
          <AnimatedWeatherIcon code={c.weatherCode} isDay={c.isDay} temp={c.temperature} glow label={cond} className="size-16 shrink-0 self-center text-ink sm:size-20" />
          <span className="tnum text-6xl font-light leading-none text-ink">{round(c.temperature)}°</span>
          <div className="pb-1">
            <div className="text-lg font-medium text-ink">{cond}</div>
            {feels != null && <div className="text-sm text-ink-soft tnum">{labels.feelsLike} {round(feels)} °C</div>}
          </div>
        </div>}
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="metric-tile px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim">
                <f.icon className="size-3.5 shrink-0" aria-hidden="true" />
                {f.label}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-ink tnum truncate">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Next 24 h */}
      {hours.length > 2 && (
        <section className="rounded-3xl glass p-5" aria-label={labels.hourlyForecast}>
          <h2 className="text-sm font-semibold text-ink">{labels.hourlyForecast}</h2>
          <div className="mt-3">
            <CityHourly times={hours.map((h) => h.time)} temps={hours.map((h) => h.temperature)} timezone={tz} ariaLabel={labels.hourlyAria} peakRain={null} />
          </div>
        </section>
      )}

      {/* Daily outlook */}
      {fc.daily.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={dailyLabel}>
          <h2 className="text-sm font-semibold text-ink">{dailyLabel}</h2>
          <ul className="mt-3 divide-y divide-veil-strong">
            {fc.daily.slice(0, 16).map((d) => {
              const dc = conditionLabel(weatherInfo(d.weatherCode).kind, lang as never);
              return (
                <li key={d.date} className="flex items-center gap-3 py-2 text-sm">
                  <span className="w-24 shrink-0 text-ink-soft">{fmtDay(d.date)}</span>
                  <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} label={dc} className="size-6 shrink-0 text-ink" />
                  <span className="flex-1 truncate text-ink-soft">{dc}</span>
                  {d.precipitationProbability != null && (
                    <span className="tnum flex items-center gap-1 text-xs text-brand"><Droplets className="size-3" aria-hidden="true" />{localizeDigits(String(round(d.precipitationProbability)), lang as never)}%</span>
                  )}
                  <span className="tnum w-16 shrink-0 text-end font-semibold">
                    <span style={{ color: tempInk(d.tempMax) }}>{round(d.tempMax)}°</span>
                    <span className="text-ink-dim"> / {round(d.tempMin)}°</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
