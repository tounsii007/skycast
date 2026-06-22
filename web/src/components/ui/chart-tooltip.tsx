"use client";

import { useCallback, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Auto-flip for a chart's scrub tooltip. The chart cards clip their content
 * (`overflow-hidden`), so a tooltip pinned ABOVE a chart that sits near the
 * card's top edge gets cut off. This measures the room above the chart up to its
 * nearest CLIPPING ancestor and flips the tooltip BELOW when there isn't enough.
 * Measured once per hover session (call `measure` on pointer-enter / focus, not
 * per move) so it stays allocation- and layout-thrash-free.
 */
export function useTipFlip(estTipHeight = 100): {
  wrapRef: RefObject<HTMLDivElement | null>;
  flipBelow: boolean;
  measure: () => void;
} {
  // Charts pin their chip 128% of its height ABOVE the strip, so the clearance
  // needed above is larger than the chip itself — the 100px default covers the
  // tallest (label + value + sub + delta) chip. HoverTip passes a smaller value.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [flipBelow, setFlipBelow] = useState(false);
  const measure = useCallback(() => {
    const el = wrapRef.current;
    if (!el || typeof window === "undefined") return;
    // Walk up to the first ancestor that actually clips (the GlassCard).
    let clip: HTMLElement | null = el.parentElement;
    while (clip) {
      const ov = window.getComputedStyle(clip).overflowY;
      if (ov === "hidden" || ov === "auto" || ov === "scroll") break;
      clip = clip.parentElement;
    }
    const boundTop = clip ? clip.getBoundingClientRect().top : 0;
    const room = el.getBoundingClientRect().top - boundTop;
    setFlipBelow(room < estTipHeight);
  }, [estTipHeight]);
  return { wrapRef, flipBelow, measure };
}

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

/** The tooltip's VISUAL surface (no positioning) — shared by the in-flow boxes
 *  and the portal so they look identical. */
export const TOOLTIP_SURFACE =
  "min-w-[58px] whitespace-nowrap rounded-xl border border-white/12 bg-[#0b1220]/92 px-2.5 py-1.5 text-left shadow-xl shadow-black/40 backdrop-blur-md";

/** Positioned-box classes shared by every chart tooltip (translate added per-use). */
export const TOOLTIP_BOX = `pointer-events-none absolute z-20 ${TOOLTIP_SURFACE}`;

/**
 * A scrub/hover tooltip rendered in a BODY PORTAL at fixed viewport coordinates,
 * so it can never be clipped by a chart card's `overflow-hidden`. The caller
 * passes the anchor's viewport rect (the hovered cell's centre-x plus the chart's
 * top & bottom y); the chip sits above the anchor, flipping below only when the
 * viewport itself lacks room. Positioned with the GPU transform (no layout) and
 * pointer-events-none so it never eats hover.
 */
export function ChartTip({
  anchor,
  content,
  reduced,
}: {
  anchor: { x: number; top: number; bottom: number } | null;
  content: TipContent;
  reduced: boolean;
}) {
  // No mount guard needed: `anchor` is only ever set by a client pointer/focus
  // interaction, so on the server (and the first hydration pass) it's null and
  // this renders nothing — no portal, no hydration mismatch.
  if (!anchor || typeof document === "undefined") return null;
  const EST = 96; // worst-case chip height (label + value + sub + delta)
  const below = anchor.top - EST < 8; // not enough room above in the VIEWPORT
  const left = Math.max(64, Math.min(window.innerWidth - 64, anchor.x));
  const top = below ? anchor.bottom + 8 : anchor.top - 8;
  return createPortal(
    <motion.div
      className={cn("pointer-events-none fixed z-[80]", TOOLTIP_SURFACE)}
      style={{ left, top, transform: below ? "translate(-50%, 0)" : "translate(-50%, -100%)" }}
      initial={reduced ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <TooltipCard content={content} />
    </motion.div>,
    document.body,
  );
}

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
  /** Preferred side; overridden to "bottom" when anchoring above would clip the
   *  tile against its (overflow-hidden) card's top edge. */
  anchor?: "top" | "bottom";
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { wrapRef, flipBelow, measure } = useTipFlip(64);
  // Default to the caller's preference, but force below when there isn't room
  // above within the clipping card (so the chip is never cut off at the top).
  const below = anchor === "bottom" || flipBelow;
  const start = () => {
    measure();
    setOpen(true);
  };
  return (
    <div
      ref={wrapRef}
      className={cn("group relative outline-none focus-visible:ring-2 focus-visible:ring-white/30", className)}
      tabIndex={0}
      role="img"
      aria-label={ariaLabel}
      onPointerEnter={start}
      onPointerLeave={() => setOpen(false)}
      onFocus={start}
      onBlur={() => setOpen(false)}
      // Tap opens (touch); never toggle-closes while a mouse still hovers.
      onClick={start}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            className={cn(
              TOOLTIP_BOX,
              "left-1/2 -translate-x-1/2",
              below ? "-bottom-1 translate-y-full" : "-top-1 -translate-y-full",
            )}
            initial={reduce ? false : { opacity: 0, y: below ? -4 : 4, scale: 0.96 }}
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
