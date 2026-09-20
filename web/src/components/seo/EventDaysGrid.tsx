"use client";

// Reusable per-day weather grid for the event pages — the same day-by-day treatment the
// Oktoberfest page has, generalised. Each card shows one event day: the climatological
// "typical" reading (or the live forecast, badged, once within 16 days), with an expandable
// detail (gusts, sunshine, and — for live days — an hourly strip). Reuses the existing
// okt.* i18n keys (metrics / badges), so it adds no new strings in any language.
import { m as motion, useReducedMotion } from "framer-motion";
import { Droplets, Wind, Cloud, Sun, ChevronDown } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { tint } from "@/lib/colors";
import { SummaryChevron } from "@/components/ui/summary";
import { dtf } from "@/lib/intl-cache";
import { compass, fmtNum, fmtPercent, fmtSpeed, fmtTemp, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, weatherKind, kindAccent } from "@/lib/weather-codes";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import type { FestDay } from "@/lib/seo/oktoberfest";

const round = (n: number) => Math.round(n);
const D = (iso: string) => new Date(`${iso}T00:00:00Z`);

const container = { hidden: {}, show: { transition: { staggerChildren: 0.03 } } };

export function EventDaysGrid({ days, sessions }: { days: FestDay[]; sessions?: Record<string, string> }) {
  const { t, tag, code } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 8 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const dfWeekday = dtf(tag, { weekday: "short", timeZone: "UTC" });
  const dfDay = dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" });

  // Highlight the warmest / wettest day of the run (ignoring null readings).
  const warm = days.filter((d) => d.tempMax != null);
  const warmestDate = warm.length ? warm.reduce((a, b) => ((b.tempMax as number) > (a.tempMax as number) ? b : a)).date : null;
  const wet = days.filter((d) => d.rainProb != null);
  const wettestDate = wet.length ? wet.reduce((a, b) => ((b.rainProb as number) > (a.rainProb as number) ? b : a)).date : null;

  return (
    <motion.div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4" variants={container} initial="hidden" animate="show">
      {days.map((d) => {
        const isWarmest = d.date === warmestDate;
        const isWettest = d.date === wettestDate && (d.rainProb ?? 0) > 0;
        const ring = isWarmest ? "ring-1 ring-hot/50" : isWettest ? "ring-1 ring-brand/50" : "";
        const accent = d.weatherCode != null ? kindAccent(weatherKind(d.weatherCode)) : "#9fb2d6";
        return (
          <motion.article key={d.date} variants={item} className={`inset-surface rounded-2xl p-3 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/15 ${ring}`}>
            <details className="group/day">
              <summary className="group flex cursor-pointer list-none flex-col gap-2 marker:hidden [&::-webkit-details-marker]:hidden">
                {/* The source badge sits UNDER the date, not beside it: in the two-column grid of a
                    375 px phone the badge and the chevron left the date ~40 px, and "6. Sept." broke
                    over two lines under its weekday (check of 12.09.2026). */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide text-ink-dim">{dfWeekday.format(D(d.date))}</div>
                    <div className="whitespace-nowrap text-sm font-semibold text-ink">{dfDay.format(D(d.date))}</div>
                    <span className={`mt-1 inline-flex w-fit rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${d.source === "forecast" ? "bg-brand/20 text-brand" : "bg-veil-strong text-ink-dim"}`}>
                      {d.source === "forecast" ? t("okt.badgeForecast") : t("okt.badgeTypical")}
                    </span>
                    {sessions?.[d.date] && <div className="mt-1 inline-flex w-fit rounded-full bg-brand/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">{sessions[d.date]}</div>}
                  </div>
                  <SummaryChevron rotateClass="group-open/day:rotate-180" />
                </div>
                {(isWarmest || isWettest) && (
                  <span className={`inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${isWarmest ? "bg-hot/15 text-hot" : "bg-brand/15 text-brand"}`}>
                    {isWarmest ? t("okt.dayWarmest") : t("okt.dayWettest")}
                  </span>
                )}

                <div className="flex items-center gap-2.5">
                  {d.weatherCode != null && (
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${tint(accent, 12)}` }}>
                      <WeatherIcon code={d.weatherCode} className="size-6" style={{ color: accent }} />
                    </span>
                  )}
                  <div className="min-w-0">
                    {d.weatherCode != null && <div className="truncate text-xs text-ink-soft">{localizedCondition(d.weatherCode, code)}</div>}
                    <div className="tnum -mt-0.5 flex items-baseline gap-1">
                      <span className={hotCls("text-xl font-bold text-ink", d.tempMax ?? 0)} style={hotStyle(d.tempMax ?? 0)}>
                        {d.tempMax != null ? fmtTemp(d.tempMax, units, false, tag) : "—"}°
                      </span>
                      <span className="text-sm font-medium text-ink-dim">{d.tempMin != null ? fmtTemp(d.tempMin, units, false, tag) : "—"}°</span>
                    </div>
                  </div>
                </div>

                <dl className="mt-0.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                  <div className="flex items-center gap-1" title={t("okt.metricRain")}>
                    <Droplets className="size-3.5 text-brand" aria-hidden="true" />
                    <span className="tnum">{d.rainProb != null ? fmtPercent(round(d.rainProb), tag) : "—"}</span>
                  </div>
                  <div className="flex items-center gap-1" title={t("okt.metricWind")}>
                    <Wind className="size-3.5 text-brand" aria-hidden="true" />
                    <span className="tnum whitespace-nowrap">{d.windMax != null ? fmtSpeed(d.windMax, units, tag) : "—"}{d.windDir != null ? ` ${compass(d.windDir)}` : ""}</span>
                  </div>
                  <div className="flex items-center gap-1" title={t("okt.metricClouds")}>
                    <Cloud className="size-3.5 text-brand" aria-hidden="true" />
                    <span className="tnum">{d.cloudCover != null ? fmtPercent(round(d.cloudCover), tag) : "—"}</span>
                  </div>
                  <div className="flex items-center gap-1" title={t("okt.metricRainMm")}>
                    <span className="text-brand" aria-hidden="true">≈</span>
                    <span className="tnum">{d.rainMm != null ? `${fmtNum(d.rainMm, tag)} mm` : "—"}</span>
                  </div>
                </dl>

                <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-ink-dim transition group-open/day:text-brand">
                  <ChevronDown className="size-3 transition group-open/day:rotate-180" aria-hidden="true" />{t("okt.detailMore")}
                </span>
              </summary>

              <div className="mt-2 space-y-2 border-t border-white/[0.06] pt-2 text-[11px] text-ink-soft">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1" title={t("okt.metricGust")}>
                    <Wind className="size-3.5 text-brand" aria-hidden="true" />{t("okt.metricGust")}:{" "}
                    <span className="tnum">{d.windGustMax != null ? `${fmtSpeed(d.windGustMax, units, tag)} ${speedUnit(units, tag)}` : "—"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1" title={t("okt.metricSun")}>
                    <Sun className="size-3.5 text-hot" aria-hidden="true" />{t("okt.metricSun")}:{" "}
                    <span className="tnum">{d.sunshineHours != null ? `${fmtNum(d.sunshineHours, tag)} h` : "—"}</span>
                  </span>
                </div>
                {d.hours && d.hours.length > 0 && (
                  <div className="flex gap-1 overflow-x-auto pb-1">
                    {d.hours.map((h) => (
                      <div key={h.t} className="flex shrink-0 flex-col items-center gap-0.5 rounded-lg bg-white/5 px-1.5 py-1">
                        <span className="text-[10px] text-ink-dim">{h.t.slice(11, 16)}</span>
                        <WeatherIcon code={h.weatherCode} className="size-3.5 text-ink-soft" />
                        <span className="tnum text-[10px] font-medium text-ink">{fmtTemp(h.temp, units, false, tag)}°</span>
                        <span className="tnum text-[10px] text-brand">{fmtNum(h.precipProb, tag)}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </details>
          </motion.article>
        );
      })}
    </motion.div>
  );
}
