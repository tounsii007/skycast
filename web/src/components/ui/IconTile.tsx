import type { ComponentType, CSSProperties } from "react";
import { tint } from "@/lib/colors";
import { cn } from "@/lib/cn";

/**
 * DIE SYMBOLKACHEL — eine Form fuer jedes Symbol, das auf einer Flaeche steht (22.09.2026).
 *
 * Das Menue zeichnet seine Symbole seit v1.25.93 als getoente Squircle-Kachel (NavIcon). Die
 * sekundaeren Ansichten hatten daneben eigene Kacheln mit anderen Deckkraeften, Radien und
 * Randstaerken (RainNowcast `IconChip`: 26 %→8 % Verlauf, 30 % Rand, `rounded-lg` = 16 px bei
 * 28 px Kantenlaenge), sodass dasselbe Tropfen-Symbol im Menue und in der Karte zwei
 * verschiedene Gegenstaende waren. Diese Kachel ist die Form des Menues, nur mit freier Farbe:
 * NavIcon ist sie mit dem Ton seiner Gruppe.
 *
 * Die Farbe ist ein Theme-Token (`var(--color-*)`) oder ein `tint()` davon — nie ein fester
 * Hexwert, sonst stimmt sie nur in einem der beiden Farbmodi.
 */
const SIZE = {
  xs: { tile: "size-6 rounded-[8px]", glyph: "size-3.5" },
  sm: { tile: "size-7 rounded-[9px]", glyph: "size-4" },
  md: { tile: "size-8 rounded-[10px]", glyph: "size-[18px]" },
  lg: { tile: "size-9 rounded-[11px] sm:size-10 sm:rounded-[12px]", glyph: "size-5 sm:size-[22px]" },
  xl: { tile: "size-14 rounded-[16px]", glyph: "size-7" },
} as const;

export type IconTileSize = keyof typeof SIZE;

/** Jedes Symbol, das Klasse, Strichstaerke und Farbe annimmt — jede Lucide-Glyphe erfuellt das,
 *  und die eigenen Wettersymbole (WeatherIcon, Flugwetter-Kacheln) ebenfalls. */
export type TileIcon = ComponentType<{
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export function IconTile({
  icon: Icon,
  color,
  size = "md",
  active = false,
  className,
  iconClassName,
  style,
}: {
  icon: TileIcon;
  /** Theme-Token oder tint() davon. */
  color: string;
  size?: IconTileSize;
  /** Gefuellt, Glyphe in --color-on-brand (die aktive Menuezeile). */
  active?: boolean;
  className?: string;
  /** Zusatzklassen nur fuer die Glyphe, z. B. `animate-spin` an einem Ladekreis. */
  iconClassName?: string;
  style?: CSSProperties;
}) {
  const s = SIZE[size];
  return (
    <span
      aria-hidden="true"
      className={cn("relative grid shrink-0 place-items-center", s.tile, className)}
      style={{
        ...(active
          ? { background: color, boxShadow: `0 6px 14px -6px ${tint(color, 70)}` }
          : { background: `linear-gradient(150deg, ${tint(color, 20)}, ${tint(color, 7)})`, boxShadow: `inset 0 0 0 1px ${tint(color, 16)}` }),
        ...style,
      }}
    >
      <Icon className={cn(s.glyph, iconClassName)} strokeWidth={1.9} style={{ color: active ? "var(--color-on-brand)" : color }} />
    </span>
  );
}
