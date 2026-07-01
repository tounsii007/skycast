import { moonPhaseGeometry } from "@/lib/astro";

// Realistic moon that renders the ACTUAL illuminated phase (waxing/waning on the correct
// limb, crescent↔gibbous terminator), not an emoji. Pure SVG → server-rendered, no JS.
export function MoonVisual({ phase, className = "", craters = true }: { phase: number; className?: string; craters?: boolean }) {
  const R = 48;
  const { rx, outerSweep, innerSweep } = moonPhaseGeometry(phase, R);
  const lit = `M0 ${-R} A ${R} ${R} 0 0 ${outerSweep} 0 ${R} A ${Math.abs(rx).toFixed(2)} ${R} 0 0 ${innerSweep} 0 ${-R} Z`;
  const uid = `mn${Math.round(phase * 1e5)}`; // unique per distinct phase on the page

  return (
    <svg viewBox="-52 -52 104 104" className={className} role="img" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-lit`} cx="38%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e6ebf2" />
          <stop offset="100%" stopColor="#c2ccd9" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}><path d={lit} /></clipPath>
      </defs>
      {/* dark (unlit) disc with a faint earthshine rim */}
      <circle cx="0" cy="0" r={R} fill="#0c1524" stroke="rgba(148,163,184,0.18)" strokeWidth="1.5" />
      {/* illuminated area */}
      <path d={lit} fill={`url(#${uid}-lit)`} />
      {/* subtle maria/craters, clipped to the lit area so they only show where sunlit */}
      {craters && (
        <g clipPath={`url(#${uid}-clip)`} fill="#aab6c6" opacity="0.5">
          <circle cx="-15" cy="-12" r="8" />
          <circle cx="11" cy="7" r="10" />
          <circle cx="20" cy="-18" r="4.5" />
          <circle cx="-7" cy="20" r="6" />
          <circle cx="6" cy="-26" r="3.5" />
        </g>
      )}
    </svg>
  );
}
