"use client";
import { useEffect, useRef, useState } from "react";

// Premium semicircular AQI gauge: six equal 30°-band segments (US-EPA colors)
// built from many small colored ticks, a glowing value marker and a count-up
// number. Pure SVG + rAF — no chart library (Recharts is broken under React 19).
const BANDS = [
  { to: 50, c: "#22c55e" },
  { to: 100, c: "#84cc16" },
  { to: 150, c: "#facc15" },
  { to: 200, c: "#f97316" },
  { to: 300, c: "#ef4444" },
  { to: 500, c: "#8b5cf6" },
];

// AQI → 0..1 sweep with equal visual width per band (like the sidebar scale).
function frac(aqi: number): number {
  const v = Math.max(0, Math.min(500, aqi));
  let prev = 0;
  for (let i = 0; i < BANDS.length; i++) {
    if (v <= BANDS[i].to) return (i + (v - prev) / (BANDS[i].to - prev)) / BANDS.length;
    prev = BANDS[i].to;
  }
  return 1;
}
const colorAt = (f: number) => BANDS[Math.min(BANDS.length - 1, Math.floor(f * BANDS.length))].c;

export function AQIGauge({ aqi, label, color }: { aqi: number; label: string; color: string }) {
  const target = Math.round(aqi);
  const [shown, setShown] = useState(0);
  const raf = useRef<number>(0);
  useEffect(() => {
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setShown(Math.round(target * (1 - Math.pow(1 - p, 3)))); // ease-out cubic
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);

  const C = 110, CY = 112, R = 86;
  const SWEEP = 250, START = 90 + SWEEP / 2; // open at the bottom, like the mock
  const f = frac(aqi);
  const N = 84; // ticks
  const pos = (fr: number) => {
    const a = ((START - fr * SWEEP) * Math.PI) / 180;
    return { x: +(C + R * Math.cos(a)).toFixed(2), y: +(CY - R * Math.sin(a)).toFixed(2) };
  };
  const marker = pos(f);

  return (
    <div className="relative mx-auto w-full max-w-[280px]" role="img" aria-label={`${label}: ${target} AQI`}>
      <svg viewBox="0 0 220 190" className="w-full">
        {Array.from({ length: N }, (_, i) => {
          const fr = (i + 0.5) / N;
          const lit = fr <= f;
          const a = ((START - fr * SWEEP) * Math.PI) / 180;
          // toFixed: identical string on server & client (raw doubles differ in the last digit → hydration mismatch)
          const x1 = (C + (R - 8) * Math.cos(a)).toFixed(2), y1 = (CY - (R - 8) * Math.sin(a)).toFixed(2);
          const x2 = (C + (R + 8) * Math.cos(a)).toFixed(2), y2 = (CY - (R + 8) * Math.sin(a)).toFixed(2);
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={lit ? colorAt(fr) : "var(--seg-off)"}
              strokeWidth={4.2}
              strokeLinecap="round"
              style={lit ? { filter: `drop-shadow(0 0 3px ${colorAt(fr)}66)` } : undefined}
            />
          );
        })}
        {/* value marker (soft pulse) */}
        <circle cx={marker.x} cy={marker.y} r={9.5} fill={color} opacity={0.25} className="gauge-pulse" style={{ transformOrigin: `${marker.x}px ${marker.y}px` }} />
        <circle cx={marker.x} cy={marker.y} r={5} fill={color} stroke="var(--pt-stroke)" strokeWidth={2} />
        {/* endpoints */}
        <text x={(C + (R + 2) * Math.cos(((START) * Math.PI) / 180)).toFixed(1)} y={(CY - (R + 2) * Math.sin((START * Math.PI) / 180) + 16).toFixed(1)} textAnchor="middle" fontSize={8.5} className="fill-ink-muted">0</text>
        <text x={(C + (R + 2) * Math.cos(((START - SWEEP) * Math.PI) / 180)).toFixed(1)} y={(CY - (R + 2) * Math.sin(((START - SWEEP) * Math.PI) / 180) + 16).toFixed(1)} textAnchor="middle" fontSize={8.5} className="fill-ink-muted">500</text>
      </svg>
      <div className="pointer-events-none absolute inset-x-0 top-[38%] text-center">
        <div className="text-5xl font-bold tabular-nums tracking-tight text-ink" style={{ textShadow: `0 0 26px ${color}55` }}>
          {shown}
        </div>
        <div className="text-xl font-semibold leading-tight" style={{ color }}>{label}</div>
        <div className="mt-0.5 cursor-help text-[11px] text-ink-muted" data-tooltip="US EPA Air Quality Index (0–500)">AQI (US)</div>
      </div>
    </div>
  );
}
