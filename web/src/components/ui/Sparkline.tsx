"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BRAND } from "@/lib/colors";
import { cn } from "@/lib/cn";

interface Props {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  className?: string;
  strokeWidth?: number;
  /** Draw-in animation on mount (default true; auto-disabled for reduced motion). */
  animate?: boolean;
  /** Endpoint marker (default true). */
  dot?: boolean;
  /** Pulsing "live" ring on the endpoint — the real-time feel (default true). */
  live?: boolean;
  /** Crosshair scrubbing with a value tooltip on hover/drag (default false). */
  interactive?: boolean;
  /** Faint dashed reference line at the first value (default false). */
  baseline?: boolean;
  /** Formats the scrubbed value for the tooltip. Defaults to the raw number. */
  formatValue?: (n: number) => string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Smooth a polyline into a path with a Catmull-Rom → cubic-bézier conversion.
// `k` is the tension: small enough that the curve hugs the data (no wild
// overshoot) while rounding corners so the trend reads as a curve, not a zig-zag.
function smoothPath(pts: readonly (readonly [number, number])[]): string {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : "";
  if (pts.length === 2) {
    return `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)} L${pts[1][0].toFixed(2)},${pts[1][1].toFixed(2)}`;
  }
  const k = 0.16;
  const d: string[] = [`M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) * k;
    const c1y = p1[1] + (p2[1] - p0[1]) * k;
    const c2x = p2[0] - (p3[0] - p1[0]) * k;
    const c2y = p2[1] - (p3[1] - p1[1]) * k;
    d.push(
      `C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`,
    );
  }
  return d.join(" ");
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function Sparkline({
  values,
  width = 200,
  height = 56,
  color = BRAND,
  fill = true,
  className,
  strokeWidth = 2,
  animate = true,
  dot = true,
  live = true,
  interactive = false,
  baseline = false,
  formatValue,
}: Props) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  if (!values.length) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = strokeWidth + 2;
  const stepX = (width - pad * 2) / (values.length - 1 || 1);

  const pts = values.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - (v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  const line = smoothPath(pts);
  const last = pts[pts.length - 1];
  const area = `${line} L${last[0].toFixed(2)},${height} L${pts[0][0].toFixed(2)},${height} Z`;
  const id = `sp-${color.replace(/[^a-z0-9]/gi, "")}`;
  const animated = animate && !reduce;

  // Vertical scale is 1:1 (svg height === viewBox height), so a point's y in user
  // units equals pixels; x maps proportionally under the horizontal stretch.
  const leftPct = (i: number) => `${(pts[i][0] / width) * 100}%`;
  const topPx = (i: number) => `${pts[i][1]}px`;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    setHover(Math.round(frac * (values.length - 1)));
  }

  const showLive = dot && live && hover === null;
  const showEndDot = dot && hover === null;

  return (
    <div
      ref={wrapRef}
      className={cn("relative", interactive && "cursor-crosshair", className)}
      style={{ height, touchAction: interactive ? "pan-y" : undefined }}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="55%" stopColor={color} stopOpacity="0.10" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {baseline && (
          <line
            x1={pad}
            y1={pts[0][1]}
            x2={width - pad}
            y2={pts[0][1]}
            stroke={color}
            strokeOpacity={0.18}
            strokeWidth={1}
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {fill && (
          <motion.path
            d={area}
            fill={`url(#${id})`}
            initial={animated ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          />
        )}

        {/* Soft glow underlay — a fatter, faint blurred copy for a neon feel. */}
        <motion.path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth + 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          style={{ filter: "blur(3px)" }}
          initial={animated ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 0.5 }}
          transition={{ duration: 1.05, ease: EASE }}
        />

        <motion.path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={animated ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.05, ease: EASE }}
        />

        {hover !== null && (
          <line
            x1={pts[hover][0]}
            y1={0}
            x2={pts[hover][0]}
            y2={height}
            stroke={color}
            strokeOpacity={0.45}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>

      {/* Live endpoint: a solid dot plus an expanding "real-time" pulse ring. */}
      {showLive && !reduce && (
        <motion.span
          className="pointer-events-none absolute rounded-full"
          style={{ left: leftPct(values.length - 1), top: topPx(values.length - 1), translate: "-50% -50%", width: 14, height: 14, border: `2px solid ${color}` }}
          initial={{ scale: 0.45, opacity: 0.55 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ repeat: Infinity, duration: 1.9, ease: "easeOut" }}
        />
      )}
      {showEndDot && (
        <motion.span
          className="pointer-events-none absolute size-1.5 rounded-full"
          style={{ left: leftPct(values.length - 1), top: topPx(values.length - 1), translate: "-50% -50%", background: color, boxShadow: `0 0 0 3px ${color}33, 0 0 8px 1px ${color}` }}
          initial={animated ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: animated ? 0.95 : 0, duration: 0.4, ease: EASE }}
        />
      )}

      {/* Crosshair tracking dot + value tooltip while scrubbing. */}
      {hover !== null && (
        <>
          <span
            className="pointer-events-none absolute size-2 rounded-full ring-2 ring-[var(--surface,#0b1220)]"
            style={{ left: leftPct(hover), top: topPx(hover), translate: "-50% -50%", background: color, boxShadow: `0 0 8px 1px ${color}` }}
          />
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-lg border border-white/10 bg-[#0b1220]/90 px-2 py-0.5 text-[11px] font-semibold tabular-nums shadow-lg backdrop-blur"
            style={{ left: `${clamp((pts[hover][0] / width) * 100, 16, 84)}%`, top: topPx(hover), color }}
          >
            {formatValue ? formatValue(values[hover]) : values[hover]}
          </div>
        </>
      )}
    </div>
  );
}
