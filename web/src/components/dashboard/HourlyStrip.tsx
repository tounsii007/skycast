"use client";

import { Droplet } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtTemp } from "@/lib/units";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

export function HourlyStrip() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();

  if (loading || !forecast) {
    return <GlassCard className="h-[150px] skeleton" sheen={false}><span /></GlassCard>;
  }

  const now = new Date(forecast.current.time).getTime();
  const hours = forecast.hourly
    .map((h, i) => ({ ...h, i }))
    .filter((h) => new Date(h.time).getTime() >= now - 3600_000)
    .slice(0, 24);

  return (
    <GlassCard>
      <CardLabel>{t("sec.hourly")}</CardLabel>
      <div className="-mx-2 mt-3 flex gap-1 overflow-x-auto px-2 pb-1 no-scrollbar">
        {hours.map((h, idx) => {
          const d = new Date(h.time);
          const label =
            idx === 0
              ? t("lbl.now")
              : new Intl.DateTimeFormat(tag, {
                  hour: "numeric",
                  timeZone: forecast.timezone,
                }).format(d);
          return (
            <div
              key={h.time}
              className={`flex min-w-[62px] flex-col items-center gap-2 rounded-2xl px-2 py-3 transition ${
                idx === 0 ? "bg-brand/12" : "hover:bg-white/5"
              }`}
            >
              <span className="text-xs font-medium text-ink-soft">{label}</span>
              <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="size-6 text-ink" />
              <span className="text-sm font-semibold text-ink">{fmtTemp(h.temperature, units)}</span>
              <span
                className={`flex items-center gap-0.5 text-xs ${
                  h.precipitationProbability >= 30 ? "text-brand" : "text-ink-dim"
                }`}
              >
                <Droplet className="size-2.5" />
                {h.precipitationProbability}%
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
