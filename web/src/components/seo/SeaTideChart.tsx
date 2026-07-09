"use client";

import { useId } from "react";
import { ACCENTS } from "@/lib/colors";

export interface SeaTideHour {
  label: string; // "14:00"
  hour: number; // 0-23 (for tick logic)
  seaTemp: number | null; // °C
  tide: number | null; // m vs MSL
}

/** Catmull-Rom → cubic-bézier smooth path through the points. */
function smooth(pts: Array<{ x: number; y: number }>): string {
  if (pts.length < 2) return pts.length ? `M ${pts[0].x},${pts[0].y}` : "";
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

/**
 * Two stacked 24-hour curves for the /beach page: sea-surface temperature (top) and
 * the tide (bottom, with high/low-water markers). Pure SVG; the lines draw in on mount
 * via a CSS dash animation (respects prefers-reduced-motion). `nowIndex` marks the
 * current hour. If every tide value is null (no tidal model at that coast) the tide
 * panel is omitted by the caller.
 */
export interface SeaTideLabels { seaTemp: string; tide: string; range: string; high: string; low: string }
const EN_LABELS: SeaTideLabels = { seaTemp: "Sea temperature", tide: "Tide", range: "range {x} m", high: "High", low: "Low" };

export function SeaTideChart({ hours, nowIndex, showTide, labels = EN_LABELS }: { hours: SeaTideHour[]; nowIndex: number; showTide: boolean; labels?: SeaTideLabels }) {
  const uid = useId().replace(/[:]/g, "");
  const W = 720;
  const H = 92;
  const PAD = 12;
  const n = hours.length;
  if (n < 2) return null;
  const x = (i: number) => PAD + (i / (n - 1)) * (W - 2 * PAD);

  const temps = hours.map((h) => h.seaTemp).filter((v): v is number => v != null);
  const tMin = temps.length ? Math.min(...temps) : 0;
  const tMax = temps.length ? Math.max(...temps) : 1;
  const tSpan = Math.max(0.5, tMax - tMin);
  const tY = (v: number) => PAD + (1 - (v - tMin) / tSpan) * (H - 2 * PAD);
  const tempPts = hours.map((h, i) => (h.seaTemp != null ? { x: x(i), y: tY(h.seaTemp) } : null)).filter((p): p is { x: number; y: number } => p != null);
  const tempLine = smooth(tempPts);
  const tempArea = tempPts.length ? `${tempLine} L ${tempPts[tempPts.length - 1].x},${H} L ${tempPts[0].x},${H} Z` : "";

  const tides = hours.map((h) => h.tide).filter((v): v is number => v != null);
  const dMin = tides.length ? Math.min(...tides) : 0;
  const dMax = tides.length ? Math.max(...tides) : 1;
  const dSpan = Math.max(0.05, dMax - dMin);
  const dY = (v: number) => PAD + (1 - (v - dMin) / dSpan) * (H - 2 * PAD);
  const tidePts = hours.map((h, i) => (h.tide != null ? { x: x(i), y: dY(h.tide) } : null)).filter((p): p is { x: number; y: number } => p != null);
  const tideLine = smooth(tidePts);
  const tideArea = tidePts.length ? `${tideLine} L ${tidePts[tidePts.length - 1].x},${H} L ${tidePts[0].x},${H} Z` : "";

  // High/low water = local extrema of the tide series.
  const extrema: Array<{ i: number; type: "high" | "low"; v: number }> = [];
  for (let i = 1; i < n - 1; i++) {
    const a = hours[i - 1].tide;
    const b = hours[i].tide;
    const c = hours[i + 1].tide;
    if (a == null || b == null || c == null) continue;
    if (b >= a && b > c) extrema.push({ i, type: "high", v: b });
    else if (b <= a && b < c) extrema.push({ i, type: "low", v: b });
  }

  const ticks = hours.map((h, i) => ({ i, h })).filter(({ h }) => h.hour % 6 === 0);

  return (
    <div className="w-full">
      <style>{`
        @keyframes stcdraw { to { stroke-dashoffset: 0; } }
        @keyframes stcfade { to { opacity: 1; } }
        .stc-line-${uid} { stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: stcdraw 1.6s ease-out forwards; }
        .stc-area-${uid} { opacity: 0; animation: stcfade 1.1s ease-out .3s forwards; }
        @media (prefers-reduced-motion: reduce) { .stc-line-${uid} { animation: none; stroke-dashoffset: 0; } .stc-area-${uid} { animation: none; opacity: 1; } }
      `}</style>

      {/* Sea temperature */}
      <div className="mb-1 flex items-center justify-between text-[11px] text-ink-dim tnum">
        <span className="font-medium text-ink-soft">{labels.seaTemp}</span>
        <span>{Math.round(tMin)}°–{Math.round(tMax)}°C</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full" role="img" aria-label="Hourly sea temperature">
        <defs>
          <linearGradient id={`stcT${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56b4e9" stopOpacity="0.35" />
            <stop offset="1" stopColor="#56b4e9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className={`stc-area-${uid}`} d={tempArea} fill={`url(#stcT${uid})`} />
        <path className={`stc-line-${uid}`} d={tempLine} fill="none" stroke="#56b4e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {nowIndex >= 0 && hours[nowIndex]?.seaTemp != null && (
          <circle cx={x(nowIndex)} cy={tY(hours[nowIndex].seaTemp as number)} r="3.5" fill="#56b4e9" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        )}
      </svg>

      {showTide && (
        <>
          <div className="mb-1 mt-3 flex items-center justify-between text-[11px] text-ink-dim tnum">
            <span className="font-medium text-ink-soft">{labels.tide}</span>
            <span>{labels.range.replace("{x}", (dMax - dMin).toFixed(1))}</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full" role="img" aria-label="Hourly tide">
            <defs>
              <linearGradient id={`stcD${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={ACCENTS.info} stopOpacity="0.4" />
                <stop offset="1" stopColor={ACCENTS.info} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className={`stc-area-${uid}`} d={tideArea} fill={`url(#stcD${uid})`} />
            <path className={`stc-line-${uid}`} d={tideLine} fill="none" stroke={ACCENTS.info} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {extrema.map((e, k) => (
              <circle key={k} cx={x(e.i)} cy={dY(e.v)} r="3" fill={e.type === "high" ? ACCENTS.good : ACCENTS.mod} stroke="#0b1220" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </>
      )}

      {/* shared hour axis */}
      <div className="relative mt-1 h-4">
        {ticks.map(({ i, h }) => (
          <span key={i} className="absolute -translate-x-1/2 text-[10px] text-ink-dim tnum" style={{ left: `${(i / (n - 1)) * 100}%` }}>{h.label}</span>
        ))}
      </div>

      {showTide && extrema.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-dim tnum">
          {extrema.slice(0, 4).map((e, k) => (
            <span key={k} className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full" style={{ background: e.type === "high" ? ACCENTS.good : ACCENTS.mod }} />
              {e.type === "high" ? labels.high : labels.low} {hours[e.i].label} · {e.v > 0 ? "+" : ""}{e.v.toFixed(1)} m
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
