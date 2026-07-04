// Single source of truth for the WetterGetter app icon artwork: a modern, flat tropical
// beach scene — sun, ocean, sand and a Hawaii palm — on a rounded tile. Returns a
// self-contained SVG string used by the favicon route (/icon.svg), the PNG app icons
// (brand-icon.tsx, rasterized by Satori/resvg) and the in-app brand mark. All shapes are
// clipped to a rounded rect so the tile reads cleanly at any size (16 px favicon → 512 px).
export function brandSvg(size?: number): string {
  const dim = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${dim}>
  <defs>
    <linearGradient id="wg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#bae6fd"/></linearGradient>
    <linearGradient id="wg-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0ea5b7"/><stop offset="1" stop-color="#0e7f9c"/></linearGradient>
    <linearGradient id="wg-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde9be"/><stop offset="1" stop-color="#f4cf88"/></linearGradient>
    <linearGradient id="wg-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff08a"/><stop offset="1" stop-color="#ffc531"/></linearGradient>
    <linearGradient id="wg-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/></linearGradient>
    <clipPath id="wg-clip"><rect width="64" height="64" rx="15"/></clipPath>
  </defs>
  <g clip-path="url(#wg-clip)">
    <rect width="64" height="64" fill="url(#wg-sky)"/>
    <circle cx="46" cy="18" r="10.5" fill="#fde047" opacity="0.35"/>
    <circle cx="46" cy="18" r="8" fill="url(#wg-sun)"/>
    <rect y="39" width="64" height="11" fill="url(#wg-sea)"/>
    <path d="M0 44.5q5-2.5 10 0t10 0 10 0 10 0 10 0 10 0" fill="none" stroke="#e6faff" stroke-width="1.1" opacity="0.45"/>
    <path d="M0 47Q16 43 32 46 48 49 64 45L64 64 0 64Z" fill="url(#wg-sand)"/>
    <path d="M20 50C18.5 41 18.5 33 24 26" fill="none" stroke="#a5713e" stroke-width="3.2" stroke-linecap="round"/>
    <g fill="none" stroke="url(#wg-leaf)" stroke-width="3" stroke-linecap="round">
      <path d="M24 26C15 22 10 23 6 27"/>
      <path d="M24 26C16 18 12 15 8 14"/>
      <path d="M24 26C24 16 22.5 11.5 20.5 8.5"/>
      <path d="M24 26C32 16.5 37 15 42 16.5"/>
      <path d="M24 26C32 21 38 22.5 43 27"/>
    </g>
    <circle cx="22.4" cy="28.6" r="1.7" fill="#6b4423"/>
    <circle cx="25.9" cy="28.6" r="1.7" fill="#6b4423"/>
  </g>
</svg>`;
}
