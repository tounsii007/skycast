"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Shared scrub-tooltip presentation for the chart primitives (Sparkline,
 * HeatStrip, BarSeries) so every hover readout across the app looks identical:
 * a coloured accent swatch + a quiet header (time/date/metric), the value in the
 * datum's own colour, and an optional qualitative sub-line ("Heavy rain", "VFR",
 * "Above normal", …). Purely presentational and aria-hidden — the chart itself
 * carries the accessible label.
 */

/** One personalized tooltip's content. `value` is required; the rest enrich it. */
export interface TipContent {
  /** Quiet header line — usually the wall-clock time or date. */
  label?: string;
  /** The headline value, already formatted with units (e.g. "12 kt", "60 %"). */
  value: string;
  /** A qualitative descriptor / context line (category, intensity, vs-normal). */
  sub?: string;
  /** A first-class context line — typically a signed delta-vs-normal/average —
   *  rendered as a tone-tinted pill below the sub (e.g. "+1.4° vs Ø"). */
  delta?: string;
  /** Colour for the delta pill (defaults to the accent). */
  deltaColor?: string;
  /** Accent colour for the swatch + value (defaults to the series colour). */
  accent?: string;
}

/** Positioned-box classes shared by every chart tooltip (translate added per-use). */
export const TOOLTIP_BOX =
  "pointer-events-none absolute z-20 min-w-[58px] whitespace-nowrap rounded-xl border border-white/12 bg-[#0b1220]/92 px-2.5 py-1.5 text-left shadow-xl shadow-black/40 backdrop-blur-md";

export function TooltipCard({ content }: { content: TipContent }) {
  const accent = content.accent;
  return (
    <div aria-hidden="true">
      {content.label != null && content.label !== "" && (
        <div className="flex items-center gap-1.5">
          {accent && (
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
            />
          )}
          <span className="text-[10px] font-medium tabular-nums leading-none text-ink-dim">{content.label}</span>
        </div>
      )}
      <div className="mt-0.5 flex items-center gap-1.5">
        {/* When there is no header, the accent swatch rides next to the value so
            it is never dropped (headerless tooltips still get the colour cue). */}
        {accent && (content.label == null || content.label === "") && (
          <span className="size-1.5 shrink-0 rounded-full" style={{ background: accent, boxShadow: `0 0 6px ${accent}` }} />
        )}
        <span className="tnum text-[13px] font-semibold leading-tight" style={accent ? { color: accent } : undefined}>
          {content.value}
        </span>
      </div>
      {content.sub && <div className="mt-0.5 text-[10px] font-medium leading-tight text-ink-soft">{content.sub}</div>}
      {content.delta && (
        <div
          className="tnum mt-1 inline-block rounded px-1 py-px text-[9px] font-semibold leading-none"
          style={{ background: `${content.deltaColor ?? accent ?? "#94a8d6"}22`, color: content.deltaColor ?? accent }}
        >
          {content.delta}
        </div>
      )}
    </div>
  );
}

/**
 * Wraps a non-chart element (a stat tile, a gauge, an SVG) so it reveals a
 * personalized TooltipCard on hover, keyboard focus AND touch tap — closing the
 * hover-only trap. `anchor` flips the card below for tiles near the top edge.
 */
export function HoverTip({
  tip,
  children,
  className,
  ariaLabel,
  anchor = "top",
}: {
  tip: TipContent;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  anchor?: "top" | "bottom";
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn("group relative outline-none focus-visible:ring-2 focus-visible:ring-white/30", className)}
      tabIndex={0}
      role="img"
      aria-label={ariaLabel}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      // Tap opens (touch); never toggle-closes while a mouse still hovers.
      onClick={() => setOpen(true)}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            className={cn(
              TOOLTIP_BOX,
              "left-1/2 -translate-x-1/2",
              anchor === "top" ? "-top-1 -translate-y-full" : "-bottom-1 translate-y-full",
            )}
            initial={reduce ? false : { opacity: 0, y: anchor === "top" ? 4 : -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <TooltipCard content={tip} />
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
}
