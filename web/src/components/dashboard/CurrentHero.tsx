"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, Droplet, Droplets, Eye, Gauge as GaugeIcon, SunMedium, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { compass, dewPoint, fmtSpeed, fmtTemp, toDistance } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard } from "@/components/ui/GlassCard";

export function CurrentHero() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();

  if (loading || !forecast) {
    return <GlassCard strong className="h-[260px] skeleton" sheen={false}><span /></GlassCard>;
  }

  const c = forecast.current;
  const info = weatherInfo(c.weatherCode);
  const today = forecast.daily[0];
  const u = units === "imperial" ? "°F" : "°C";
  const spd = units === "imperial" ? "mph" : "km/h";
  const dist = units === "imperial" ? "mi" : "km";

  const dateStr = new Intl.DateTimeFormat(tag, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: forecast.timezone,
  }).format(new Date());
  const timeStr = new Intl.DateTimeFormat(tag, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: forecast.timezone,
  }).format(new Date());

  const chips = [
    { icon: Wind, label: t("m.wind"), value: `${fmtSpeed(c.windSpeed, units)} ${spd} ${compass(c.windDirection)}` },
    { icon: Wind, label: t("wind.gusts"), value: `${fmtSpeed(c.windGusts, units)} ${spd}` },
    { icon: Droplets, label: t("m.humidity"), value: `${c.humidity}%` },
    { icon: Droplet, label: t("m.dewPt"), value: fmtTemp(dewPoint(c.temperature, c.humidity), units) },
    { icon: GaugeIcon, label: t("m.pressure"), value: `${c.pressure.toFixed(0)} hPa` },
    { icon: Eye, label: t("m.visibility"), value: `${toDistance(c.visibility / 1000, units).toFixed(0)} ${dist}` },
    { icon: Cloud, label: t("m.cloud"), value: `${c.cloudCover}%` },
    { icon: SunMedium, label: t("m.uvIndex"), value: `${Math.round(c.uvIndex)}` },
  ];

  return (
    <GlassCard strong className="overflow-hidden" padded={false}>
      <div className="relative p-6 sm:p-7">
        <motion.div
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-4"
        >
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {localizedCity(place.name, code)}
            </h1>
            <p className="mt-0.5 text-sm text-ink-soft">
              {[place.admin1, localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
            </p>
            <p className="mt-0.5 text-xs text-ink-dim">
              {dateStr} · {timeStr} {t("lbl.local")}
            </p>
          </div>
          <AnimatedWeatherIcon
            code={c.weatherCode}
            isDay={c.isDay}
            temp={c.temperature}
            windSpeed={c.windSpeed}
            glow
            label={conditionLabel(info.kind, code)}
            className="size-20 shrink-0 text-ink sm:size-24"
          />
        </motion.div>

        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <motion.div
            initial={{ scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="flex items-start"
          >
            <span className="text-[5.5rem] font-extralight leading-[0.85] tracking-tighter text-ink sm:text-[6.5rem]">
              {fmtTemp(c.temperature, units, false)}
            </span>
            <span className="mt-2 text-2xl font-light text-ink-soft">{u}</span>
          </motion.div>

          <div className="pb-2">
            <div className="text-xl font-medium text-ink">{conditionLabel(info.kind, code)}</div>
            <div className="text-sm text-ink-soft">
              {t("lbl.feelsLike")} {fmtTemp(c.apparentTemperature, units)}
            </div>
            {today && (
              <div className="mt-1 flex items-center gap-3 text-sm text-ink-soft">
                <span className="flex items-center gap-1">
                  <ArrowUp className="size-3.5 text-hot" />
                  {fmtTemp(today.tempMax, units)}
                </span>
                <span className="flex items-center gap-1">
                  <ArrowDown className="size-3.5 text-cold" />
                  {fmtTemp(today.tempMin, units)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {chips.map((chip) => (
            <div
              key={chip.label}
              className="flex items-center gap-2.5 rounded-2xl bg-white/[0.03] px-3 py-2.5"
            >
              <chip.icon className="size-4 shrink-0 text-brand" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-ink-dim">{chip.label}</div>
                <div className="truncate text-sm font-medium text-ink">{chip.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}
