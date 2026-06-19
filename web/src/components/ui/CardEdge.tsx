import { useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/cn";

export type CardEdgeVariant = "ring" | "breathe" | "spin" | "aurora" | "spotlight";

/**
 * Pointer handler for the `spotlight` edge variant: writes the cursor position
 * (relative to the hovered card) into the `--mx`/`--my` CSS custom properties so
 * the spotlight hotspot rides the ring toward the cursor. Returns one handler
 * reused across a list of cards (only one is hovered at a time), so it is called
 * ONCE at the top of a component and spread onto every card's `onPointerMove`.
 *
 * Refs only — no state, no re-render, no useMemo — so it is react-compiler-lint
 * safe, and the work is rAF-coalesced to at most one style write per frame. It
 * mutates `--mx`/`--my` imperatively (custom props React does not manage), so it
 * never fights reconciliation the way a className/classList toggle would.
 */
export function useSpotlight() {
  const frame = useRef(0);
  const node = useRef<HTMLElement | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  return (e: ReactPointerEvent<HTMLElement>) => {
    // Respect prefers-reduced-motion: don't track the cursor (the CSS reduced-
    // motion block also pins the hotspot to its static default), so the spotlight
    // stays still for users who asked for less motion.
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    node.current = e.currentTarget;
    pos.current.x = e.clientX;
    pos.current.y = e.clientY;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = node.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${pos.current.x - r.left}px`);
      el.style.setProperty("--my", `${pos.current.y - r.top}px`);
    });
  };
}

/**
 * A modern, accent-tinted card border — rendered as an aria-hidden CHILD span,
 * NOT the card's own ::before/::after (those already carry `.glass`'s film grain
 * and `.sheen`'s top-edge highlight; an element has only one of each). The span
 * sits at `inset:0` and is masked to a crisp ~1.25px ring (same padding + XOR
 * technique as `.sheen`), inheriting the card's radius. Tinted by `color` (the
 * per-card metric hex) and falling back to the live-weather `--accent-now`.
 *
 * Variants (see globals.css `.card-edge*`):
 *  - `ring`     static tinted gradient edge (zero animation; the calm default)
 *  - `breathe`  static ring with a gentle opacity pulse, hover-gated on grids
 *  - `spin`     a conic accent arc orbits the ring on hover (static ring at rest)
 *  - `aurora`   an always-on slow three-hue drift — for SINGLE featured cards
 *  - `spotlight` a soft hotspot rides the ring toward the cursor (--mx/--my)
 *
 * All motion is transform/opacity only and collapses to a static tinted ring
 * under `prefers-reduced-motion`. For hover variants the nearest `.group` /
 * `.card-interactive` ancestor drives the animation, so only the hovered card
 * animates.
 */
export function CardEdge({
  variant,
  color,
  className,
}: {
  variant: CardEdgeVariant;
  color?: string;
  className?: string;
}) {
  const style = color ? ({ "--edge": color } as CSSProperties) : undefined;
  const cls = cn(
    "card-edge",
    variant === "ring" && "card-edge-ring",
    variant === "breathe" && "card-edge-breathe",
    variant === "aurora" && "card-edge-aurora",
    variant === "spotlight" && "card-edge-spotlight",
    className,
  );
  // The conic variants need an oversized inner layer to rotate behind the
  // static ring mask; the flat variants paint straight onto the masked span.
  if (variant === "spin" || variant === "aurora") {
    return (
      <span aria-hidden className={cls} style={style}>
        <span className="card-edge-spinner" />
      </span>
    );
  }
  return <span aria-hidden className={cls} style={style} />;
}
