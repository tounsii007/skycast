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
  const sheen = `${id}-sheen`;
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="Weathervio" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={bg} x1="4" y1="3" x2="36" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4cc9ff" />
          <stop offset="0.55" stopColor="#5aa6ff" />
          <stop offset="1" stopColor="#8b7bff" />
        </linearGradient>
        <radialGradient id={sheen} cx="0.3" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.65" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* App tile */}
      <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${bg})`} />
      <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${sheen})`} />
      {/* Sun: disc + short rays, upper-left, peeking behind the cloud */}
      <g stroke="#ffe39a" strokeWidth="2.1" strokeLinecap="round">
        <line x1="15" y1="7.5" x2="15" y2="10" />
        <line x1="9.6" y1="9.6" x2="11.4" y2="11.4" />
        <line x1="7.3" y1="15" x2="9.8" y2="15" />
        <line x1="20.4" y1="9.6" x2="18.6" y2="11.4" />
      </g>
      <circle cx="15" cy="15" r="5.1" fill="#ffd567" />
      {/* Cloud: overlapping lobes + flat base read as one solid shape */}
      <g fill="#ffffff">
        <circle cx="16.5" cy="24.5" r="4.2" />
        <circle cx="22" cy="22.3" r="5.4" />
        <circle cx="27.2" cy="24.8" r="3.9" />
        <rect x="13.5" y="25" width="15" height="5" rx="2.5" />
      </g>
    </svg>
  );
}
