"use client";

import { motion } from "framer-motion";
import { Droplet } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtTemp, tempColor } from "@/lib/units";
import { localizedCondition } from "@/lib/weather-codes";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

export function TenDay() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();

  if (loading || !forecast) {
    return <GlassCard className="h-[420px] skeleton" sheen={false}><span /></GlassCard>;
  }

  const days = forecast.daily;
  const weekMin = Math.min(...days.map((d) => d.tempMin));
  const weekMax = Math.max(...days.map((d) => d.tempMax));
  const span = weekMax - weekMin || 1;
  const nowTemp = forecast.current.temperature;

  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <CardLabel>{t("sec.tenDay")}</CardLabel>
        <span className="text-xs text-ink-dim">
          {fmtTemp(weekMin, units)} · {fmtTemp(weekMax, units)}
        </span>
      </div>
      <div className="mt-2 flex flex-col">
        {days.map((d, i) => {
          const date = new Date(d.date);
          const isToday = i === 0;
          const name = isToday ? t("lbl.today") : new Intl.DateTimeFormat(tag, { weekday: "short" }).format(date);
          const left = ((d.tempMin - weekMin) / span) * 100;
          const width = ((d.tempMax - d.tempMin) / span) * 100;
          const nowFrac = isToday && d.tempMax > d.tempMin
            ? Math.max(0, Math.min(1, (nowTemp - d.tempMin) / (d.tempMax - d.tempMin)))
            : null;
          return (
            <motion.div
              key={d.date}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.035, 0.5), duration: 0.35 }}
              className="grid grid-cols-[58px_28px_42px_1fr] items-center gap-3 border-t border-white/[0.04] py-2.5 first:border-t-0"
              title={localizedCondition(d.weatherCode, code)}
            >
              <div>
                <div className={`text-sm font-medium ${isToday ? "text-brand" : "text-ink"}`}>{name}</div>
                <div className="text-xs text-ink-dim">
                  {new Intl.DateTimeFormat(tag, { month: "short", day: "numeric" }).format(date)}
                </div>
              </div>
              <WeatherIcon code={d.weatherCode} className="size-5 text-ink-soft" />
              <span className="flex items-center gap-0.5 text-xs text-brand">
                {d.precipitationProbability > 0 && (
                  <>
                    <Droplet className="size-2.5" />
                    {d.precipitationProbability}%
                  </>
                )}
              </span>
              <div className="flex items-center gap-2.5">
                <span className="w-7 text-end text-xs text-ink-dim">{fmtTemp(d.tempMin, units)}</span>
                <div className="relative h-2 flex-1 rounded-full bg-white/[0.06]">
                  <motion.div
                    className="absolute h-full rounded-full"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: Math.min(i * 0.035, 0.5) + 0.1, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                    style={{
                      left: `${left}%`,
                      width: `${Math.max(width, 6)}%`,
                      transformOrigin: "left",
                      background: `linear-gradient(90deg, ${tempColor(d.tempMin)}, ${tempColor(d.tempMax)})`,
                      boxShadow: isToday ? `0 0 10px ${tempColor(d.tempMax)}66` : undefined,
                    }}
                  />
                  {nowFrac !== null && (
                    <motion.div
                      className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 bg-white"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.7, type: "spring", stiffness: 400, damping: 18 }}
                      style={{ left: `calc(${left + width * nowFrac}% - 5px)`, borderColor: tempColor(nowTemp) }}
                    />
                  )}
                </div>
                <span className="w-7 text-xs font-medium text-ink">{fmtTemp(d.tempMax, units)}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
