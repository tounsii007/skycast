"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, AlertTriangle } from "lucide-react";
import type { AirQuality } from "@/lib/types";
import { cn } from "@/lib/utils";

// Large AQI history chart with animated tabs (today/yesterday/7d/30d), a smooth
// gradient line and a glassmorphism hover tooltip. Pure SVG + pointer events —
// no Recharts (broken under React 19).
type TabKey = "today" | "yesterday" | "week" | "month";

const BAND = (v: number) =>
  v <= 50 ? "#22c55e" : v <= 100 ? "#84cc16" : v <= 150 ? "#facc15" : v <= 200 ? "#f97316" : v <= 300 ? "#ef4444" : "#8b5cf6";

// Catmull-Rom → cubic Bézier for a genuinely smooth line.
function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AQIChart({
  tabs,
  locale,
  tabLabels,
  levelWords,
  advices,
}: {
  tabs: AirQuality["aqiTabs"];
  locale: string;
  tabLabels: { today: string; yesterday: string; week: string; month: string };
  levelWords: { good: string; moderate: string; usg: string; unhealthy: string; veryUnhealthy: string; hazardous: string };
  advices: { good: string; sensitive: string };
}) {
  const ratingFor = (v: number) =>
    v <= 50 ? levelWords.good : v <= 100 ? levelWords.moderate : v <= 150 ? levelWords.usg
    : v <= 200 ? levelWords.unhealthy : v <= 300 ? levelWords.veryUnhealthy : levelWords.hazardous;
  const adviceFor = (v: number) => (v <= 50 ? advices.good : advices.sensitive);
  const [tab, setTab] = useState<TabKey>("today");
  const [hover, setHover] = useState<number | null>(null);
  // Like the mock: the tooltip is pinned to the CURRENT hour by default (today tab).
  const pinIndex = (k: TabKey, len: number) => (k === "today" ? Math.min(new Date().getHours(), len - 1) : len - 1);
  useEffect(() => { setHover(pinIndex("today", tabs.today.length)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const svgRef = useRef<SVGSVGElement>(null);

  const data = tabs[tab].filter((p) => p.x);
  const hourly = tab === "today" || tab === "yesterday";
  const W = 760, H = 320, PX = 46, PT = 20, PB = 34;
  const maxV = Math.max(100, ...data.map((p) => p.v)) * 1.08;
  const x = (i: number) => PX + (i * (W - 2 * PX)) / Math.max(1, data.length - 1);
  const y = (v: number) => PT + (1 - v / maxV) * (H - PT - PB);
  const pts = data.map((p, i) => ({ x: x(i), y: y(p.v) }));
  const line = useMemo(() => smoothPath(pts), [tab, data.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastColor = BAND(data[data.length - 1]?.v ?? 0);

  const xLabel = (p: { x: string }) =>
    hourly ? p.x.slice(11, 16) : new Date(p.x + "T12:00:00").toLocaleDateString(locale, { day: "numeric", month: "short" });

  const onMove = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const fx = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((fx - PX) / (W - 2 * PX)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const hv = hover != null ? data[hover] : null;

  return (
    <div>
      {/* animated tabs */}
      <div className="mb-3 flex gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1" role="tablist">
        {(["today", "yesterday", "week", "month"] as TabKey[]).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => { setTab(k); setHover(pinIndex(k, tabs[k].length)); }}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 sm:flex-none",
              tab === k ? "bg-primary text-white shadow-glow" : "text-ink-muted hover:text-ink"
            )}
          >
            {tabLabels[k]}
          </button>
        ))}
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(pinIndex(tab, data.length))}
          role="img"
          aria-label={tabLabels[tab]}
        >
          <defs>
            <linearGradient id="aqi-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lastColor} stopOpacity="0.30" />
              <stop offset="100%" stopColor={lastColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((g) => (
            <g key={g}>
              <line x1={PX} x2={W - PX} y1={y(maxV * g)} y2={y(maxV * g)} stroke="var(--chart-grid)" strokeWidth="1" />
              <text x={PX - 8} y={y(maxV * g) + 3} textAnchor="end" fontSize="11" className="fill-ink-muted">
                {Math.round(maxV * g)}
              </text>
            </g>
          ))}
          {pts.length > 1 && (
            <>
              <path d={`${line} L ${pts[pts.length - 1].x} ${y(0)} L ${pts[0].x} ${y(0)} Z`} fill="url(#aqi-area)" />
              <path d={line} fill="none" stroke={lastColor} strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
          {/* x labels (thinned) */}
          {data.map((p, i) => {
            const step = Math.ceil(data.length / 7);
            if (i % step !== 0 && i !== data.length - 1) return null;
            return (
              <text key={p.x} x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" className="fill-ink-muted">
                {xLabel(p)}
              </text>
            );
          })}
          {/* hover guide + active point */}
          {hover != null && hv && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={PT} y2={H - PB} stroke="rgb(var(--ink-muted) / 0.35)" strokeDasharray="3 4" />
              <circle cx={x(hover)} cy={y(hv.v)} r="9" fill={BAND(hv.v)} opacity="0.25" />
              <circle cx={x(hover)} cy={y(hv.v)} r="5" fill={BAND(hv.v)} stroke="var(--pt-stroke)" strokeWidth="2" />
            </>
          )}
        </svg>

        {/* glass tooltip — anchored to the active point (above it, flips below near the top) */}
        {hover != null && hv && (() => {
          const pointPct = (y(hv.v) / H) * 100;
          const above = pointPct > 40;
          return (
            <div
              className={cn(
                "pointer-events-none absolute z-20 w-48 -translate-x-1/2 rounded-xl border border-white/15 bg-[#0c182ae6] p-2.5 shadow-2xl backdrop-blur-xl transition-all duration-150",
                above ? "-translate-y-[calc(100%+12px)]" : "translate-y-3"
              )}
              // Center on the point but keep the 192 px (12 rem) box inside the container —
              // px-based clamp so it can't spill into a neighbouring column on narrow cards.
              style={{ left: `clamp(6rem, ${((x(hover) / W) * 100).toFixed(1)}%, calc(100% - 6rem))`, top: `${pointPct}%` }}
            >
              <div className="flex items-center justify-between text-xs text-[#cbd5e1]">
                <span>{xLabel(hv)}</span>
                <span className="flex items-center gap-1 font-semibold" style={{ color: BAND(hv.v) }}>
                  {hv.v <= 100 ? <Check className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />} {ratingFor(hv.v)}
                </span>
              </div>
              <div className="mt-0.5 text-lg font-bold tabular-nums text-white">AQI {hv.v}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#cbd5e1]">{adviceFor(hv.v)}</div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
