import { Wind, Droplets, Sun, Gauge, Eye, CloudRain, TrendingUp, TrendingDown, MoveRight } from "lucide-react";
import type { CurrentWeather } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { convertWind, uvBand, windDirLabel } from "@/lib/weather";
import type { WindUnit } from "@/components/providers/Settings";

export function MetricsGrid({
  current,
  dict,
  locale,
  wind = "kmh",
  className = "",
  pressureDelta,
}: {
  current: CurrentWeather;
  dict: Dict;
  locale: Locale;
  wind?: WindUnit;
  className?: string;
  /** hPa change over the next ~3h — rendered as a tendency arrow (market gap). */
  pressureDelta?: number;
}) {
  const uv = uvBand(current.uvIndex, locale);
  const windUnit = wind === "mph" ? "mph" : "km/h";
  const trend =
    pressureDelta == null || Math.abs(pressureDelta) < 0.8 ? (
      <span className="inline-flex items-center gap-1">hPa <MoveRight className="h-3 w-3" /></span>
    ) : pressureDelta > 0 ? (
      <span className="inline-flex items-center gap-1 text-emerald-400">hPa <TrendingUp className="h-3 w-3" /></span>
    ) : (
      <span className="inline-flex items-center gap-1 text-amber-400">hPa <TrendingDown className="h-3 w-3" /></span>
    );
  const items = [
    {
      icon: <Wind className="h-4 w-4 text-cyan" />,
      label: dict.metrics.wind,
      value: `${Math.round(convertWind(current.windSpeed, wind))} ${windUnit}`,
      sub: `${windDirLabel(current.windDirection, locale)} · ${dict.metrics.gusts} ${Math.round(convertWind(current.windGusts, wind))}`,
    },
    {
      icon: <Droplets className="h-4 w-4 text-cyan" />,
      label: dict.metrics.humidity,
      value: `${current.humidity}%`,
      sub: `${dict.metrics.dewPoint} ${Math.round(current.dewPoint)}°`,
    },
    {
      icon: <CloudRain className="h-4 w-4 text-cyan" />,
      label: dict.metrics.precip,
      value: `${(current.precipitation ?? 0).toFixed(1)} mm`,
      sub: `${dict.metrics.cloudCover} ${current.cloudCover}%`,
    },
    {
      icon: <Sun className="h-4 w-4 text-sun" />,
      label: dict.metrics.uv,
      value: `${Math.round(current.uvIndex)}`,
      sub: <span style={{ color: uv.color }}>{uv.label}</span>,
    },
    {
      icon: <Gauge className="h-4 w-4 text-cyan" />,
      label: dict.metrics.pressure,
      value: `${Math.round(current.pressure)}`,
      sub: trend,
    },
    {
      icon: <Eye className="h-4 w-4 text-cyan" />,
      label: dict.metrics.visibility,
      // current.visibility is METERS (backend DTO contract, same as the web app). Convert to km
      // only here; keep one decimal below 10 km so fog reads "0.4 km", not a rounded "0 km".
      value: `${current.visibility >= 10000 ? Math.round(current.visibility / 1000) : (current.visibility / 1000).toFixed(1)} km`,
      sub: "",
    },
  ];

  return (
    <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 ${className}`}>
      {items.map((m) => (
        <div key={m.label} className="glass glass-hover min-w-0 rounded-xl p-3">
          <div className="flex min-w-0 items-center gap-1.5 text-ink-muted">
            <span className="shrink-0">{m.icon}</span>
            <span className="truncate text-[11px] font-medium uppercase tracking-tight">{m.label}</span>
          </div>
          <div className="mt-1 truncate text-base font-semibold text-ink">{m.value}</div>
          <div className="truncate text-xs text-ink-muted">{m.sub}</div>
        </div>
      ))}
    </div>
  );
}
