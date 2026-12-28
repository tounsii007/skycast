"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  /** One value per cell (e.g. hourly temperature). */
  values: (number | null)[];
  missingLabel?: string;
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

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

type Hot = { i: number; x: number; top: number; bottom: number } | null;

/**
 * A horizontal heatmap strip — one coloured cell per value, the compact
 * "conditions over time" view (e.g. a 48-hour temperature ribbon). Night cells
 * dim so the day/night rhythm reads at a glance; a crosshair scrub shows the
 * value + time. The scrub chip renders in a body PORTAL (see ChartTip), so an
 * overflow-hidden card can never clip it. Reduced-motion drops the scrub fade.
 */
export function HeatStrip({
  values,
  missingLabel = "—",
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
  const reduce = useReducedMotion() ?? false;
  const [selection, setHot] = useState<Hot>(null);
  const hot = selection && selection.i < values.length ? selection : null;
  const stripRef = useRef<HTMLDivElement>(null);
  if (!values.length) return null;
  const n = values.length;

  const tipAt = (i: number): TipContent => {
    const value = values[i];
    if (value === null) return { label: times?.[i], value: missingLabel };
    return tip?.(i) ?? { label: times?.[i], value: formatValue ? formatValue(value) : String(value), accent: colorFor(value) };
  };

  const at = (i: number, rect: DOMRect) =>
    setHot({ i, x: rect.left + ((i + 0.5) / n) * rect.width, top: rect.top, bottom: rect.bottom });

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    at(Math.floor(frac * n), rect);
  }
  // Arrow-key scrub so the chart is reachable without a pointer.
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const rect = stripRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cur = hot?.i ?? -1;
    let ni: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") ni = Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") ni = Math.max(0, (hot?.i ?? n) - 1);
    else if (e.key === "Home") ni = 0;
    else if (e.key === "End") ni = n - 1;
    else if (e.key === "Escape") {
      setHot(null);
      return;
    } else return;
    e.preventDefault();
    at(ni, rect);
  }

  return (
    <div className={cn("relative", className)}>
      <div
        ref={stripRef}
        className="flex cursor-crosshair gap-px overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{ height, touchAction: "pan-y" }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        tabIndex={ariaLabel ? 0 : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHot(null)}
        onKeyDown={ariaLabel ? onKey : undefined}
        onBlur={() => setHot(null)}
      >
        {values.map((v, i) => {
          const night = isDay ? !isDay[i] : false;
          return (
            <div
              key={i}
              className="h-full flex-1 transition-[opacity,filter]"
              style={{
                background: v === null ? undefined : colorFor(v),
                opacity: night ? 0.5 : 1,
                filter: night ? "saturate(0.7)" : undefined,
                outline: hot?.i === i ? "1.5px solid rgba(255,255,255,0.85)" : undefined,
                outlineOffset: "-1.5px",
                // Staggered grow-up reveal on mount (transform-only → no clash with
                // the night opacity/hover outline). Skipped for reduced motion.
                ...(reduce
                  ? null
                  : {
                      transformOrigin: "bottom",
                      animation: `heat-cell-in 0.45s cubic-bezier(0.2,0.8,0.2,1) ${Math.min(i * 0.012, 0.35)}s backwards`,
                    }),
              }}
            />
          );
        })}
      </div>

      {tickEvery && tickLabel && (
        <div className="mt-1 flex text-[10px] text-ink-dim">
          {values.map((_, i) =>
            i % tickEvery === 0 ? (
              <span key={i} className="tnum" style={{ flex: tickEvery, minWidth: 0 }}>
                {tickLabel(i)}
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
