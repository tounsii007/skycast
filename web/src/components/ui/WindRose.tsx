"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { TOOLTIP_BOX, TooltipCard, type TipContent } from "./chart-tooltip";

interface Props {
  /** 16 compass sectors, index 0 = N going clockwise (N, NNE, NE, …). */
  rose: { freq: number; speed: number }[];
  /** Maps a sector's mean speed to a petal colour (a wind-speed ramp). */
  colorFor: (speed: number) => string;
  size?: number;
  className?: string;
  /** Accessible summary (e.g. "Prevailing W, 18 km/h"). */
  label?: string;
  /** Per-sector hover tooltip content (direction · speed · frequency share).
   *  When provided, each petal becomes hoverable and reveals a personalized chip. */
  tip?: (i: number) => TipContent;
}

const CARDINALS: Record<number, string> = { 0: "N", 4: "E", 8: "S", 12: "W" };
const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * A wind rose — 16 petals radiating from the centre, petal length = how often
 * the wind blew from that direction over the window, petal colour = the mean
 * speed from it. The suite's first genuinely DIRECTIONAL visualization (wind
 * direction was previously only ever a single arrow): it answers "which way and
 * how hard" at a glance. Pure SVG; with `tip`, each petal reveals a personalized
 * hover chip (direction · speed · share). Idle state stays compositor-free.
 */
export function WindRose({ rose, colorFor, size = 132, className, label, tip }: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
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
    <div className={cn("relative inline-block", className)} style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="overflow-visible"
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
          const active = hover === i;
          const c = colorFor(r.speed);
          return (
            <path
              key={i}
              d={`M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${len.toFixed(2)},${len.toFixed(2)} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`}
              fill={c}
              fillOpacity={hover === null || active ? 0.85 : 0.4}
              stroke={c}
              strokeWidth={active ? 1.5 : 0.75}
              strokeLinejoin="round"
              style={tip ? { cursor: "pointer", filter: active ? `drop-shadow(0 0 5px ${c})` : undefined } : undefined}
              onPointerEnter={tip ? () => setHover(i) : undefined}
              onPointerLeave={tip ? () => setHover(null) : undefined}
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

      {/* Per-petal hover chip — positioned at the petal's tip, flipped to the
          opposite half so it never leaves the dial's bounds. */}
      {tip && (
        <AnimatePresence>
          {hover !== null && rose[hover] && rose[hover].freq > 0 && (() => {
            const len = Math.max(2, (rose[hover].freq / maxFreq) * maxR);
            const [px, py] = polar(hover * step, Math.min(maxR, len + 6));
            const below = py < size * 0.5; // upward petal → drop the chip below the tip
            return (
              <motion.div
                key="wr-tip"
                className={cn(TOOLTIP_BOX, "-translate-x-1/2", below ? "translate-y-2" : "-translate-y-[calc(100%+6px)]")}
                style={{ left: `${clamp((px / size) * 100, 16, 84)}%`, top: py }}
                initial={reduce ? false : { opacity: 0, y: below ? -4 : 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE }}
              >
                <TooltipCard content={tip(hover)} />
              </motion.div>
            );
          })()}
        </AnimatePresence>
      )}
    </div>
  );
}
