"use client";

// Modernised visualisation for /weather-history/<city>/<date>: a weather-condition chip,
// an animated min→max temperature range bar for the focus day, and a 7-day heat-ribbon
// (the days around the date, focus day highlighted). Replaces the old 4 static stat tiles
// + bare HTML table. Server view passes serializable numbers + PRE-LOCALIZED labels only
// (no i18n here); colours come from the shared tempColor ramp imported client-side.
import { m as motion, useReducedMotion } from "framer-motion";
import { tempColor, tempInk } from "@/lib/units";
import { WeatherIcon } from "@/components/ui/WeatherIcon";

export type StripDay = { label: string; high: number; low: number; highLabel: string; focus: boolean };

type Props = {
  /** WMO-Code des Tages — das Symbol ist dasselbe Lucide-Wettersymbol wie auf der Wetterseite
   *  (vorher ein Emoji je Wetterart, das je Betriebssystem anders aussah). */
  condCode?: number;
  condLabel?: string;
  high: number;
  low: number;
  highLabel: string;
  lowLabel: string;
  rainLabel: string;
  windLabel?: string;
  labels: { high: string; low: string; rain: string; wind: string; around: string };
  strip: StripDay[];
};

export function HistoryDayViz({ condCode, condLabel, high, low, highLabel, lowLabel, rainLabel, windLabel, labels, strip }: Props) {
  const reduce = useReducedMotion();
  // Temperature domain for the range bar — derived from the surrounding week so the day's
  // span reads in context (with a little padding), never a degenerate zero-width track.
  const lows = strip.length ? strip.map((d) => d.low) : [low];
  const highs = strip.length ? strip.map((d) => d.high) : [high];
  const dMin = Math.min(low, ...lows) - 3;
  const dMax = Math.max(high, ...highs) + 3;
  const span = Math.max(1, dMax - dMin);
  const pct = (v: number) => `${((v - dMin) / span) * 100}%`;

  return (
    <div className="space-y-3">
      {/* Hero: condition chip + focus-day min→max range bar + rain/wind chips. */}
      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-center gap-3">
          {condLabel && (
            <span className="inline-flex items-center gap-2 rounded-full bg-veil px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-veil-strong">
              {condCode != null && <WeatherIcon code={condCode} className="size-4 text-ink-soft" aria-hidden="true" />}
              {condLabel}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
            <span className="inline-block size-2 rounded-full" style={{ background: "var(--color-mod)" }} /> {labels.rain}: <span className="font-medium text-ink">{rainLabel}</span>
          </span>
          {windLabel && (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
              <span className="inline-block size-2 rounded-full" style={{ background: "var(--color-warn)" }} /> {labels.wind}: <span className="font-medium text-ink">{windLabel}</span>
            </span>
          )}
        </div>

        {/* min → max temperature range bar */}
        <div className="mt-5">
          <div className="relative h-3 w-full rounded-full bg-veil-strong">
            <motion.div
              className="absolute inset-y-0 rounded-full"
              style={{ left: pct(low), background: `linear-gradient(90deg, ${tempColor(low)}, ${tempColor(high)})` }}
              {...(reduce
                ? { style: { left: pct(low), width: `calc(${pct(high)} - ${pct(low)})`, background: `linear-gradient(90deg, ${tempColor(low)}, ${tempColor(high)})` } }
                : { initial: { width: 0 }, animate: { width: `calc(${pct(high)} - ${pct(low)})` }, transition: { duration: 0.7, ease: "easeOut" } })}
            />
            <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--color-bg-soft)]" style={{ left: pct(low), background: tempColor(low) }} />
            <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--color-bg-soft)]" style={{ left: pct(high), background: tempColor(high) }} />
          </div>
          <div className="mt-2 flex justify-between text-xs">
            <span><span className="text-ink-dim">{labels.low} </span><span className="tnum font-semibold" style={{ color: tempInk(low) }}>{lowLabel}</span></span>
            <span><span className="text-ink-dim">{labels.high} </span><span className="tnum font-semibold" style={{ color: tempInk(high) }}>{highLabel}</span></span>
          </div>
        </div>
      </section>

      {/* 7-day heat-ribbon — the days around the date, focus day highlighted. */}
      {strip.length > 1 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="history-day-viz-around">
          <h2 id="history-day-viz-around" className="mb-3 text-sm font-semibold text-ink">{labels.around}</h2>
          <div className="flex items-end gap-1.5 sm:gap-2">
            {strip.map((d, i) => {
              const h = 28 + ((d.high - dMin) / span) * 44; // 28–72px bar height by warmth
              return (
                <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <span className="tnum text-[11px] font-medium text-ink-soft">{d.highLabel}</span>
                  <motion.span
                    className="w-full rounded-lg"
                    style={{ background: tempColor(d.high), boxShadow: d.focus ? `0 0 0 2px var(--color-bg-soft), 0 0 0 4px ${tempColor(d.high)}` : undefined }}
                    {...(reduce
                      ? { style: { height: h, background: tempColor(d.high), boxShadow: d.focus ? `0 0 0 2px var(--color-bg-soft), 0 0 0 4px ${tempColor(d.high)}` : undefined } }
                      : { initial: { height: 0 }, whileInView: { height: h }, viewport: { once: true }, transition: { duration: 0.5, delay: i * 0.05, ease: "easeOut" } })}
                  />
                  <span className={`text-[10px] ${d.focus ? "font-semibold text-ink" : "text-ink-dim"}`}>{d.label}</span>
                </div>
              );
            })}
          </div>
          {/* Screen-reader + crawler table for the ribbon (values, not just the visual bars). */}
          <table className="sr-only">
            <caption>{labels.around}</caption>
            <thead>
              <tr><th scope="col">&nbsp;</th><th scope="col">{labels.high}</th><th scope="col">{labels.low}</th></tr>
            </thead>
            <tbody>
              {strip.map((d, i) => (
                <tr key={i}><th scope="row">{d.label}</th><td>{d.highLabel}</td><td>{d.low}°</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
