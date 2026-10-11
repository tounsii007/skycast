"use client";

// SELF-HEALING client fallback for the city weather page. The SSR render calls
// getForecastDirect (Open-Meteo → MET Norway); if BOTH are transiently unavailable at
// render time the page would show only its <h1> — AND ISR would cache that empty shell
// for the whole revalidate window (the "only the title renders" bug on Kinshasa,
// Hyderabad, …). This component is mounted in that empty branch: on the client it
// live-fetches the forecast via /api/forecast (a DIFFERENT, request-time path with its
// own MET Norway fallback, not the poisoned full-route cache), so a visitor served a
// cached-empty page still always sees real weather. Crawlers keep the SSR markup +
// JSON-LD the server already emitted; this only rescues the human view.
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { getForecast } from "@/lib/open-meteo";
import type { Forecast } from "@/lib/types";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { compass, fmtNum, fmtPercent, fmtZoned, localizeDigits, speedUnit, tempColor, tempInk } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { CityHourly } from "@/app/(en)/weather/[...slug]/CityHourly";
import { Cloud, Droplets, Eye, Gauge, SunMedium, Thermometer, Wind } from "lucide-react";
import { useHydrated } from "@/lib/use-hydrated";

export interface FallbackLabels {
  loading: string;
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
  forecast16: string;
}

const round = (n: number) => Math.round(n);

export function CityWeatherFallback({
  lat,
  lon,
  timezone,
  lang,
  bcp,
  labels,
}: {
  lat: number;
  lon: number;
  /** Best-effort IANA zone from the resolved place, so hourly ticks read in city-local time. */
  timezone?: string;
  lang: string;
  bcp: string;
  labels: FallbackLabels;
}) {
  const [fc, setFc] = useState<Forecast | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const hydrated = useHydrated();

  // Only setState ASYNCHRONOUSLY (inside the promise callbacks) so this is safe to call
  // straight from the mount effect without triggering a synchronous cascading render.
  const run = useCallback(
    (signal?: AbortSignal) => {
      getForecast(lat, lon, signal, timezone)
        .then((f) => {
          if (signal?.aborted) return;
          setFc(f);
          setState("ok");
        })
        .catch(() => {
          if (signal?.aborted) return;
          setState("error");
        });
    },
    [lat, lon, timezone],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    run(ctrl.signal);
    return () => ctrl.abort();
  }, [run]);

  // Retry is a user event → a synchronous "loading" reset here is fine.
  const retry = () => {
    setState("loading");
    run();
  };

  if (state === "error") {
    return (
      <div className="rounded-3xl glass p-5 text-center">
        <p className="text-sm text-ink-soft">{labels.error}</p>
        <button
          type="button"
          onClick={retry}
          className="mt-3 inline-flex items-center gap-2 rounded-full inset-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-veil"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          {labels.retry}
        </button>
      </div>
    );
  }

  if (state === "loading" || !fc) {
    // Der Ladesatz ERST NACH DER HYDRATION. Dieser Rueckweg mountet genau dann, wenn beide
    // Quellen beim Rendern geschwiegen haben — die Seite traegt also ohnehin keinen
    // Messwert, und ISR friert diesen Zustand fuer das ganze Fenster ein. Stand der Satz
    // schon im SSR, war „Loading climate data…" der letzte Stand, den ein Leser ohne
    // JavaScript und jeder Crawler von dieser Ortsseite bekam: eine Ankuendigung, die in
    // seiner Fassung nie eingeloest wird. Vor der Hydration laeuft hier kein Abruf, also
    // wird auch nichts angekuendigt; `aria-busy` sagt dem Vorleser, dass es noch arbeitet.
    // Dieselbe Trennung wie in WarningStatusLive und ClimateView.
    return (
      <div className="space-y-4" aria-busy="true" aria-label={hydrated ? labels.loading : undefined}>
        <div className="h-40 animate-pulse rounded-3xl glass" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl inset-surface" />
          ))}
        </div>
        {hydrated && <span className="sr-only">{labels.loading}</span>}
      </div>
    );
  }

  const c = fc.current;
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
      {/* Current conditions */}
      <section className="rounded-3xl glass p-5">
        <div className="flex items-end gap-4">
          <AnimatedWeatherIcon code={c.weatherCode} isDay={c.isDay} temp={c.temperature} glow label={cond} className="size-16 shrink-0 self-center text-ink sm:size-20" />
          <span className="tnum text-6xl font-light leading-none text-ink">{round(c.temperature)}°</span>
          <div className="pb-1">
            <div className="text-lg font-medium text-ink">{cond}</div>
            {feels != null && <div className="text-sm text-ink-soft tnum">{labels.feelsLike} {round(feels)} °C</div>}
          </div>
        </div>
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
        <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-fallback-hourly-forecast">
          <h2 id="city-weather-fallback-hourly-forecast" className="text-sm font-semibold text-ink">{labels.hourlyForecast}</h2>
          <div className="mt-3">
            <CityHourly times={hours.map((h) => h.time)} temps={hours.map((h) => h.temperature)} timezone={tz} ariaLabel={labels.hourlyAria} peakRain={null} />
          </div>
        </section>
      )}

      {/* 16-day outlook */}
      {fc.daily.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="city-weather-fallback-forecast16">
          <h2 id="city-weather-fallback-forecast16" className="text-sm font-semibold text-ink">{labels.forecast16}</h2>
          <ul className="mt-3 divide-y divide-veil-strong">
            {fc.daily.slice(0, 16).map((d) => {
              const dc = conditionLabel(weatherInfo(d.weatherCode).kind, lang as never);
              return (
                <li key={d.date} className="flex items-center gap-3 py-2 text-sm">
                  <span className="w-24 shrink-0 text-ink-soft">{fmtDay(d.date)}</span>
                  <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} label={dc} className="size-6 shrink-0 text-ink" />
                  <span className="flex-1 truncate text-ink-soft">{dc}</span>
                  {d.precipitationProbability > 0 && (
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
