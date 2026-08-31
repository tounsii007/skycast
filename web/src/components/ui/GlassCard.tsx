import type { CSSProperties, ElementType, ReactNode } from "react";
import { m as motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { CardEdge, type CardEdgeVariant } from "./CardEdge";

interface Props {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  sheen?: boolean;
  padded?: boolean;
  /** Opt-in tactile feedback: a hover lift + press scale for clickable cards.
   *  The lift/border are CSS (`.card-interactive`), the press is a spring on a
   *  `motion.div`; both auto-disable under the global reduced-motion config. */
  interactive?: boolean;
  /** Opt-in modern animated border (see CardEdge). Rendered as a child layer so
   *  it composes with `sheen`. Hover variants need a `.group` className. */
  edge?: CardEdgeVariant;
  /** Tint for `edge` (per-card metric hex); falls back to the live accent. */
  edgeColor?: string;
  style?: CSSProperties;
}

export function GlassCard({
  children,
  className,
  strong = false,
  sheen = true,
  padded = true,
  interactive = false,
  edge,
  edgeColor,
  style,
}: Props) {
  const classes = cn(
    "relative overflow-hidden rounded-3xl",
    strong ? "glass-strong" : "glass",
    sheen && "sheen",
    // Tighter padding on small screens to reclaim space, roomier from `sm` up.
    padded && "p-4 sm:p-5",
    interactive && "card-interactive",
    className,
  );

  const edgeLayer = edge ? <CardEdge variant={edge} color={edgeColor} /> : null;

  if (interactive) {
    return (
      <motion.div
        style={style}
        className={classes}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {edgeLayer}
        {children}
      </motion.div>
    );
  }

  return (
    <div style={style} className={classes}>
      {edgeLayer}
      {children}
    </div>
  );
}

/**
 * Card title eyebrow. Renders as a semantic heading by default (`h3`) so card
 * titles participate in the document outline; pass `as` to override (e.g. `h2`
 * for a top-level section, or `div`/`span` where it must stay non-heading).
 * Styling routes through the shared `.eyebrow` utility so every uppercase
 * caption across the app shares one casing + letter-spacing.
 */
/**
 * Die Rubriken-Beschriftung einer Karte.
 *
 * Vorgabe ist `h2`, nicht `h3`. Diese Karten sind die Abschnitte EINER Ansicht und stehen
 * damit genau eine Ebene unter deren H1 — mit `h3` sprang die Gliederung von h1 direkt auf h3.
 * Am 31.08.2026 auf /weather-copilot, /hourly-weather und /long-range-forecast gemessen; ein
 * Screenreader liest daraus eine Zwischenebene, die es nicht gibt.
 *
 * Sitzt eine Karte wirklich INNERHALB eines Abschnitts, der schon eine h2 trägt, gibt der
 * Aufrufer die Ebene über `as` ausdrücklich an.
 */
export function CardLabel({
  children,
  as: Tag = "h2",
  className,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={cn("eyebrow text-[11px] font-semibold text-ink-dim", className)}>
      {children}
    </Tag>
  );
}
