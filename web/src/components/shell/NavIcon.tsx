import { tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { NAV_TONES, type NavTone } from "./nav-items";
import type { LucideIcon } from "lucide-react";

/**
 * The one way a menu icon is drawn (v1.25.93): a soft squircle tinted in its section's hue, the
 * glyph at one stroke weight. The sidebar, the "Mehr" sheet and anything else that lists views
 * use it, so the menu reads as one icon family instead of bare glyphs in nine colours.
 *
 * Active: the tile fills with the hue and the glyph turns to --color-on-brand, which flips with
 * the colour mode exactly like the hues do (dark ink on the bright dark-mode tones, white on the
 * deep light-mode ones).
 */
export function NavIcon({
  icon: Icon,
  tone,
  active = false,
  size = "md",
  className,
  iconClassName,
}: {
  icon: LucideIcon;
  tone: NavTone;
  active?: boolean;
  /** `lg` is the page-header tile (ViewTitle): the same squircle, sized to sit beside an H1. */
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Extra classes for the glyph alone, e.g. `animate-spin` on a loader without spinning the tile. */
  iconClassName?: string;
}) {
  const c = NAV_TONES[tone];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center transition-[transform,background,box-shadow] duration-200 group-hover:scale-105 group-active:scale-95",
        size === "sm" ? "size-7 rounded-[9px]" : size === "lg" ? "size-9 rounded-[11px] sm:size-10 sm:rounded-[12px]" : "size-8 rounded-[10px]",
        className,
      )}
      style={
        active
          ? { background: c, boxShadow: `0 6px 14px -6px ${tint(c, 70)}` }
          : { background: `linear-gradient(150deg, ${tint(c, 20)}, ${tint(c, 7)})`, boxShadow: `inset 0 0 0 1px ${tint(c, 16)}` }
      }
    >
      <Icon
        className={cn(size === "sm" ? "size-4" : size === "lg" ? "size-5 sm:size-[22px]" : "size-[18px]", iconClassName)}
        strokeWidth={1.9}
        style={{ color: active ? "var(--color-on-brand)" : c }}
      />
    </span>
  );
}
