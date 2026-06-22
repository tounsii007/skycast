"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { TOOLTIP_BOX, TooltipCard, useTipFlip, type TipContent } from "./chart-tooltip";

interface Props {
  /** One value per bar (e.g. hourly precipitation probability). */
  values: number[];
  /** Full-height value (default = max of values, min 1). Bars scale to this. */
  max?: number;
  /** Bar colour — a single colour or a per-value function (intensity ramp). */
  color: string | ((v: number, i: number) => string);
  times?: string[];
  formatValue?: (v: number) => string;
  /** Personalized tooltip content per bar (header + value + qualitative sub +
   *  accent). Overrides the default time/value chip. */
  tip?: (i: number) => TipContent;
  /** Accessible name for the series. When set the chart becomes a focusable
   *  role="img" scrubbable with the arrow keys (touch + keyboard). */
  ariaLabel?: string;
  /** Sparse axis ticks under the bars. */
  tickEvery?: number;
  tickLabel?: (i: number) => string;
  height?: number;
  className?: string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * A compact vertical bar series — the "when does it happen" view (e.g. hourly
 * rain probability across the next day). Bars grow in on mount (transform only,
 * reduced-motion safe) and a scrub shows the value + time. A modern alternative
 * to a line when each step is an independent magnitude rather than a continuous
 * curve.
 */
export function BarSeries({
  values,
  max,
  color,
  times,
  formatValue,
  tip,
  ariaLabel,
  tickEvery,
  tickLabel,
  height = 44,
  className,
}: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const { wrapRef, flipBelow, measure } = useTipFlip();
  if (!values.length) return null;
  const n = values.length;
  const top = max ?? Math.max(1, ...values);
  const colAt = (v: number, i: number) => (typeof color === "function" ? color(v, i) : color);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (hover === null) measure(); // decide flip once, as the hover begins
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    setHover(Math.floor(frac * n));
  }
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
        className="flex cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
          const h = `${clamp((v / top) * 100, 2, 100)}%`;
          return (
            <div key={i} className="flex h-full flex-1 items-end">
              <motion.div
                className="w-full rounded-[2px]"
                style={{
                  background: colAt(v, i),
                  opacity: hover === null || hover === i ? 1 : 0.55,
                }}
                initial={reduce ? false : { height: 0 }}
                animate={{ height: h }}
                transition={{ duration: 0.5, delay: reduce ? 0 : Math.min(i * 0.012, 0.3), ease: EASE }}
              />
            </div>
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
            key="bs-tip"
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
                  : { label: times?.[hover], value: formatValue ? formatValue(values[hover]) : String(values[hover]), accent: colAt(values[hover], hover) }
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
