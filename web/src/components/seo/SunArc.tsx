"use client";

import { useEffect, useState } from "react";
import { minutesOfDayInZone } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";

// Iteration 4 (+ compacting) — the live daylight arc: a flat, elegant sunrise→sunset curve with the
// sun riding it at the airport's REAL local time (mount-gated so SSR and first paint match; ticks
// each minute). The SVG is WIDTH-CAPPED and centred (max-w-md) so it never balloons to full panel
// height on desktop — the viewBox aspect ratio (≈3.6:1) keeps it ~120–130 px tall at most and
// shrinks fluidly on narrow screens. Endpoint labels come pre-formatted from the server.
export function SunArc({ sunriseMin, sunsetMin, tz, riseLabel, setLabel }: {
  sunriseMin: number;
  sunsetMin: number;
  tz: string;
  riseLabel: string;
  setLabel: string;
}) {
  const [nowMin, setNowMin] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNowMin(minutesOfDayInZone(Date.now(), tz));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [tz]);

  // Flat, wide arc: peak sits well below the top so the whole thing is short.
  const W = 320, H = 88, cx = 160, base = 66, rx = 150, ry = 46;
  const at = (frac: number) => {
    const th = Math.PI * Math.min(1, Math.max(0, frac));
    return [cx - rx * Math.cos(th), base - ry * Math.sin(th)];
  };
  const span = Math.max(1, sunsetMin - sunriseMin);
  const frac = nowMin == null ? null : (nowMin - sunriseMin) / span;
  const isDay = frac != null && frac >= 0 && frac <= 1;
  const [sx, sy] = at(frac == null ? 0.5 : Math.min(1, Math.max(0, frac)));
  const [x0, y0] = at(0);
  const [x1, y1] = at(1);

  return (
    <div className="mx-auto w-full max-w-md">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="sa-arc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={ACCENTS.mod} stopOpacity="0.55" />
            <stop offset="50%" stopColor={ACCENTS.warn} />
            <stop offset="100%" stopColor={ACCENTS.hot} stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="sa-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.warn} stopOpacity="0.14" />
            <stop offset="100%" stopColor={ACCENTS.warn} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* soft daylight fill under the arc */}
        <path d={`M ${x0} ${base} A ${rx} ${ry} 0 0 1 ${x1} ${base} Z`} fill="url(#sa-fill)" />
        {/* horizon */}
        <line x1="10" y1={base} x2={W - 10} y2={base} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {/* the daylight arc */}
        <path d={`M ${x0} ${y0} A ${rx} ${ry} 0 0 1 ${x1} ${y1}`} fill="none" stroke="url(#sa-arc)" strokeWidth="2.5" strokeLinecap="round" />
        {/* endpoints */}
        <circle cx={x0} cy={base} r="2.5" fill={ACCENTS.mod} />
        <circle cx={x1} cy={base} r="2.5" fill={ACCENTS.hot} />
        {/* sun / moon marker */}
        {nowMin != null && (
          isDay ? (
            <g suppressHydrationWarning>
              <circle cx={sx} cy={sy} r="5.5" fill={ACCENTS.warn} style={{ filter: `drop-shadow(0 0 6px ${ACCENTS.warn})` }} />
              <circle cx={sx} cy={sy} r="8.5" fill="none" stroke={ACCENTS.warn} strokeOpacity="0.35" strokeWidth="1.25" />
            </g>
          ) : (
            <circle cx={frac != null && frac < 0 ? x0 : x1} cy={base + 7} r="4" fill="rgba(159,176,214,0.7)" suppressHydrationWarning />
          )
        )}
        {/* end labels */}
        <text x={x0} y={base + 13} textAnchor="middle" fontSize="8.5" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{riseLabel}</text>
        <text x={x1} y={base + 13} textAnchor="middle" fontSize="8.5" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{setLabel}</text>
      </svg>
    </div>
  );
}
