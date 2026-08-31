import { ARROW_UP_RIGHT_ID } from "@/components/ui/HoverArrow";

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
    </svg>
  );
}
