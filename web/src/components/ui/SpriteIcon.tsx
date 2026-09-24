/**
 * Icons that repeat HUNDREDS of times on one page, as sprite references instead of inline SVG.
 *
 * /event-weather draws a lucide <CalendarDays> on each of its 722 cards (401 KB) and a <Music> on
 * the 572 music events (208 KB) — together a third of the page (dev build, 12.09.2026). The glyphs
 * are defined ONCE in IconSprite (mounted by RootDocument); each card carries a <use> of ~120
 * bytes. `stroke="currentColor"` sits on the symbol, so the referencing <svg>'s colour class or
 * style still paints it. Same pattern as HoverArrow.
 */
export const CALENDAR_DAYS_ID = "wv-calendar-days";
export const MUSIC_ID = "wv-music";
/** The "Mehr" button of every chip row / card grid (DisclosureButton) — 178× on /beach-weather. */
export const CHEVRON_DOWN_ID = "wv-chevron-down";
/** The beach-count badge of every country card on /beach-weather (177×). */
export const WAVES_ID = "wv-waves";
/** Der Ort jeder Veranstaltungskarte auf /event-weather (722×) — seit die Datumszeile und die
 *  Ortszeile zwei eigene Gruppen sind, die nebeneinander stehen oder untereinander. */
export const MAP_PIN_ID = "wv-map-pin";

export function SpriteIcon({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  // `shrink-0`: a bare <svg><use/></svg> has no intrinsic size and gets squeezed in a flex row
  // (the lesson from HoverArrow).
  return (
    <svg className={`shrink-0 ${className}`} style={style} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}
