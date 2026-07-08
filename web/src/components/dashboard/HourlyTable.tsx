"use client";

import { Fragment, useState } from "react";
import { ChevronDown, Cloud, Droplets, Eye, Gauge, Wind as WindIcon } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtSpeed, fmtTemp, fmtZoned } from "@/lib/units";
import { hourlyTableStrings } from "@/lib/hourly-table-i18n";
import { hourlyCsvHeader, hourlyCsvRows } from "@/lib/hourly-export";
import { HourlyExportMenu } from "@/components/ui/HourlyExportMenu";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { effectivePop } from "@/lib/weather-codes";
import { Tip } from "@/components/ui/chart-tooltip";
import { Skeleton } from "@/components/ui/Skeleton";

// Detailed hour-by-hour table: every field the hourly feed exposes, next 48 hours, with a
// column-priority responsive layout (only the essentials on a phone), header tooltips, and a
// CSV export. Styled entirely with Weathervio's own tokens (glass card, ink text, brand accent,
// Tip tooltip) — this ADDS the feature without changing the app's visual language.

// Progressive disclosure: core columns always show; the rest reveal as the viewport widens.
const COL = {
  feels: "hidden sm:table-cell",
  wind: "hidden sm:table-cell",
  humidity: "hidden md:table-cell",
  uv: "hidden md:table-cell",
  gusts: "hidden lg:table-cell",
  pressure: "hidden lg:table-cell",
  cloud: "hidden lg:table-cell",
  vis: "hidden lg:table-cell",
} as const;

const dayKey = (iso: string) => iso.slice(0, 10);

// Show the first day at a glance; the rest of the 48h reveals behind "Show more".
const INITIAL = 24;

export function HourlyTable() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const [expanded, setExpanded] = useState(false);

  if (loading || !forecast) return <Skeleton className="h-[240px] rounded-3xl glass" />;

  const ht = hourlyTableStrings(code);
  const now = new Date(forecast.current.time).getTime();
  const hours = forecast.hourly
    .filter((h) => new Date(h.time).getTime() >= now - 3600_000)
    .slice(0, 48);
  if (hours.length === 0) return null;

  // Start collapsed at the first 24h; "Show more" reveals the full 48h. `shown` is a
  // prefix of `hours`, so the day-separator logic (which peeks at shown[i-1]) still holds.
  const canExpand = hours.length > INITIAL;
  const shown = expanded ? hours : hours.slice(0, INITIAL);

  // Column labels: the two new ones from the local module, everything else from the central dict.
  const L = {
    feels: t("lbl.feelsLike"), rainChance: ht.rainChance, precip: t("chart.precip"),
    wind: t("m.wind"), gusts: t("wind.gusts"), pressure: t("m.pressure"),
    humidity: t("m.humidity"), cloud: t("m.cloud"), visibility: t("m.visibility"), uv: t("m.uvIndex"),
  };
  const csvHeader = hourlyCsvHeader({ time: ht.time, temp: ht.temp, ...L });
  const csvRows = hourlyCsvRows(hours);

  const timeCell = (iso: string, isNow: boolean) =>
    isNow ? t("lbl.now") : fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone);
  const dayLabel = (iso: string) =>
    fmtZoned(iso, tag, { weekday: "long", day: "numeric", month: "long" }, forecast.timezone);

  const th = (label: string, content: React.ReactNode, extra = "") => (
    <th className={`py-2 pr-3 font-medium ${extra}`}>
      <Tip label={label}><span className="cursor-help">{content}</span></Tip>
    </th>
  );

  return (
    <GlassCard edge="ring">
      <div className="mb-3 flex items-center justify-between gap-2">
        <CardLabel>{t("sec.hourly")}</CardLabel>
        {/* Export the FULL 48h (not just the expanded rows) as CSV / JSON / XML / PDF. */}
        <HourlyExportMenu hours={hours} csvHeader={csvHeader} csvRows={csvRows} place={place.name} title={t("sec.hourly")} />
      </div>
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr className="border-b border-strong text-[11px] uppercase tracking-wide text-ink-dim">
              {th(ht.time, ht.time)}
              {th(ht.temp, "°")}
              {th(L.feels, L.feels, COL.feels)}
              {th(L.rainChance, <span className="inline-flex items-center gap-1"><Droplets className="size-3.5" />%</span>)}
              {th(L.precip, "mm")}
              {th(L.wind, <WindIcon className="size-3.5" />, COL.wind)}
              {th(L.gusts, L.gusts, COL.gusts)}
              {th(L.pressure, <Gauge className="size-3.5" />, COL.pressure)}
              {th(L.humidity, <Droplets className="size-3.5" />, COL.humidity)}
              {th(L.cloud, <Cloud className="size-3.5" />, COL.cloud)}
              {th(L.visibility, <Eye className="size-3.5" />, COL.vis)}
              {th(L.uv, "UV", COL.uv)}
            </tr>
          </thead>
          <tbody>
            {shown.map((h, i) => {
              const isNow = i === 0;
              const newDay = i > 0 && dayKey(h.time) !== dayKey(shown[i - 1].time);
              return (
                <Fragment key={h.time}>
                  {(isNow || newDay) && (
                    <tr>
                      <td colSpan={12} className="pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-brand">
                        {dayLabel(h.time)}
                      </td>
                    </tr>
                  )}
                  <tr className={`border-b border-white/5 ${isNow ? "bg-brand/5" : ""}`}>
                    <td className="py-1.5 pr-3 font-medium text-ink">{timeCell(h.time, isNow)}</td>
                    <td className="py-1.5 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="size-4" />
                        <span className="font-semibold text-ink">{fmtTemp(h.temperature, units, true, tag)}</span>
                      </span>
                    </td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.feels}`}>{fmtTemp(h.apparentTemperature, units, true, tag)}</td>
                    <td className="py-1.5 pr-3 text-brand">{fmtNum(Math.round(effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation)), tag)}%</td>
                    <td className="py-1.5 pr-3 text-ink-soft">{h.precipitation >= 0.1 ? h.precipitation.toFixed(1) : "–"}</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.wind}`}>{fmtSpeed(h.windSpeed, units, tag)}</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.gusts}`}>{fmtSpeed(h.windGusts, units, tag)}</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.pressure}`}>{h.pressure ? fmtNum(Math.round(h.pressure), tag) : "–"}</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.humidity}`}>{fmtNum(Math.round(h.humidity), tag)}%</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.cloud}`}>{fmtNum(Math.round(h.cloudCover), tag)}%</td>
                    <td className={`py-1.5 pr-3 text-ink-soft ${COL.vis}`}>{h.visibility == null ? "–" : `${Math.round(h.visibility / 1000)} km`}</td>
                    <td className="py-1.5 text-ink-soft">{Math.round(h.uvIndex)}</td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {canExpand && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl glass py-2.5 text-sm font-medium text-ink-soft transition hover:bg-veil hover:text-ink active:scale-[0.99]"
        >
          {expanded ? ht.showLess : ht.showMore}
          <ChevronDown className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
    </GlassCard>
  );
}
