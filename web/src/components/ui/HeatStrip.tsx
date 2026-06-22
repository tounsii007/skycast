"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { TOOLTIP_BOX, TooltipCard, useTipFlip, type TipContent } from "./chart-tooltip";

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
  /** Personalized tooltip content per cell (header + value + qualitative sub +
   *  accent). Overrides the default time/value chip — use to add a descriptor. */
  tip?: (i: number) => TipContent;
  /** Accessible name for the strip. When set the strip becomes a focusable
   *  role="img" that can be scrubbed with the arrow keys (touch + keyboard). */
  ariaLabel?: string;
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
  tip,
  ariaLabel,
  tickEvery,
  tickLabel,
  height = 30,
  className,
}: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const { wrapRef, flipBelow, measure } = useTipFlip();
  if (!values.length) return null;
  const n = values.length;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (hover === null) measure(); // decide flip once, as the hover begins
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    setHover(Math.floor(frac * n));
  }
  // Arrow-key scrub so the chart is reachable without a pointer.
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(n - 1, (h ?? -1) + 1)); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? n) - 1)); e.preventDefault(); }
    else if (e.key === "Home") { setHover(0); e.preventDefault(); }
    else if (e.key === "End") { setHover(n - 1); e.preventDefault(); }
    else if (e.key === "Escape") setHover(null);
  }

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <div
        className="flex cursor-crosshair gap-px overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{ height, touchAction: "pan-y" }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        tabIndex={ariaLabel ? 0 : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
        onFocus={measure}
        onKeyDown={ariaLabel ? onKey : undefined}
        onBlur={() => setHover(null)}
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
            className={cn(TOOLTIP_BOX, "-translate-x-1/2", flipBelow ? "translate-y-[34%]" : "-translate-y-[128%]")}
            style={{ left: `${clamp(((hover + 0.5) / n) * 100, 14, 86)}%`, top: flipBelow ? "100%" : 0 }}
            initial={reduce ? false : { opacity: 0, y: flipBelow ? -4 : 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: EASE }}
          >
            <TooltipCard
              content={
                tip
                  ? tip(hover)
                  : { label: times?.[hover], value: formatValue ? formatValue(values[hover]) : String(values[hover]), accent: colorFor(values[hover]) }
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
