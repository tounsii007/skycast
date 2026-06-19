"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, Droplet, Droplets, Eye, Gauge as GaugeIcon, SunMedium, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { compass, dewPoint, fmtNum, fmtSpeed, fmtTemp, toDistance } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

export function CurrentHero() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();

  // Read the wall clock only on the client, after mount, so SSR and the first
  // client render emit identical markup (no hydration mismatch). `null` is the
  // neutral server / pre-hydration state; tick once a minute so the displayed
  // local date/time stays accurate without drifting.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (loading || !forecast) {
    return <Skeleton className="h-[260px] rounded-3xl glass-strong" />;
  }

  const c = forecast.current;
  const info = weatherInfo(c.weatherCode);
  const today = forecast.daily[0];
  const u = units === "imperial" ? "°F" : "°C";
  const spd = units === "imperial" ? "mph" : "km/h";
  const dist = units === "imperial" ? "mi" : "km";

  const stamp = now == null ? new Date() : new Date(now);
  const dateStr = new Intl.DateTimeFormat(tag, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: forecast.timezone,
  }).format(stamp);
  const timeStr = new Intl.DateTimeFormat(tag, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: forecast.timezone,
  }).format(stamp);

  const chips = [
    { icon: Wind, label: t("m.wind"), value: `${fmtSpeed(c.windSpeed, units, tag)} ${spd} ${compass(c.windDirection)}` },
    // Gusts only read as a gust when they EXCEED the mean wind. The MET Norway
    // fallback carries no gust data and floors gusts at the sustained wind
    // (gusts === wind), so show "—" rather than a number that just mirrors Wind.
    { icon: Wind, label: t("wind.gusts"), value: c.windGusts > c.windSpeed ? `${fmtSpeed(c.windGusts, units, tag)} ${spd}` : "—" },
    { icon: Droplets, label: t("m.humidity"), value: `${fmtNum(c.humidity, tag)}%` },
    { icon: Droplet, label: t("m.dewPt"), value: fmtTemp(dewPoint(c.temperature, c.humidity), units, true, tag) },
    { icon: GaugeIcon, label: t("m.pressure"), value: `${fmtNum(Math.round(c.pressure), tag)} hPa` },
    // A non-finite/non-positive visibility means the source didn't supply it (e.g.
    // the MET Norway fallback) — show a dash, not a misleading "0 km" (zero-vis fog).
    {
      icon: Eye,
      label: t("m.visibility"),
      value:
        Number.isFinite(c.visibility) && c.visibility > 0
          ? `${fmtNum(Math.round(toDistance(c.visibility / 1000, units)), tag)} ${dist}`
          : "—",
    },
    { icon: Cloud, label: t("m.cloud"), value: `${fmtNum(c.cloudCover, tag)}%` },
    { icon: SunMedium, label: t("m.uvIndex"), value: fmtNum(Math.round(c.uvIndex), tag) },
  ];

  return (
    <GlassCard strong edge="aurora" className="overflow-hidden" padded={false}>
      <div className="relative p-5 sm:p-7">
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
            <p className="mt-0.5 text-xs text-ink-dim" suppressHydrationWarning>
              {dateStr} · {timeStr} {t("lbl.local")}
            </p>
          </div>
          <AnimatedWeatherIcon
            code={c.weatherCode}
            isDay={c.isDay}
            temp={c.temperature}
            windSpeed={c.windSpeed}
            label={conditionLabel(info.kind, code)}
            className="accent-glow size-20 shrink-0 text-ink sm:size-24"
          />
        </motion.div>

        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <motion.div
            initial={{ scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="flex items-start"
          >
            <span className="tnum text-[5.5rem] font-light leading-[0.85] tracking-tighter text-ink sm:text-[6.5rem]">
              {fmtTemp(c.temperature, units, false, tag)}
            </span>
            <span className="mt-3 text-xl font-medium text-ink-soft">{u}</span>
          </motion.div>

          <div className="pb-2">
            <div className="text-xl font-medium text-ink">{conditionLabel(info.kind, code)}</div>
            <div className="text-sm text-ink-soft">
              {t("lbl.feelsLike")} <span className="tnum">{fmtTemp(c.apparentTemperature, units, true, tag)}</span>
            </div>
            {today && (
              <div className="mt-1 flex items-center gap-3 text-sm text-ink-soft">
                <span className="tnum flex items-center gap-1">
                  <ArrowUp className="size-3.5 text-hot" />
                  {fmtTemp(today.tempMax, units, true, tag)}
                </span>
                <span className="tnum flex items-center gap-1">
                  <ArrowDown className="size-3.5 text-cold" />
                  {fmtTemp(today.tempMin, units, true, tag)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Auto-fit columns: each tile is at least wide enough for a long metric
            label (e.g. German "Luftfeuchtigkeit"), so the panel is never narrower
            than its text — it just packs fewer columns on smaller screens. The
            label sits on its OWN row (full tile width, not competing with the
            icon) with compact tracking, and wraps (never clips) as a final
            safeguard at any width / in any language. */}
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2 sm:mt-6">
          {chips.map((chip) => (
            <div key={chip.label} className="inset-surface rounded-2xl px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase leading-tight tracking-[0.03em] text-ink-dim [overflow-wrap:anywhere]">
                {chip.label}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-brand/10">
                  <chip.icon className="size-4 text-brand" strokeWidth={1.75} />
                </span>
                <span className="tnum truncate text-sm font-medium text-ink">{chip.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}
