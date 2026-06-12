"use client";

import { motion } from "framer-motion";
import { Cloud, CloudRain, Droplet, Droplets, SunMedium, Thermometer, Wind } from "lucide-react";
import { useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCondition } from "@/lib/weather-codes";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

export function HourlyStrip() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();
  const [sel, setSel] = useState(0);

  if (loading || !forecast) {
    return <GlassCard className="h-[150px] skeleton" sheen={false}><span /></GlassCard>;
  }

  const spd = units === "imperial" ? "mph" : "km/h";
  const now = new Date(forecast.current.time).getTime();
  const hours = forecast.hourly
    .map((h, i) => ({ ...h, i }))
    .filter((h) => new Date(h.time).getTime() >= now - 3600_000)
    .slice(0, 24);

  const sh = hours[Math.min(sel, hours.length - 1)] ?? hours[0];
  const selTime = sh
    ? new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", timeZone: forecast.timezone }).format(new Date(sh.time))
    : "";

  return (
    <GlassCard>
      <CardLabel>{t("sec.hourly")}</CardLabel>
      <div className="-mx-2 mt-3 flex gap-1 overflow-x-auto px-2 pb-1 no-scrollbar">
        {hours.map((h, idx) => {
          const d = new Date(h.time);
          const label =
            idx === 0
              ? t("lbl.now")
              : new Intl.DateTimeFormat(tag, { hour: "numeric", timeZone: forecast.timezone }).format(d);
          const active = idx === sel;
          return (
            <button
              key={h.time}
              type="button"
              onClick={() => setSel(idx)}
              aria-pressed={active}
              className={`flex min-w-[62px] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 transition ${
                active ? "bg-brand/15 ring-1 ring-brand/40" : "hover:bg-white/5"
              }`}
            >
              <span className="text-xs font-medium text-ink-soft">{label}</span>
              <AnimatedWeatherIcon
                code={h.weatherCode}
                isDay={h.isDay}
                temp={h.temperature}
                windSpeed={h.windSpeed}
                label={localizedCondition(h.weatherCode, code)}
                className="size-8"
              />
              <span className="text-sm font-semibold text-ink">{fmtTemp(h.temperature, units)}</span>
              <span className={`flex items-center gap-0.5 text-xs ${h.precipitationProbability >= 30 ? "text-brand" : "text-ink-dim"}`}>
                <Droplet className="size-2.5" />
                {h.precipitationProbability}%
              </span>
              <span className="flex items-center gap-0.5 text-[10px] text-ink-dim">
                <Wind className="size-2.5" />
                {fmtSpeed(h.windSpeed, units)}
              </span>
            </button>
          );
        })}
      </div>

      {sh && (
        <motion.div
          key={sh.time}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mt-3 rounded-2xl bg-white/[0.03] p-3"
        >
          <div className="mb-2.5 flex items-center gap-2">
            <AnimatedWeatherIcon code={sh.weatherCode} isDay={sh.isDay} label={localizedCondition(sh.weatherCode, code)} className="size-6" />
            <span className="text-sm font-semibold text-ink">{selTime}</span>
            <span className="truncate text-xs text-ink-soft">· {localizedCondition(sh.weatherCode, code)}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 gap-y-3 text-xs sm:grid-cols-6">
            <Stat icon={Thermometer} caption={t("lbl.feelsLike")} value={fmtTemp(sh.apparentTemperature, units)} />
            <Stat icon={Wind} caption={t("m.wind")} value={`${fmtSpeed(sh.windSpeed, units)}–${fmtSpeed(sh.windGusts, units)} ${spd}`} />
            <Stat icon={CloudRain} caption={`${sh.precipitationProbability}%`} value={`${sh.precipitation.toFixed(1)} mm`} />
            <Stat icon={Droplets} caption={t("m.humidity")} value={`${sh.humidity}%`} />
            <Stat icon={SunMedium} caption={t("m.uvIndex")} value={`${Math.round(sh.uvIndex)}`} />
            <Stat icon={Cloud} caption={t("m.cloud")} value={`${sh.cloudCover}%`} />
          </div>
        </motion.div>
      )}
    </GlassCard>
  );
}

function Stat({ icon: Icon, caption, value }: { icon: typeof Wind; caption: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" />
      <div className="min-w-0">
        <div className="truncate font-semibold text-ink">{value}</div>
        <div className="truncate text-[10px] text-ink-dim">{caption}</div>
      </div>
    </div>
  );
}
