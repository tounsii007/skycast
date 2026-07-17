// The Weathervio brand glyph — a sun peeking from behind a cloud on the brand
// cyan→violet tile. This is the SAME mark as the favicon (src/app/icon.svg) and the
// PWA/Apple icons, redrawn on a 40-unit grid so it stays crisp at small sizes (the
// full favicon's thin rays turn muddy below ~48px). One source, used everywhere the
// wordmark appears (sidebar, mobile top bar), so the brand can never drift.
//
// `id` MUST be unique per instance so the gradient <defs> don't collide when two marks
// render on the same page (e.g. sidebar + a menu). Callers pass a stable id.
export function BrandMark({ id = "wv-mark", className }: { id?: string; className?: string }) {
  const bg = `${id}-bg`;
  const sun = `${id}-sun`;
  const earth = `${id}-earth`;
  const tile = `${id}-tile`;
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="Weathervio" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Matches the favicon (src/app/icon.svg): deep-blue radial sky, gold sun, blue
            Earth rim, white cloud — simplified for crispness at small sizes. */}
        <radialGradient id={bg} cx="0.5" cy="0.28" r="0.9">
          <stop offset="0" stopColor="#2f74d6" />
          <stop offset="0.45" stopColor="#123a74" />
          <stop offset="1" stopColor="#07152f" />
        </radialGradient>
        <radialGradient id={sun} cx="0.45" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#ffefb3" />
          <stop offset="0.5" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#ff9c2b" />
        </radialGradient>
        <radialGradient id={earth} cx="0.5" cy="0.12" r="1.05">
          <stop offset="0" stopColor="#43a6ff" />
          <stop offset="0.55" stopColor="#1663b8" />
          <stop offset="1" stopColor="#0a2f66" />
        </radialGradient>
        <clipPath id={tile}><rect x="1" y="1" width="38" height="38" rx="11" /></clipPath>
      </defs>
      <g clipPath={`url(#${tile})`}>
        {/* Deep-blue sky tile */}
        <rect x="1" y="1" width="38" height="38" fill={`url(#${bg})`} />
        {/* Sun — disc upper-left, peeking behind the cloud */}
        <circle cx="16.2" cy="15.5" r="6.4" fill={`url(#${sun})`} />
        {/* Earth — sphere rising from the bottom, bright atmosphere rim */}
        <circle cx="20" cy="46" r="23" fill={`url(#${earth})`} />
        <circle cx="20" cy="46" r="23" fill="none" stroke="#9fe4ff" strokeWidth="0.6" strokeOpacity="0.85" />
        {/* Cloud — overlapping lobes + flat base, in front of the sun */}
        <g fill="#ffffff">
          <circle cx="16.5" cy="23.2" r="4.2" />
          <circle cx="22" cy="21" r="5.4" />
          <circle cx="27.2" cy="23.5" r="3.9" />
          <rect x="13.5" y="23.4" width="15" height="5" rx="2.5" />
        </g>
      </g>
    </svg>
  );
}
