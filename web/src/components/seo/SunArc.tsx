"use client";

import { useEffect, useState } from "react";
import { minutesOfDayInZone } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { svgCoord } from "@/lib/svg-coord";

// Iteration 4 (modernised) — the live daylight arc. A flat, width-capped sunrise→sunset curve with
// a warm sky-fill beneath it, subtle hour ticks along the path, and the sun (or moon at night)
// riding it at the airport's REAL local time. The daylight DURATION sits at the crown; a small
// "now" time floats by the sun. Mount-gated so SSR and first paint match; ticks each minute. All
// labels arrive pre-formatted from the server (no i18n here).
export function SunArc({ sunriseMin, sunsetMin, tz, riseLabel, setLabel, daylightLabel }: {
  sunriseMin: number;
  sunsetMin: number;
  tz: string;
  riseLabel: string;
  setLabel: string;
  daylightLabel: string;
}) {
  const [nowMin, setNowMin] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNowMin(minutesOfDayInZone(Date.now(), tz));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [tz]);

  const W = 320, H = 104, cx = 160, base = 74, rx = 150, ry = 50;
  // Rounded: the hour ticks hydrate, and sin/cos differ in the last bit between Node and the
  // browser — the tick at FRA on 15.09.2026 logged a hydration mismatch (see svg-coord.ts).
  const at = (frac: number) => {
    const th = Math.PI * Math.min(1, Math.max(0, frac));
    return [svgCoord(cx - rx * Math.cos(th)), svgCoord(base - ry * Math.sin(th))];
  };
  const span = Math.max(1, sunsetMin - sunriseMin);
  const frac = nowMin == null ? null : (nowMin - sunriseMin) / span;
  const isDay = frac != null && frac >= 0 && frac <= 1;
  const [sx, sy] = at(frac == null ? 0.5 : Math.min(1, Math.max(0, frac)));
  const [x0, y0] = at(0);
  const [x1, y1] = at(1);
  const [, peakY] = at(0.5);

  // Hour ticks along the path (every whole hour of daylight).
  const ticks: Array<[number, number]> = [];
  const firstHour = Math.ceil(sunriseMin / 60);
  for (let m = firstHour * 60; m < sunsetMin; m += 60) {
    ticks.push(at((m - sunriseMin) / span) as [number, number]);
  }

  const nowLabel = nowMin == null ? "" : `${String(Math.floor(nowMin / 60)).padStart(2, "0")}:${String(nowMin % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto w-full max-w-md">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={daylightLabel}>
        <defs>
          <linearGradient id="sa-arc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={ACCENTS.mod} />
            <stop offset="50%" stopColor={ACCENTS.warn} />
            <stop offset="100%" stopColor={ACCENTS.hot} />
          </linearGradient>
          <linearGradient id="sa-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.warn} stopOpacity="0.22" />
            <stop offset="100%" stopColor={ACCENTS.warn} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="sa-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="45%" stopColor={ACCENTS.warn} />
            <stop offset="100%" stopColor={ACCENTS.hot} />
          </radialGradient>
        </defs>

        {/* warm daylight fill under the arc */}
        <path d={`M ${x0} ${base} A ${rx} ${ry} 0 0 1 ${x1} ${base} Z`} fill="url(#sa-fill)" />
        {/* horizon */}
        <line x1="8" y1={base} x2={W - 8} y2={base} stroke="var(--color-veil-strong)" strokeWidth="1" />
        {/* the daylight arc */}
        <path d={`M ${x0} ${y0} A ${rx} ${ry} 0 0 1 ${x1} ${y1}`} fill="none" stroke="url(#sa-arc)" strokeWidth="2.5" strokeLinecap="round" />
        {/* hour ticks */}
        {ticks.map(([tx, ty], i) => (
          <circle key={i} cx={tx} cy={ty} r="1.6" fill="var(--color-ink-dim)" />
        ))}
        {/* endpoints */}
        <circle cx={x0} cy={base} r="3" fill={ACCENTS.mod} />
        <circle cx={x1} cy={base} r="3" fill={ACCENTS.hot} />

        {/* daylight duration at the crown */}
        <text x={cx} y={peakY - 8} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-ink, #e8eefb)" className="tnum">{daylightLabel}</text>

        {/* sun (day) or moon (night) marker */}
        {nowMin != null && (
          isDay ? (
            <g suppressHydrationWarning>
              <circle cx={sx} cy={sy} r="12" fill={ACCENTS.warn} opacity="0.18" />
              <circle cx={sx} cy={sy} r="6.5" fill="url(#sa-sun)" style={{ filter: `drop-shadow(0 0 7px ${ACCENTS.warn})` }} />
              <text x={sx} y={sy - 15} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--color-ink-soft, #9fb0cf)" className="tnum">{nowLabel}</text>
            </g>
          ) : (
            <circle cx={frac != null && frac < 0 ? x0 : x1} cy={base + 8} r="4.5" fill="rgba(159,176,214,0.75)" suppressHydrationWarning />
          )
        )}

        {/* end labels */}
        <text x={x0} y={base + 14} textAnchor="middle" fontSize="9" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{riseLabel}</text>
        <text x={x1} y={base + 14} textAnchor="middle" fontSize="9" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{setLabel}</text>
      </svg>
    </div>
  );
}
