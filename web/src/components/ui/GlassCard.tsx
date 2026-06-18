import type { CSSProperties, ElementType, ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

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
  style?: CSSProperties;
}

export function GlassCard({
  children,
  className,
  strong = false,
  sheen = true,
  padded = true,
  interactive = false,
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

  if (interactive) {
    return (
      <motion.div
        style={style}
        className={classes}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div style={style} className={classes}>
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
export function CardLabel({
  children,
  as: Tag = "h3",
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
