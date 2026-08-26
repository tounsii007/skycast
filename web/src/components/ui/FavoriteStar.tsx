"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tip } from "./chart-tooltip";

/**
 * Small accessible star toggle used to mark a place as a favorite.
 *
 * - Not favorited → outline star, muted/dim, gains the amber tint on hover.
 * - Favorited → filled amber star (`text-warn`) with a soft glow
 *   (`drop-shadow` tinted by the live weather accent `--accent-now`).
 *
 * It is a real <button> with `aria-pressed` reflecting the toggle state and an
 * `aria-label` describing the next action (add / remove). The caller owns the
 * label so it can be localized and place-specific.
 *
 * NOTE on event handling: this button frequently sits inside another clickable
 * row (a history / favorites entry). The caller is responsible for calling
 * `stopPropagation` so a star click does not also trigger row navigation; we
 * keep `onToggle` a plain callback and do not assume the surrounding markup.
 */
export function FavoriteStar({
  active,
  onToggle,
  label,
  className,
}: {
  /** Whether the place is currently a favorite (drives fill + glow). */
  active: boolean;
  /** Toggle handler. Receives the originating mouse event so the caller can
   *  stop propagation when the star is nested inside a clickable row. */
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible label, e.g. "Add to favourites" / "Remove from favourites". */
  label: string;
  className?: string;
}) {
  return (
    <Tip label={label}>
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        // size-8 (32px) is well under the 44px touch guidance, so grow the hit
        // area on coarse pointers only — the icon itself keeps its visual size.
        "grid size-8 shrink-0 place-items-center rounded-full transition pointer-coarse:size-11",
        "text-ink-dim hover:bg-veil-strong hover:text-warn",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-now)]",
        active && "text-warn",
        className,
      )}
    >
      <Star
        className="size-[18px]"
        // Fill the star only when favorited; keep it a clean outline otherwise.
        fill={active ? "currentColor" : "none"}
        strokeWidth={2}
        aria-hidden="true"
        // Amber-tinted glow when favorited, blended toward the live accent so the
        // star feels part of the weather-reactive palette.
        style={
          active
            ? {
                filter:
                  "drop-shadow(0 0 7px color-mix(in oklab, var(--accent-now) 45%, rgba(255,200,70,0.85)))",
              }
            : undefined
        }
      />
    </button>
    </Tip>
  );
}
