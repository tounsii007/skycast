"use client";

import { m as motion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, CloudRain, Droplet, Droplets, SunMedium, Thermometer, Wind } from "lucide-react";
import { useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { numRange } from "@/lib/i18n-punctuation";
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp, fmtZoned, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, effectivePop } from "@/lib/weather-codes";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

export function HourlyStrip() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();
  const [sel, setSel] = useState(0);

  if (loading || !forecast) {
    return <Skeleton className="h-[150px] rounded-3xl glass" />;
  }

  const spd = speedUnit(units, code);
  // Today's daily extremes (same source the hero shows), so the strip header
  // frames each hour against the day's low / high.
  const today = forecast.daily[0];
  const now = new Date(forecast.current.time).getTime();
  const hours = forecast.hourly
    .map((h, i) => ({ ...h, i }))
    .filter((h) => new Date(h.time).getTime() >= now - 3600_000)
    .slice(0, 24);

  const sh = hours[Math.min(sel, hours.length - 1)] ?? hours[0];
  const selTime = sh ? fmtZoned(sh.time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone) : "";

  return (
    <GlassCard edge="ring">
      <div className="flex items-center justify-between gap-2">
        <CardLabel>{t("sec.hourly")}</CardLabel>
        {today && (
          <div
            className="flex items-center gap-3 text-xs text-ink-soft"
            role="img"
            aria-label={`${t("chart.low")} ${fmtTemp(today.tempMin, units, true, tag)}, ${t("chart.high")} ${fmtTemp(today.tempMax, units, true, tag)}`}
          >
            <span className="tnum flex items-center gap-1" aria-hidden="true">
              <ArrowDown className="size-3.5 text-cold" />
              {fmtTemp(today.tempMin, units, true, tag)}
            </span>
            <span className={hotCls("tnum flex items-center gap-1", today.tempMax)} style={hotStyle(today.tempMax)} aria-hidden="true">
              <ArrowUp className="size-3.5 text-hot" />
              {fmtTemp(today.tempMax, units, true, tag)}
            </span>
          </div>
        )}
      </div>
      {/* Labelled group: the hour chips are honest aria-pressed toggle buttons
          (each re-renders the ONE shared detail panel below, no per-hour
          tabpanel), so role="group" + a localized name — mirroring DaySelector /
          OutlookStrip — names the set without promising a tablist. */}
      <div
        role="group"
        aria-label={t("sec.hourly")}
        // py-1 (not just pb-1): overflow-x-auto makes overflow-y clip too, so the
        // active tile's `ring` needs vertical breathing room on BOTH edges or its
        // top hairline gets shaved off against the container.
        className="-mx-2 mt-3 flex gap-1 overflow-x-auto px-2 py-1 no-scrollbar"
      >
        {hours.map((h, idx) => {
          const label = idx === 0 ? t("lbl.now") : fmtZoned(h.time, tag, { hour: "numeric" }, forecast.timezone);
          const active = idx === sel;
          return (
            <motion.button
              key={h.time}
              type="button"
              onClick={() => setSel(idx)}
              aria-pressed={active}
              aria-label={`${label}, ${fmtTemp(h.temperature, units, true, tag)}, ${localizedCondition(h.weatherCode, code)}`}
              whileTap={{ scale: 0.94 }}
              className={`flex min-w-[62px] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 outline-none transition focus-visible:ring-2 focus-visible:ring-brand/70 ${
                active ? "bg-brand/15 ring-1 ring-brand/40" : "ring-1 ring-transparent hover:bg-veil hover:ring-white/10"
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
              <span className={hotCls("tnum text-sm font-semibold text-ink", h.temperature)} style={hotStyle(h.temperature)}>{fmtTemp(h.temperature, units, true, tag)}</span>
              {(() => {
                const pp = effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation);
                return (
                  <span className={`tnum flex items-center gap-0.5 text-xs ${pp >= 30 ? "text-brand" : "text-ink-dim"}`}>
                    <Droplet className="size-2.5" />
                    {fmtNum(Math.round(pp), tag)}%
                  </span>
                );
              })()}
              <span className="tnum flex items-center gap-0.5 text-[10px] text-ink-dim">
                <Wind className="size-2.5" />
                {fmtSpeed(h.windSpeed, units, tag)}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Selecting an hour swaps this panel's contents silently for SR users.
          A STABLE polite live region (it persists across selections — only the
          inner motion.div remounts, keyed on the hour) announces the newly
          selected hour's detail without interrupting. polite, not assertive:
          this is a user-driven browse, not an alert. */}
      <div aria-live="polite">
        {sh && (
          <motion.div
            key={sh.time}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="inset-surface mt-3 rounded-2xl p-3"
          >
            <div className="mb-2.5 flex items-center gap-2">
              <AnimatedWeatherIcon code={sh.weatherCode} isDay={sh.isDay} temp={sh.temperature} windSpeed={sh.windSpeed} label={localizedCondition(sh.weatherCode, code)} className="size-6" />
              <span className="tnum text-sm font-semibold text-ink">{selTime}</span>
              <span className="truncate text-xs text-ink-soft">· {localizedCondition(sh.weatherCode, code)}</span>
            </div>
            <div className="grid grid-cols-3 gap-3 gap-y-3 text-xs sm:grid-cols-6">
              <Stat icon={Thermometer} caption={t("lbl.feelsLike")} value={fmtTemp(sh.apparentTemperature, units, true, tag)} />
              <Stat icon={Wind} caption={t("m.wind")} value={sh.windGusts > sh.windSpeed ? `${numRange(fmtSpeed(sh.windSpeed, units, tag), fmtSpeed(sh.windGusts, units, tag), tag)} ${spd}` : `${fmtSpeed(sh.windSpeed, units, tag)} ${spd}`} />
              <Stat icon={CloudRain} caption={`${sh.precipitation.toFixed(1)} mm`} value={fmtPercent(sh.precipitationProbability, tag)} />
              <Stat icon={Droplets} caption={t("m.humidity")} value={fmtPercent(sh.humidity, tag)} />
              <Stat icon={SunMedium} caption={t("m.uvIndex")} value={fmtNum(Math.round(sh.uvIndex), tag)} />
              <Stat icon={Cloud} caption={t("m.cloud")} value={fmtPercent(sh.cloudCover, tag)} />
            </div>
          </motion.div>
        )}
      </div>
    </GlassCard>
  );
}

function Stat({ icon: Icon, caption, value }: { icon: typeof Wind; caption: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" />
      <div className="min-w-0">
        <div className="tnum font-semibold leading-tight text-ink">{value}</div>
        {/* hyphens first, `anywhere` only as the last resort that lets the 3-column grid shrink:
            alone it broke "Luftfeuchtigke|it" mid-syllable with no hyphen (15.09.2026). */}
        <div className="tnum text-[10px] leading-tight text-ink-dim hyphens-auto [overflow-wrap:anywhere]">{caption}</div>
      </div>
    </div>
  );
}
