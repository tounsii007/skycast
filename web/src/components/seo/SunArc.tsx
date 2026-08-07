"use client";

import { useEffect, useState } from "react";
import { minutesOfDayInZone } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";

// Iteration 4 — the live daylight arc: a sunrise→sunset curve with the sun riding along it at the
// airport's REAL local time (mount-gated so SSR and first paint match; ticks each minute). Night is
// shown by parking a moon-ish marker below the horizon. Purely presentational; endpoint labels come
// pre-formatted from the server. Reduced-motion is irrelevant here (position, not animation).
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

  // Arc geometry: left end = sunrise, right end = sunset, peak in the middle.
  const W = 240, H = 96, cx = 120, base = 84, rx = 104, ry = 66;
  const at = (frac: number) => {
    const th = Math.PI * Math.min(1, Math.max(0, frac));
    return [cx - rx * Math.cos(th), base - ry * Math.sin(th)];
  };
  const span = Math.max(1, sunsetMin - sunriseMin);
  const frac = nowMin == null ? null : (nowMin - sunriseMin) / span;
  const isDay = frac != null && frac >= 0 && frac <= 1;
  const [sx, sy] = at(frac == null ? 0.5 : Math.min(1, Math.max(0, frac)));

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="sa-arc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={ACCENTS.mod} stopOpacity="0.5" />
            <stop offset="50%" stopColor={ACCENTS.warn} />
            <stop offset="100%" stopColor={ACCENTS.hot} stopOpacity="0.5" />
          </linearGradient>
        </defs>
        {/* horizon */}
        <line x1="8" y1={base} x2={W - 8} y2={base} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {/* the daylight arc */}
        <path d={`M ${at(0)[0]} ${at(0)[1]} A ${rx} ${ry} 0 0 1 ${at(1)[0]} ${at(1)[1]}`} fill="none" stroke="url(#sa-arc)" strokeWidth="2.5" strokeLinecap="round" />
        {/* endpoints */}
        <circle cx={at(0)[0]} cy={base} r="3" fill={ACCENTS.mod} />
        <circle cx={at(1)[0]} cy={base} r="3" fill={ACCENTS.hot} />
        {/* the sun / moon marker */}
        {nowMin != null && (
          isDay ? (
            <g suppressHydrationWarning>
              <circle cx={sx} cy={sy} r="7" fill={ACCENTS.warn} style={{ filter: `drop-shadow(0 0 8px ${ACCENTS.warn})` }} />
              <circle cx={sx} cy={sy} r="11" fill="none" stroke={ACCENTS.warn} strokeOpacity="0.35" strokeWidth="1.5" />
            </g>
          ) : (
            <circle cx={frac != null && frac < 0 ? at(0)[0] : at(1)[0]} cy={base + 8} r="5" fill="rgba(159,176,214,0.7)" suppressHydrationWarning />
          )
        )}
        {/* end labels */}
        <text x={at(0)[0]} y={base + 12} textAnchor="middle" fontSize="9" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{riseLabel}</text>
        <text x={at(1)[0]} y={base + 12} textAnchor="middle" fontSize="9" fill="var(--color-ink-dim, #6b7c9c)" className="tnum">{setLabel}</text>
      </svg>
    </div>
  );
}
