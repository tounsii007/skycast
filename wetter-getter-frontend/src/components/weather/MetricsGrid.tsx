import { Wind, Droplets, Sun, Gauge, Eye } from "lucide-react";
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
}: {
  current: CurrentWeather;
  dict: Dict;
  locale: Locale;
  wind?: WindUnit;
  className?: string;
}) {
  const uv = uvBand(current.uvIndex, locale);
  const windUnit = wind === "mph" ? "mph" : "km/h";
  const items = [
    {
      icon: <Wind className="h-4 w-4 text-cyan" />,
      label: dict.metrics.wind,
      value: `${Math.round(convertWind(current.windSpeed, wind))} ${windUnit}`,
      sub: windDirLabel(current.windDirection, locale),
    },
    {
      icon: <Droplets className="h-4 w-4 text-cyan" />,
      label: dict.metrics.humidity,
      value: `${current.humidity}%`,
      sub: `${dict.metrics.dewPoint} ${Math.round(current.dewPoint)}°`,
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
      sub: "hPa",
    },
    {
      icon: <Eye className="h-4 w-4 text-cyan" />,
      label: dict.metrics.visibility,
      value: `${Math.round(current.visibility)} km`,
      sub: `${dict.metrics.cloudCover} ${current.cloudCover}%`,
    },
  ];

  return (
    <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 ${className}`}>
      {items.map((m) => (
        <div key={m.label} className="glass glass-hover rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-ink-muted">
            {m.icon}
            <span className="text-[11px] font-medium uppercase tracking-wide">{m.label}</span>
          </div>
          <div className="mt-1 text-base font-semibold text-ink">{m.value}</div>
          <div className="text-xs text-ink-muted">{m.sub}</div>
        </div>
      ))}
    </div>
  );
}
