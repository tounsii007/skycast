"use client";

import { cn } from "@/lib/cn";

interface Props {
  /** 16 compass sectors, index 0 = N going clockwise (N, NNE, NE, …). */
  rose: { freq: number; speed: number }[];
  /** Maps a sector's mean speed to a petal colour (a wind-speed ramp). */
  colorFor: (speed: number) => string;
  size?: number;
  className?: string;
  /** Accessible summary (e.g. "Prevailing W, 18 km/h"). */
  label?: string;
}

const CARDINALS: Record<number, string> = { 0: "N", 4: "E", 8: "S", 12: "W" };

/**
 * A wind rose — 16 petals radiating from the centre, petal length = how often
 * the wind blew from that direction over the window, petal colour = the mean
 * speed from it. The suite's first genuinely DIRECTIONAL visualization (wind
 * direction was previously only ever a single arrow): it answers "which way and
 * how hard" at a glance. Pure SVG, no animation — compositor-free and
 * reduced-motion neutral.
 */
export function WindRose({ rose, colorFor, size = 132, className, label }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const pad = 14; // room for the N/E/S/W labels
  const maxR = size / 2 - pad;
  const maxFreq = Math.max(1, ...rose.map((r) => r.freq));
  const n = rose.length || 16;
  const step = 360 / n;

  // Compass bearing (0 = up/North, clockwise) → SVG point.
  const polar = (bearingDeg: number, r: number): [number, number] => {
    const a = (bearingDeg * Math.PI) / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={cn("overflow-visible", className)}
      role="img"
      aria-label={label}
    >
      {/* Concentric guide rings + cardinal spokes. */}
      {[0.34, 0.67, 1].map((f) => (
        <circle key={f} cx={cx} cy={cy} r={maxR * f} fill="none" stroke="rgba(148,168,214,0.14)" strokeWidth={1} />
      ))}
      {[0, 4, 8, 12].map((i) => {
        const [x, y] = polar(i * step, maxR);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(148,168,214,0.1)" strokeWidth={1} />;
      })}

      {/* Petals — one wedge per sector, length ∝ frequency, colour ∝ mean speed. */}
      {rose.map((r, i) => {
        if (r.freq <= 0) return null;
        const len = Math.max(2, (r.freq / maxFreq) * maxR);
        const bearing = i * step;
        const half = step * 0.42; // small gap between petals
        const [x0, y0] = polar(bearing - half, len);
        const [x1, y1] = polar(bearing + half, len);
        return (
          <path
            key={i}
            d={`M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${len.toFixed(2)},${len.toFixed(2)} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`}
            fill={colorFor(r.speed)}
            fillOpacity={0.85}
            stroke={colorFor(r.speed)}
            strokeWidth={0.75}
            strokeLinejoin="round"
          />
        );
      })}

      <circle cx={cx} cy={cy} r={2.4} fill="rgba(255,255,255,0.65)" />

      {/* Cardinal labels. */}
      {Object.entries(CARDINALS).map(([i, lbl]) => {
        const [x, y] = polar(Number(i) * step, maxR + 8);
        return (
          <text key={lbl} x={x} y={y + 3} textAnchor="middle" fontSize="9" fontWeight="600" fill="rgba(170,180,207,0.85)">
            {lbl}
          </text>
        );
      })}
    </svg>
  );
}
