"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

interface Props {
  /** One value per cell (e.g. hourly temperature). */
  values: number[];
  /** Maps a value to a cell colour (e.g. the temperature ramp). */
  colorFor: (v: number) => string;
  /** Wall-clock label per cell — shown in the scrub tooltip. */
  times?: string[];
  /** Day/night flag per cell; night cells are dimmed for a circadian rhythm. */
  isDay?: boolean[];
  /** Formats the hovered value for the tooltip (defaults to the raw number). */
  formatValue?: (v: number) => string;
  /** Sparse axis ticks under the strip: label(i) for cells where i % every === 0. */
  tickEvery?: number;
  tickLabel?: (i: number) => string;
  height?: number;
  className?: string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * A horizontal heatmap strip — one coloured cell per value, the compact
 * "conditions over time" view (e.g. a 48-hour temperature ribbon). Night cells
 * dim so the day/night rhythm reads at a glance; a crosshair scrub shows the
 * value + time. A modern alternative to a line chart when the SHAPE matters less
 * than the level at each step. Reduced-motion drops the scrub fade only.
 */
export function HeatStrip({
  values,
  colorFor,
  times,
  isDay,
  formatValue,
  tickEvery,
  tickLabel,
  height = 30,
  className,
}: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  if (!values.length) return null;
  const n = values.length;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    setHover(Math.floor(frac * n));
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className="flex cursor-crosshair gap-px overflow-hidden rounded-lg"
        style={{ height }}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {values.map((v, i) => {
          const night = isDay ? !isDay[i] : false;
          return (
            <div
              key={i}
              className="h-full flex-1 transition-[opacity,filter]"
              style={{
                background: colorFor(v),
                opacity: night ? 0.5 : 1,
                filter: night ? "saturate(0.7)" : undefined,
                outline: hover === i ? "1.5px solid rgba(255,255,255,0.85)" : undefined,
                outlineOffset: "-1.5px",
              }}
            />
          );
        })}
      </div>

      {tickEvery && tickLabel && (
        <div className="mt-1 flex text-[9px] text-ink-dim">
          {values.map((_, i) =>
            i % tickEvery === 0 ? (
              <span key={i} className="tnum" style={{ flex: tickEvery, minWidth: 0 }}>
                {tickLabel(i)}
              </span>
            ) : null,
          )}
        </div>
      )}

      <AnimatePresence>
        {hover !== null && (
          <motion.div
            key="hs-tip"
            className="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-[125%] items-baseline gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#0b1220]/90 px-2 py-1 shadow-lg backdrop-blur"
            style={{ left: `${clamp(((hover + 0.5) / n) * 100, 14, 86)}%`, top: 0 }}
            initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: EASE }}
          >
            <span className="text-[11px] font-semibold tabular-nums text-ink">
              {formatValue ? formatValue(values[hover]) : values[hover]}
            </span>
            {times?.[hover] && (
              <span className="text-[10px] font-medium tabular-nums text-ink-dim">{times[hover]}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
