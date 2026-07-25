"use client";

import { useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ChartTip, type TipContent } from "./chart-tooltip";

/**
 * One hover column over an existing chart. `xPct` (0–100) is the column's horizontal
 * centre as a fraction of the wrapped plot box — the SAME fraction the chart used to
 * place the datum inside its viewBox — so the crosshair stays pixel-aligned at any width.
 * `yPct` (0–100, optional) is the datum's vertical position; supply it for line/area/fan
 * charts so a tracking dot rides the curve, omit it for bar/stripe charts where a
 * full-height crosshair reads better.
 */
export interface ScrubCol {
  xPct: number;
  yPct?: number;
  content: TipContent;
  /** Crosshair + dot colour (defaults to the tooltip's accent, then a neutral slate). */
  accent?: string;
}

const NEUTRAL = "#94a8d6";
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * A modern hover/scrub tooltip layer for a chart that is ALREADY server-rendered as
 * static SVG (or absolutely-positioned bars). It wraps the untouched chart as `children`
 * and overlays a transparent interaction surface: on pointer move / keyboard arrows it
 * snaps to the nearest data column and reveals a personalized `ChartTip` (body-portal, so
 * an overflow-hidden card can never clip it). The chart's own markup — and its crawlable
 * SSR output — is left exactly as-is; this only adds the interaction on the client.
 */
export function ScrubOverlay({
  cols,
  children,
  className,
  ariaLabel,
  crosshair = true,
}: {
  cols: ScrubCol[];
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  crosshair?: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);

  const setAt = (i: number) => {
    const el = ref.current;
    const c = cols[i];
    if (!el || !c) return;
    const r = el.getBoundingClientRect();
    setHover(i);
    const px = r.left + (c.xPct / 100) * r.width;
    // Anchor at the point for line charts (chip rides the curve); at the box top for
    // bar/stripe charts (chip sits above the whole column).
    const py = c.yPct != null ? r.top + (c.yPct / 100) * r.height : r.top;
    setAnchor({ x: px, top: py, bottom: c.yPct != null ? py : r.bottom });
  };
  const clear = () => {
    setHover(null);
    setAnchor(null);
  };
  const nearest = (clientX: number): number => {
    const el = ref.current;
    if (!el || !cols.length) return 0;
    const r = el.getBoundingClientRect();
    const pct = ((clientX - r.left) / r.width) * 100;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < cols.length; i++) {
      const d = Math.abs(cols[i].xPct - pct);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => setAt(nearest(e.clientX));
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const last = cols.length - 1;
    const cur = hover ?? -1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      setAt(clamp(cur + 1, 0, last));
      e.preventDefault();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      setAt(clamp((hover ?? cols.length) - 1, 0, last));
      e.preventDefault();
    } else if (e.key === "Home") {
      setAt(0);
      e.preventDefault();
    } else if (e.key === "End") {
      setAt(last);
      e.preventDefault();
    } else if (e.key === "Escape") {
      clear();
    }
  };

  const hv = hover != null ? cols[hover] : null;
  const acc = hv?.accent ?? hv?.content.accent ?? NEUTRAL;
  const keyboard = !!ariaLabel;

  return (
    <div
      ref={ref}
      className={cn(
        "relative cursor-crosshair outline-none [touch-action:pan-y]",
        keyboard && "focus-visible:ring-2 focus-visible:ring-white/30",
        className,
      )}
      role={keyboard ? "img" : undefined}
      aria-label={ariaLabel}
      tabIndex={keyboard ? 0 : undefined}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={clear}
      onBlur={clear}
      onKeyDown={keyboard ? onKey : undefined}
    >
      {children}
      {crosshair && hv && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-px"
          style={{ left: `${hv.xPct}%`, background: acc, opacity: 0.42 }}
        />
      )}
      {hv && hv.yPct != null && (
        <span
          aria-hidden
          className="pointer-events-none absolute size-2 rounded-full ring-2 ring-[var(--surface,#0b1220)]"
          style={{ left: `${hv.xPct}%`, top: `${hv.yPct}%`, translate: "-50% -50%", background: acc, boxShadow: `0 0 8px 1px ${acc}` }}
        />
      )}
      <ChartTip anchor={anchor} reduced={reduce} content={hv ? hv.content : { value: "" }} />
    </div>
  );
}
