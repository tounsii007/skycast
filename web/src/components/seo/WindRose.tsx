"use client";

import { m as motion, useReducedMotion } from "framer-motion";
import { ACCENTS } from "@/lib/colors";
import { svgCoord } from "@/lib/svg-coord";

// Iteration 2 — an animated wind compass for the airport-weather view. The needle points INTO the
// wind (meteorological "from" convention), springs to the current bearing on mount, and the hub
// shows the speed with gusts below. Client component (for the motion) but PURELY presentational:
// every label + the direction abbreviation arrive pre-localised as props from the server render,
// so there is no English SSR leak. Reduced-motion users get the final position with no animation.

const C = 100; // svg centre
const R = 88; // outer ring radius

export interface WindRoseProps {
  /** Meteorological wind FROM bearing, degrees. */
  deg: number;
  /** Pre-formatted speed + gusts (locale-formatted numbers) and the unit. */
  speedText: string;
  gustText: string | null;
  unit: string;
  /** Compass abbreviation for the bearing, e.g. "NW" (already computed server-side). */
  dirAbbr: string;
  calm: boolean;
  labels: { gusts: string; from: string; calm: string; n: string; e: string; s: string; w: string };
}

export function WindRose({ deg, speedText, gustText, unit, dirAbbr, calm, labels }: WindRoseProps) {
  const reduce = useReducedMotion() ?? false;
  const ticks = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const card = [
    { a: 0, t: labels.n },
    { a: 90, t: labels.e },
    { a: 180, t: labels.s },
    { a: 270, t: labels.w },
  ];
  // Point on the ring at a bearing (0° = up/North, clockwise), rounded so the SSR HTML and the
  // hydrating browser agree (lib/svg-coord).
  const pt = (bearing: number, r: number) => {
    const rad = ((bearing - 90) * Math.PI) / 180;
    return [svgCoord(C + r * Math.cos(rad)), svgCoord(C + r * Math.sin(rad))];
  };

  return (
    <div className="mx-auto w-full max-w-[240px]">
      <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label={`${labels.from} ${dirAbbr}, ${speedText} ${unit}`}>
        <defs>
          <radialGradient id="wr-hub" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="var(--color-veil-strong)" />
            <stop offset="100%" stopColor="var(--color-veil)" />
          </radialGradient>
        </defs>

        {/* outer ring */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-veil-strong)" strokeWidth="1.5" />
        <circle cx={C} cy={C} r={R - 14} fill="url(#wr-hub)" stroke="var(--color-veil-strong)" strokeWidth="1" />

        {/* tick marks — cardinals longer/brighter */}
        {ticks.map((a) => {
          const major = a % 90 === 0;
          const [x1, y1] = pt(a, R);
          const [x2, y2] = pt(a, R - (major ? 10 : 5));
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? "var(--color-ink-dim)" : "var(--color-veil-strong)"} strokeWidth={major ? 2 : 1} />;
        })}

        {/* cardinal letters */}
        {card.map(({ a, t }) => {
          const [x, y] = pt(a, R - 24);
          return (
            <text key={a} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="700"
              fill={a === 0 ? ACCENTS.bad : "var(--color-ink-soft, #9fb0cf)"}>{t}</text>
          );
        })}

        {/* the wind needle — points INTO the wind (toward the source bearing) */}
        {!calm && (
          <motion.g
            style={{ transformOrigin: `${C}px ${C}px` }}
            initial={reduce ? { rotate: deg, opacity: 0 } : { rotate: deg - 45, opacity: 0 }}
            animate={{ rotate: deg, opacity: 1 }}
            transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 90, damping: 14 }}
          >
            {/* head (toward source, up) + short opposite tail */}
            <polygon points={`${C},${C - 62} ${C - 8},${C - 42} ${C + 8},${C - 42}`} fill={ACCENTS.info} style={{ filter: `drop-shadow(0 0 5px ${ACCENTS.info})` }} />
            <rect x={C - 2} y={C - 44} width="4" height="46" rx="2" fill={ACCENTS.info} />
            <line x1={C} y1={C} x2={C} y2={C + 30} stroke="var(--color-ink-dim)" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        )}

        {/* centre hub with the speed */}
        <circle cx={C} cy={C} r="34" fill="rgba(6,12,24,0.72)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <text x={C} y={C - 4} textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="700" fill="var(--color-ink, #e8eefb)" className="tnum">{calm ? "—" : speedText}</text>
        <text x={C} y={C + 13} textAnchor="middle" dominantBaseline="central" fontSize="8.5" fill="var(--color-ink-dim, #6b7c9c)">{calm ? labels.calm : unit}</text>
      </svg>

      {/* readout under the dial */}
      <div className="mt-1 flex items-center justify-center gap-3 text-xs">
        {!calm && <span className="font-semibold text-ink">{labels.from} {dirAbbr}</span>}
        {gustText && (
          <span className="tnum text-ink-dim">{labels.gusts} {gustText} {unit}</span>
        )}
      </div>
    </div>
  );
}
