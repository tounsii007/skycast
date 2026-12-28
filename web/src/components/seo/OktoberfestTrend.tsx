"use client";

// Animated day-by-day trend chart for the Oktoberfest page: one column per fest day, each a
// vertical temperature-range bar (min → max, coloured by warmth) with a rain-probability
// tick beneath it. Pure SVG + framer-motion; the bars grow on mount and stand still under
// prefers-reduced-motion. Theme-aware (axis/labels use the app ink vars; bars carry their
// own temperature colours that read in both light and dark).
import { m as motion, useReducedMotion } from "framer-motion";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { dtf } from "@/lib/intl-cache";
import { fmtTemp, toTemp } from "@/lib/units";
import type { FestDay } from "@/lib/seo/oktoberfest";

// Warm→cool colour ramp for a temperature (°C): deep blue when cold, amber when warm.
function tempColor(c: number): string {
  const t = Math.max(0, Math.min(1, (c - 2) / 26)); // 2 °C→cold … 28 °C→warm
  const hue = 210 - t * 190; // 210 (blue) → 20 (amber)
  return `hsl(${Math.round(hue)} 85% 58%)`;
}

export function OktoberfestTrend({ days, title, labelTemp, labelRain }: { days: FestDay[]; title: string; labelTemp: string; labelRain: string }) {
  const { tag } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;

  const withTemp = days.filter((d) => d.tempMax != null && d.tempMin != null);
  if (withTemp.length < 2) return null;

  const dfWeekday = dtf(tag, { weekday: "narrow", timeZone: "UTC" });
  const dfDayNum = dtf(tag, { day: "numeric", timeZone: "UTC" });
  const D = (iso: string) => new Date(`${iso}T00:00:00Z`);

  // Chart geometry (viewBox units; scales to the container width).
  const N = withTemp.length;
  const colW = 44;
  const padX = 14;
  const W = padX * 2 + N * colW;
  const topLabel = 20; // room for the max-temp label
  const bandTop = topLabel + 8;
  const bandH = 150;
  const rainRowTop = bandTop + bandH + 14;
  const rainH = 26;
  const axisY = rainRowTop + rainH + 4;
  const H = axisY + 18;

  // Temperature scale across the whole fest (display units).
  const maxes = withTemp.map((d) => toTemp(d.tempMax as number, units));
  const mins = withTemp.map((d) => toTemp(d.tempMin as number, units));
  const hi = Math.max(...maxes);
  const lo = Math.min(...mins);
  const span = Math.max(1, hi - lo);
  const yFor = (t: number) => bandTop + bandH * (1 - (t - lo) / span);

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="oktoberfest-trend-title">
      <h2 id="oktoberfest-trend-title" className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-3 -mx-1 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[560px]" role="img" aria-label={title}>
          {/* Faint temperature gridlines (quarter splits) */}
          {[0, 0.5, 1].map((f) => {
            const y = bandTop + bandH * f;
            return <line key={f} x1={padX} y1={y} x2={W - padX} y2={y} stroke="currentColor" strokeOpacity={0.08} className="text-ink" />;
          })}

          {withTemp.map((d, i) => {
            const cx = padX + i * colW + colW / 2;
            const tMax = toTemp(d.tempMax as number, units);
            const tMin = toTemp(d.tempMin as number, units);
            const yMax = yFor(tMax);
            const yMin = yFor(tMin);
            const barH = Math.max(4, yMin - yMax);
            const prob = d.rainProb ?? 0;
            const isForecast = d.source === "forecast";
            return (
              <g key={d.date}>
                {/* Temperature range bar (grows from its base on mount) */}
                <motion.rect
                  x={cx - 7}
                  width={14}
                  rx={7}
                  y={yMax}
                  height={barH}
                  fill={tempColor(d.tempMax as number)}
                  stroke={isForecast ? "currentColor" : "none"}
                  strokeOpacity={isForecast ? 0.5 : 0}
                  strokeWidth={isForecast ? 1.5 : 0}
                  className="text-ink"
                  style={{ transformOrigin: `${cx}px ${yMin}px` }}
                  initial={reduce ? false : { scaleY: 0, opacity: 0 }}
                  whileInView={reduce ? undefined : { scaleY: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.03, ease: [0.2, 0.8, 0.2, 1] }}
                />
                {/* Max-temp label */}
                <text x={cx} y={yMax - 6} textAnchor="middle" className="fill-ink" fontSize={11} fontWeight={600}>
                  {fmtTemp(d.tempMax as number, units, false, tag)}°
                </text>
                {/* Min-temp label */}
                <text x={cx} y={yMin + 13} textAnchor="middle" className="fill-ink-dim" fontSize={10}>
                  {fmtTemp(d.tempMin as number, units, false, tag)}°
                </text>

                {/* Rain-probability tick */}
                <rect x={cx - 7} y={rainRowTop} width={14} height={rainH} rx={4} fill="currentColor" fillOpacity={0.06} className="text-ink" />
                <motion.rect
                  x={cx - 7}
                  width={14}
                  rx={4}
                  y={rainRowTop + rainH * (1 - prob / 100)}
                  height={Math.max(2, (rainH * prob) / 100)}
                  fill="hsl(210 90% 56%)"
                  style={{ transformOrigin: `${cx}px ${rainRowTop + rainH}px` }}
                  initial={reduce ? false : { scaleY: 0 }}
                  whileInView={reduce ? undefined : { scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.2 + i * 0.03 }}
                />
                <text x={cx} y={rainRowTop + rainH + 12} textAnchor="middle" className="fill-ink-dim" fontSize={9}>
                  {prob}%
                </text>

                {/* X-axis day label */}
                <text x={cx} y={axisY + 8} textAnchor="middle" className="fill-ink-dim" fontSize={9}>
                  {dfWeekday.format(D(d.date))} {dfDayNum.format(D(d.date))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-dim">
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: tempColor(24) }} />{labelTemp}</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "hsl(210 90% 56%)" }} />{labelRain}</span>
      </p>
    </section>
  );
}
