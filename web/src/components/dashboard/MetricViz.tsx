"use client";

/**
 * Compact per-metric visualizations for the home weather cards — each metric gets
 * its own visual personality (compass, ring, scale) so a card is recognisable even
 * with the value removed. Tiny, dependency-free inline SVG/CSS; reduced-motion safe
 * (CSS transitions only, no JS loops).
 */

/** Wind compass: a dial with N tick + an arrow pointing FROM the wind's bearing. */
export function CompassDial({ dir, color, size = 38 }: { dir: number; color: string; size?: number }) {
  // Keep the actual bearing visible in both the server and browser render.
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      {/* Theme-aware instrument lines (veil-strong = white in dark, dark-blue veil in light)
          so the dial/marker stay visible on the light glass, not just the dark. */}
      <circle cx="20" cy="20" r="17" fill="none" stroke="var(--color-veil-strong)" strokeWidth="1.4" />
      {/* N marker */}
      <circle cx="20" cy="4.5" r="1.3" fill="var(--color-ink-dim)" />
      <g
        style={{ transform: `rotate(${dir}deg)`, transformOrigin: "20px 20px" }}
      >
        <path d="M20 8 L24.5 24 L20 20 L15.5 24 Z" fill={color} />
      </g>
    </svg>
  );
}

/** Circular progress ring (humidity, cloud) — arc grows from the top, clockwise. */
export function RingGauge({ value, max, color, size = 38, label }: { value: number; max: number; color: string; size?: number; label?: string }) {
  const r = 15;
  const circ = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / max));
  const offset = circ * (1 - frac);
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="-rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="var(--color-veil-strong)" strokeWidth="3.5" />
        <circle
          cx="20" cy="20" r={r} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
        />
      </svg>
      {label != null && <span className="absolute text-[10px] font-semibold text-ink-soft">{label}</span>}
    </span>
  );
}

/** Horizontal scale with a marker — single-colour fill (cloud, visibility) or a
 *  fixed gradient track (UV risk ramp). */
export function ScaleBar({ frac, color, gradient }: { frac: number; color: string; gradient?: string }) {
  const f = Math.max(0, Math.min(1, frac));
  return (
    <div
      className="relative mt-2 h-1.5 w-full overflow-visible rounded-full"
      style={{ background: gradient ?? "rgba(255,255,255,0.09)" }}
      aria-hidden="true"
    >
      {!gradient && (
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${f * 100}%`, background: color }}
        />
      )}
      <span
        className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          left: `${f * 100}%`,
          background: gradient ? "#fff" : color,
          boxShadow: `0 0 0 2px rgba(6,9,20,0.7), 0 0 8px ${color}`,
        }}
      />
    </div>
  );
}

/** The WHO UV-risk ramp as a CSS gradient (green→yellow→orange→red→violet). */
export const UV_GRADIENT =
  "linear-gradient(90deg, #38e08a 0%, #ffd24c 27%, #ff9f43 55%, #ff5d6c 73%, #b06cff 100%)";
