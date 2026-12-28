"use client";

import { useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  /** One value per bar (e.g. hourly precipitation probability). */
  values: (number | null)[];
  missingLabel?: string;
  /** Full-height value (default = max of values, min 1). Bars scale to this. */
  max?: number;
  /** Bar colour — a single colour or a per-value function (intensity ramp). */
  color: string | ((v: number, i: number) => string);
  times?: string[];
  formatValue?: (v: number) => string;
  /** Personalized tooltip content per bar (header + value + qualitative sub +
   *  accent). Overrides the default time/value chip. */
  tip?: (i: number, value: number) => TipContent;
  /** Accessible name for the series. When set the chart becomes a focusable
   *  slider scrubbable with the arrow keys (touch + keyboard). */
  ariaLabel?: string;
  describedBy?: string;
  /** Sparse axis ticks under the bars. */
  tickEvery?: number;
  tickLabel?: (i: number) => string;
  height?: number;
  className?: string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

type Hot = { i: number; x: number; top: number; bottom: number } | null;

/**
 * A compact vertical bar series — the "when does it happen" view (e.g. hourly
 * rain probability across the next day). Bars grow in on mount (transform only,
 * reduced-motion safe) and a scrub shows the value + time in a body PORTAL chip
 * (see ChartTip) so an overflow-hidden card can never clip it.
 */
export function BarSeries({
  values,
  missingLabel = "—",
  max,
  color,
  times,
  formatValue,
  tip,
  ariaLabel,
  describedBy,
  tickEvery,
  tickLabel,
  height = 44,
  className,
}: Props) {
  const reduce = useReducedMotion() ?? false;
  const [selection, setHot] = useState<Hot>(null);
  const hot = selection && selection.i < values.length ? selection : null;
  if (!values.length) return null;
  const n = values.length;
  const top = max ?? Math.max(1, ...values.filter(value => value !== null));
  const colAt = (v: number, i: number) => (typeof color === "function" ? color(v, i) : color);

  const tipAt = (index: number): TipContent => {
    const value = values[index];
    if (value === null) return { label: times?.[index], value: missingLabel };
    return tip?.(index, value) ?? {
      label: times?.[index],
      value: formatValue ? formatValue(value) : String(value),
      accent: colAt(value, index),
    };
  };
  const selectedIndex = hot?.i ?? 0;
  const selected = ariaLabel ? tipAt(selectedIndex) : null;

  const at = (i: number, plot: HTMLDivElement) => {
    const rect = plot.getBoundingClientRect();
    const rtl = getComputedStyle(plot).direction === "rtl";
    const gutter = 0;
    const offset = gutter + ((i + 0.5) / n) * (rect.width - gutter);
    const bar = plot.children[i]?.getBoundingClientRect();
    const x = bar ? bar.left + bar.width / 2 : rtl ? rect.right - offset : rect.left + offset;
    setHot({ i, x, top: rect.top, bottom: rect.bottom });
  };

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const plot = e.currentTarget;
    const rect = plot.getBoundingClientRect();
    const gutter = 0;
    const rtl = getComputedStyle(plot).direction === "rtl";
    const offset = rtl ? rect.right - e.clientX : e.clientX - rect.left;
    const fraction = clamp((offset - gutter) / Math.max(1, rect.width - gutter), 0, 0.9999);
    const index = Math.floor(fraction * n);
    if (hot?.i !== index || hot.top !== rect.top) at(index, plot);
  }
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const current = hot?.i ?? 0;
    let ni: number;
    if (e.key === "ArrowUp" || e.key === (rtl ? "ArrowLeft" : "ArrowRight")) ni = Math.min(n - 1, current + 1);
    else if (e.key === "ArrowDown" || e.key === (rtl ? "ArrowRight" : "ArrowLeft")) ni = Math.max(0, current - 1);
    else if (e.key === "Home") ni = 0;
    else if (e.key === "End") ni = n - 1;
    else if (e.key === "Escape") {
      setHot(null);
      return;
    } else return;
    e.preventDefault();
    at(ni, e.currentTarget);
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className="flex cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        style={{ height, touchAction: "pan-y" }}
        role={ariaLabel ? "slider" : undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaLabel ? describedBy : undefined}
        aria-valuemin={ariaLabel ? 1 : undefined}
        aria-valuemax={ariaLabel ? n : undefined}
        aria-valuenow={ariaLabel ? selectedIndex + 1 : undefined}
        aria-valuetext={selected ? [selected.label, selected.value, selected.sub].filter(Boolean).join(" · ") : undefined}
        tabIndex={ariaLabel ? 0 : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHot(null)}
        onKeyDown={ariaLabel ? onKey : undefined}
        onFocus={ariaLabel ? (event) => at(selectedIndex, event.currentTarget) : undefined}
        onBlur={() => setHot(null)}
      >
        {values.map((v, i) => {
          if (v === null) return <div key={i} className="h-full flex-1" />;
          const h = `${clamp((v / top) * 100, 2, 100)}%`;
          return (
            <div key={i} className="flex h-full flex-1 items-end">
              <motion.div
                className="w-full rounded-[2px]"
                style={{
                  background: colAt(v, i),
                  opacity: hot === null || hot.i === i ? 1 : 0.55,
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
        <div className="mt-1 grid grid-flow-col auto-cols-fr gap-1 text-xs leading-snug text-ink-soft">
          {values.map((_, i) =>
            i % tickEvery === 0 ? (
              <span key={i} className="tnum min-w-0 [overflow-wrap:anywhere]">
                <bdi>{tickLabel(i)}</bdi>
              </span>
            ) : null,
          )}
        </div>
      )}

      <ChartTip
        anchor={hot ? { x: hot.x, top: hot.top, bottom: hot.bottom } : null}
        reduced={reduce}
        content={hot ? tipAt(hot.i) : { value: "" }}
      />
    </div>
  );
}
