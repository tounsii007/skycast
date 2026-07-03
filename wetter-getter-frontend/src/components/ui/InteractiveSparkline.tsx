"use client";
import { useRef, useState } from "react";
import { pointIndex } from "@/lib/chart";

// Area sparkline with a modern hover tooltip on every point: a guide line, a highlighted
// dot and a floating card showing that point's label + value. Pure SVG + one client
// component (no chart lib). Touch-friendly.
export function InteractiveSparkline({
  values, labels, color = "#22c55e", height = 150, unit = "", suffix,
}: {
  values: number[]; labels: string[]; color?: string; height?: number; unit?: string; suffix?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const W = 600, H = 160, pad = 16;
  if (!values || values.length < 2) return <div style={{ height }} />;
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const stepX = W / (values.length - 1);
  const pts = values.map((v, i) => [i * stepX, pad + (1 - (v - min) / span) * (H - 2 * pad)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const gid = `isp-${color.replace(/[^a-z0-9]/gi, "")}`;

  function locate(clientX: number) {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    setActive(pointIndex((clientX - r.left) / r.width, values.length));
  }

  const ax = active != null ? pts[active][0] : 0;
  const ay = active != null ? pts[active][1] : 0;
  const leftPct = (ax / W) * 100;
  const topPct = (ay / H) * 100;

  return (
    <div
      ref={wrap}
      className="relative touch-none"
      style={{ height }}
      onMouseMove={(e) => locate(e.clientX)}
      onMouseLeave={() => setActive(null)}
      onTouchStart={(e) => locate(e.touches[0].clientX)}
      onTouchMove={(e) => locate(e.touches[0].clientX)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={height} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {active != null && (
          <>
            <line x1={ax} y1={0} x2={ax} y2={H} stroke="rgb(var(--ink-muted) / 0.5)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            <circle cx={ax} cy={ay} r={4} fill={color} stroke="#0b1628" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {active != null && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-white/15 bg-base-900/90 px-2.5 py-1.5 text-center shadow-glass backdrop-blur-md"
          style={{ left: `${Math.max(8, Math.min(92, leftPct))}%`, top: `${topPct}%`, marginTop: -10 }}
        >
          <div className="text-[10px] text-ink-muted">{labels[active]}</div>
          <div className="text-sm font-bold text-ink">{values[active]}{unit}</div>
          {suffix && <div className="text-[10px] font-medium" style={{ color }}>{suffix}</div>}
        </div>
      )}
    </div>
  );
}
