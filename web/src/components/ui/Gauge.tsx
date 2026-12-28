"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { tint } from "@/lib/colors";
import { m as motion, useReducedMotion } from "framer-motion";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  value: number;
  max: number;
  color: string;
  size?: number;
  thickness?: number;
  label?: string;
  /** Optional rich center label (e.g. an animated <CountUp/>). Rendered in
   *  place of `label` visually; `label` is still used for the aria string. */
  labelNode?: ReactNode;
  sublabel?: string;
  sublabelBelow?: boolean;
  /** Accessible name for the gauge (e.g. "Fire weather"). Composed with the
   *  value/sublabel into the SVG's aria-label so screen readers get the data. */
  name?: string;
  /** Personalized hover/focus tooltip (header + value + qualitative sub +
   *  accent). When set the gauge surfaces its driving numbers on interaction. */
  tip?: TipContent;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Three-quarter circular gauge with a colored arc.
export function Gauge({
  value,
  max,
  color,
  size = 132,
  thickness = 10,
  label,
  labelNode,
  sublabel,
  sublabelBelow = false,
  name,
  tip,
}: Props) {
  const reduce = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);
  const openTip = () => {
    const el = wrapRef.current;
    if (!el) return;
    const rc = el.getBoundingClientRect();
    setAnchor({ x: rc.left + rc.width / 2, top: rc.top, bottom: rc.bottom });
  };
  const closeTip = () => setAnchor(null);
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const sweep = 270; // degrees of the open arc
  const start = 135; // start angle (bottom-left)
  const frac = Math.max(0, Math.min(1, value / max));

  const circ = 2 * Math.PI * r;
  const arcLen = (sweep / 360) * circ;
  const dash = `${arcLen} ${circ}`;
  const offset = arcLen * (1 - frac);

  // Per-instance gradient id (see Sparkline): a colour-derived id repeated on every page that drew
  // two gauges in the same hue.
  const id = `g-${useId().replace(/[^a-z0-9]/gi, "")}`;

  // Screen-reader label: "<name>: <label> <sublabel>" with the bits that exist.
  const ariaLabel = [name, [label, sublabel].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(": ");

  const meter = (
    <div
      ref={wrapRef}
      className={tip ? "relative inline-grid cursor-help place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/40" : "relative inline-grid place-items-center"}
      style={{ width: size, height: size }}
      tabIndex={tip ? 0 : undefined}
      onPointerEnter={tip ? openTip : undefined}
      onPointerLeave={tip ? closeTip : undefined}
      onFocus={tip ? openTip : undefined}
      onBlur={tip ? closeTip : undefined}
      onClick={tip ? () => (anchor ? closeTip() : openTip()) : undefined}
    >
      {tip && <ChartTip anchor={anchor} content={tip} reduced={reduce} />}
      <svg
        width={size}
        height={size}
        // A gauge is a meter, not an image: expose the value as a machine-readable
        // range so assistive tech announces "<name> <label>, N of MAX", and live
        // value changes are conveyed as such.
        role="meter"
        aria-label={ariaLabel || undefined}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <g transform={`rotate(${start} ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(148,168,214,0.26)"
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={dash}
          />
          <motion.circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={dash}
            // Sweep from empty (offset = full arc) to the value on mount, and
            // tween smoothly whenever the value changes thereafter.
            initial={reduce ? false : { strokeDashoffset: arcLen }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: EASE }}
            style={{ filter: `drop-shadow(0 0 5px ${tint(color, 40)})` }}
          />
        </g>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          {(labelNode ?? label) != null && (
            <div className="tnum text-3xl font-semibold leading-none text-ink">{labelNode ?? label}</div>
          )}
          {sublabel && !sublabelBelow && (
            // The sublabel sits BELOW the centre, where the ring's inner opening is a chord and
            // not the full diameter — at 104px with a 9px ring there are only ~78px of clear
            // space on that line. German "Ausgezeichnet" renders 83px at text-xs and crossed the
            // arc on every outdoor card; English "Excellent" fit, which is why it survived review.
            // Smaller type buys the margin (69px), and the width cap keeps a longer word in a
            // future language from reaching the arc again — it wraps instead of overlapping.
            <div
              className="mx-auto mt-1 text-[10px] font-medium leading-tight [overflow-wrap:anywhere]"
              style={{ color, maxWidth: Math.round(size * 0.7) }}
            >
              {sublabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (!sublabelBelow || !sublabel) return meter;
  return (
    <div className="flex min-w-0 max-w-full flex-col items-center">
      {meter}
      <p className="mt-1 text-center text-xs font-medium leading-snug [overflow-wrap:anywhere]" style={{ color }}>
        {sublabel}
      </p>
    </div>
  );
}
