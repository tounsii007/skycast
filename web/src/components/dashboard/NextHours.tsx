"use client";

import { CloudRain, Thermometer } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtTemp, fmtZoned, tempColor } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, effectivePop } from "@/lib/weather-codes";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { BarSeries } from "@/components/ui/BarSeries";
import { Skeleton } from "@/components/ui/Skeleton";

// Warm amber for the temperature card's breathing edge (matches the heatmap's hot end).
const ACCENT_WARM = "#ff9f43";

/** Localized HH:MM for a forecast hour in the PLACE's local clock, correct for
 *  both providers and the viewer's browser zone (see fmtZoned): naive-local
 *  Open-Meteo strings render verbatim, met.no UTC-Z instants format in `timezone`. */
function hourLabel(iso: string, timezone: string, tag: string): string {
  return fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, timezone);
}

/** The forecast hours from "now" forward, capped at `count`. */
function forwardHours(forecast: NonNullable<ReturnType<typeof useForecastData>["forecast"]>, count: number) {
  const now = new Date(forecast.current.time).getTime();
  return forecast.hourly.filter((h) => new Date(h.time).getTime() >= now - 3600_000).slice(0, count);
}

/**
 * 48-hour temperature ribbon — a glanceable heatmap (one colour-ramped cell per
 * hour, night cells dimmed) that complements the detailed 24h HourlyStrip and
 * the 15-day chart with a compact "where's the heat" view. Fills the otherwise
 * empty space beside the tall 15-day list on wide screens.
 */
export function NextHoursTempCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();
  if (loading || !forecast) return <Skeleton className="h-[132px] rounded-3xl glass" />;
  const hours = forwardHours(forecast, 48);
  if (!hours.length) return null;
  const temps = hours.map((h) => h.temperature);
  const isDay = hours.map((h) => h.isDay);
  const labels = hours.map((h) => hourLabel(h.time, forecast.timezone, tag));
  const tMin = Math.min(...temps);
  const tMax = Math.max(...temps);
  return (
    <GlassCard edge="breathe" edgeColor={ACCENT_WARM} className="group flex flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("chart.temp")} · 48 h</CardLabel>
        <span className="grid size-7 place-items-center rounded-xl bg-warn/10 text-warn transition-transform duration-300 group-hover:scale-110"><Thermometer className="size-4" /></span>
      </div>
      <HeatStrip
        values={temps}
        colorFor={tempColor}
        times={labels}
        isDay={isDay}
        height={32}
        className="mt-3"
        // Enriched scrub tooltip: time + temperature + the hour's weather condition
        // (localized, reusing localizedCondition — no new i18n), in the temp ramp colour.
        tip={(i) => ({
          label: labels[i],
          value: fmtTemp(temps[i], units, true, tag),
          sub: localizedCondition(hours[i].weatherCode, code),
          accent: tempColor(temps[i]),
        })}
        tickEvery={8}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={`${t("chart.temp")} · 48 h`}
      />
      <div className="mt-2 flex items-center gap-4 text-xs text-ink-dim">
        <span className="tnum whitespace-nowrap">{t("chart.low")} <span className="font-semibold text-ink-soft">{fmtTemp(tMin, units, true, tag)}</span></span>
        <span className="tnum whitespace-nowrap">{t("chart.high")} <span className={hotCls("font-semibold text-ink-soft", tMax)} style={hotStyle(tMax)}>{fmtTemp(tMax, units, true, tag)}</span></span>
      </div>
    </GlassCard>
  );
}

/**
 * 24-hour precipitation window — hourly rain-probability bars (intensity-ramped
 * blue) with the peak called out, so "when will it rain" reads at a glance.
 * The dashboard had no hourly precip timeline (only the 15-day stats tab).
 */
export function NextHoursPrecipCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag, code } = useLocale();
  if (loading || !forecast) return <Skeleton className="h-[132px] rounded-3xl glass" />;
  const hours = forwardHours(forecast, 24);
  if (!hours.length) return null;
  // Show a code-derived probability when the upstream reports 0 for a rainy/snowy hour
  // (Open-Meteo drops POP past ~7 days; MET Norway ships none) — never "0%" while it rains.
  const pop = hours.map((h) => effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation));
  const labels = hours.map((h) => hourLabel(h.time, forecast.timezone, tag));
  const peak = pop.length ? Math.max(...pop) : 0;
  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      <div className="flex items-center justify-between">
        <CardLabel>{t("chart.precip")}</CardLabel>
        <span className="grid size-7 place-items-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110"><CloudRain className="size-4" /></span>
      </div>
      <div className="mt-2 flex items-end gap-2">
        <span className="tnum text-3xl font-semibold text-ink">{fmtNum(Math.round(peak), tag)}</span>
        <span className="mb-1 text-sm text-ink-soft">% {t("pro.storm.rainChance")}</span>
      </div>
      <BarSeries
        values={pop}
        max={100}
        color={(v) => `rgba(76, 201, 255, ${(0.3 + (0.55 * Math.min(v, 100)) / 100).toFixed(2)})`}
        times={labels}
        height={40}
        className="mt-2"
        formatValue={(v) => `${fmtNum(Math.round(v), tag)}%`}
        // Enriched tooltip: time + rain-chance% + the hour's condition (localized, no new i18n).
        tip={(i) => ({
          label: labels[i],
          value: `${fmtNum(Math.round(pop[i]), tag)}%`,
          sub: localizedCondition(hours[i].weatherCode, code),
          accent: "#4cc9ff",
        })}
        tickEvery={6}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={t("chart.precip")}
      />
    </GlassCard>
  );
}
