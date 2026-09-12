import { ARROW_UP_RIGHT_ID } from "@/components/ui/HoverArrow";
import { CALENDAR_DAYS_ID, MUSIC_ID } from "@/components/ui/SpriteIcon";

/**
 * The one-per-document <symbol> definitions the repeated icons reference.
 *
 * Only glyphs that appear HUNDREDS of times on a single page belong here — everything else is
 * cheaper inline than as a sprite entry plus a reference. Today that is exactly one: the link-chip
 * hover arrow, which /beach-weather renders 2.405 times (875 KB, 30 % of that page).
 *
 * Rendered once at the top of <body>: <use> resolves against the same document, so the symbol has
 * to be in the DOM before — or at least alongside — the references. `display:none` on the sprite
 * root keeps it out of layout without hiding the referenced content (a <symbol> never renders on
 * its own anyway); aria-hidden keeps it out of the accessibility tree.
 */
export function IconSprite() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" style={{ display: "none" }} aria-hidden="true">
      {/* lucide `arrow-up-right`, verbatim — the presentation attributes live on the symbol so a
          reference needs nothing but its size class. */}
      <symbol
        id={ARROW_UP_RIGHT_ID}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 7h10v10" />
        <path d="M7 17 17 7" />
      </symbol>
      {/* lucide `calendar-days` and `music`, verbatim — /event-weather repeats them 722 and 572
          times (see SpriteIcon). */}
      <symbol id={CALENDAR_DAYS_ID} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18" />
        <path d="M8 14h.01" />
        <path d="M12 14h.01" />
        <path d="M16 14h.01" />
        <path d="M8 18h.01" />
        <path d="M12 18h.01" />
        <path d="M16 18h.01" />
      </symbol>
      <symbol id={MUSIC_ID} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </symbol>
    </svg>
  );
}
