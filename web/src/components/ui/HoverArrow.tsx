/**
 * The little "opens a page" arrow on a link chip — as a SPRITE REFERENCE, not 368 bytes of inline
 * SVG per chip.
 *
 * /beach-weather renders 2.405 beach chips. Each carried a full lucide <ArrowUpRight>, and those
 * 2.405 copies of one glyph came to 875 KB — 30 % of a 2,97 MB page, and that page was the only
 * URL in the Ahrefs crawl of 31.08.2026 over the 2 MB ceiling at which AI crawlers truncate. The
 * arrow is `opacity-0` until `group-hover`, so on the mobile surface the crawler actually fetches
 * it is never visible at all.
 *
 * One <symbol> in the document (see IconSprite, mounted by RootDocument) and a <use> per chip:
 * ~145 bytes instead of 368, with the same glyph, the same size classes and the same currentColor
 * behaviour — `stroke="currentColor"` on the symbol resolves against the referencing <svg>, so
 * `text-ink-dim` keeps working.
 */
export const ARROW_UP_RIGHT_ID = "wv-arrow-up-right";

export function HoverArrow({ className }: { className: string }) {
  // `shrink-0` is not decoration. The lucide element carried width="24" height="24" ATTRIBUTES,
  // which gave it an intrinsic size; a bare <svg><use/></svg> has none, so inside the flex row of
  // a chip it was squeezed to 7×12 px instead of 12×12 (measured in the browser). The size-*
  // class alone does not prevent that — flex-shrink does.
  return (
    <svg className={`shrink-0 ${className}`} aria-hidden="true">
      <use href={`#${ARROW_UP_RIGHT_ID}`} />
    </svg>
  );
}
