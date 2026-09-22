import { IconTile } from "@/components/ui/IconTile";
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
  icon,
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
  // Die Kachel selbst ist IconTile — dieselbe Form, die die Ansichten fuer ihre Symbole benutzen.
  return (
    <IconTile
      icon={icon}
      color={NAV_TONES[tone]}
      active={active}
      size={size}
      className={cn("transition-[transform,background,box-shadow] duration-200 group-hover:scale-105 group-active:scale-95", className)}
      iconClassName={iconClassName}
    />
  );
}
