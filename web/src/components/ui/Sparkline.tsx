"use client";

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
  /** Glowing marker at the latest point (default true). */
  dot?: boolean;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Smooth a polyline into a path with a Catmull-Rom → cubic-bézier conversion.
// `k` is the tension: small enough that the curve stays close to the data (no
// wild overshoot) while rounding the corners so the trend reads as a curve, not
// a zig-zag. Endpoints reuse their neighbour as the phantom control point.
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
}: Props) {
  const reduce = useReducedMotion();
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
  // Vertical scale is 1:1 (svg height === viewBox height), so the y in user
  // units equals pixels — the dot sits exactly on the curve's end.
  const dotLeft = `${(last[0] / width) * 100}%`;
  const dotTop = `${last[1]}px`;

  return (
    <div className={cn("relative", className)} style={{ height }}>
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

        {fill && (
          <motion.path
            d={area}
            fill={`url(#${id})`}
            initial={animated ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          />
        )}

        {/* Soft glow underlay — a fatter, faint copy of the line for a neon feel. */}
        <motion.path
          d={line}
          fill="none"
          stroke={color}
          strokeOpacity={0.35}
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
      </svg>

      {dot && (
        <motion.span
          className="pointer-events-none absolute size-1.5 rounded-full"
          style={{
            left: dotLeft,
            top: dotTop,
            translate: "-50% -50%",
            background: color,
            boxShadow: `0 0 0 3px ${color}33, 0 0 8px 1px ${color}`,
          }}
          initial={animated ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: animated ? 0.95 : 0, duration: 0.4, ease: EASE }}
        />
      )}
    </div>
  );
}
