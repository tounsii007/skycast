"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { area as d3area, curveMonotoneX, line as d3line } from "d3-shape";
import { BRAND, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  values: number[];
  /** Fallback width (px) used for the very first paint before the element is
   *  measured. The real width comes from a ResizeObserver, so the curve always
   *  renders at a 1:1 viewBox (no horizontal stretch). */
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
  /** Wall-clock labels parallel to `values` (e.g. "14:00"). When supplied, the
   *  scrub tooltip shows the hovered point's time next to its value. */
  times?: string[];
  /** Faint dashed reference line at the first value (default false). */
  baseline?: boolean;
  /** A shaded reference band between two y-values (e.g. an optimal range), drawn
   *  behind the curve so "is this in the good zone?" reads at a glance. */
  band?: { from: number; to: number; color?: string };
  /** A straight reference line across the full width (e.g. an OLS trend line),
   *  given as its y-values at the first and last x. Drawn on top, dashed, using
   *  the same y-scale as the series so it reads as "the fitted trend". */
  overlayLine?: { from: number; to: number; color?: string };
  /** A SECOND data series drawn over the first on its OWN y-scale (so two
   *  differently-scaled renewables read by shape). On scrub it gets its own
   *  crosshair dot, and the `tip` callback can surface both values at the hovered
   *  index — i.e. one tooltip covering BOTH lines. */
  overlaySeries?: { values: number[]; color: string };
  /** Anchor the y-axis at 0 so curve height reflects absolute magnitude (default
   *  false). Use for non-negative metrics so a flat-low series doesn't get
   *  stretched to fill the height and exaggerate tiny fluctuations. */
  zeroBaseline?: boolean;
  /** Formats the scrubbed value for the tooltip. Defaults to the raw number. */
  formatValue?: (n: number) => string;
  /** Personalized tooltip content per point (header + value + qualitative sub +
   *  accent). Overrides the default time/value chip. */
  tip?: (i: number) => TipContent;
  /** Accessible name; when set (with `interactive`) the curve becomes a
   *  focusable role="img" scrubbable with the arrow keys. */
  ariaLabel?: string;
  /** Always-visible markers on the series' lowest and highest point, each with its value
   *  written next to it — so the range reads without hovering. Opt-in: the plot reserves a
   *  label band above and below the curve only when this is set, so every other chart keeps
   *  its exact current shape. Pass the ALREADY-LOCALIZED short words ("Max." / "Min.",
   *  "最高" / "最低" …); the component adds no text of its own. */
  extremes?: {
    format: (n: number) => string;
    highLabel?: string;
    lowLabel?: string;
    highColor?: string;
    lowColor?: string;
  };
}

/** Vertical room kept free above and below the curve for the extremes' value labels. */
const EXTREME_BAND = 18;

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function Sparkline({
  values,
  width = 240,
  height = 56,
  color = BRAND,
  fill = true,
  className,
  strokeWidth = 2,
  animate = true,
  dot = true,
  live = true,
  interactive = false,
  times,
  baseline = false,
  band,
  overlayLine,
  zeroBaseline = false,
  formatValue,
  tip,
  ariaLabel,
  overlaySeries,
  extremes,
}: Props) {
  const reduce = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);
  // Measured render width → the SVG viewBox matches the pixel box 1:1, so the
  // curve is never stretched (the old preserveAspectRatio="none" + pathLength +
  // non-scaling-stroke combo under-drew the line and left it "interrupted").
  const [w, setW] = useState(width);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const cw = entries[0]?.contentRect.width;
      if (cw && cw > 0) setW(cw);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // All curve geometry (point map + d3 paths + y-scale) is memoized so it is
  // computed ONCE per data/size change — not on every scrub-hover re-render, which
  // is the hot path (a pointer move sets `hover`/`anchor` and would otherwise
  // re-run Math.min/max + two d3 path generators each frame). Keyed on the inputs
  // that actually change the shape; `hover`/`anchor` are intentionally excluded.
  // Keyed on WHETHER extremes are shown, not on the object: callers pass it inline, and a new
  // object every render would re-run this memo on every scrub move — the hot path it exists for.
  const hasExtremes = !!extremes;
  const geom = useMemo(() => {
    if (!values.length) return null;
    const dataMin = Math.min(...values);
    const dataMax = Math.max(...values);
    const min = zeroBaseline ? Math.min(0, dataMin) : dataMin;
    const max = dataMax;
    const span = max - min || 1;
    const pad = strokeWidth + 2;
    // Vertical padding: the stroke margin, plus a label band top and bottom when the extremes
    // are marked — the high's value sits above its point, the low's below, both inside the box.
    const padY = hasExtremes ? pad + EXTREME_BAND : pad;
    const stepX = (w - pad * 2) / (values.length - 1 || 1);

    const pts: [number, number][] = values.map((v, i) => [
      pad + i * stepX,
      padY + (1 - (v - min) / span) * (height - padY * 2),
    ]);

    // Optional second series on its OWN y-scale (independent magnitude), so two
    // differently-scaled renewables overlay by shape; same x-step as the primary.
    const ovPts: [number, number][] | null =
      overlaySeries && overlaySeries.values.length
        ? (() => {
            const oMin0 = Math.min(...overlaySeries.values);
            const oMax = Math.max(...overlaySeries.values);
            const oMin = zeroBaseline ? Math.min(0, oMin0) : oMin0;
            const oSpan = oMax - oMin || 1;
            return overlaySeries.values.map(
              (v, i) => [pad + i * stepX, padY + (1 - (v - oMin) / oSpan) * (height - padY * 2)] as [number, number],
            );
          })()
        : null;

    // d3-shape: a monotone-cubic curve (smooth, no overshoot — the sparkline
    // standard) for both the stroke and the gradient area. Always renders the
    // FULL series, edge to edge.
    const lineGen = d3line<[number, number]>().x((d) => d[0]).y((d) => d[1]).curve(curveMonotoneX);
    const areaGen = d3area<[number, number]>().x((d) => d[0]).y0(height).y1((d) => d[1]).curve(curveMonotoneX);
    const line = lineGen(pts) ?? "";
    const area = areaGen(pts) ?? "";
    const ovLine = ovPts ? (lineGen(ovPts) ?? "") : "";

    // Shared y-mapping (value → pixel) so reference overlays line up with the curve.
    const yOf = (v: number) => clamp(padY + (1 - (v - min) / span) * (height - padY * 2), 0, height);

    // First occurrence of each extreme. A flat series has no range to point at, so none.
    const iMax = values.indexOf(dataMax);
    const iMin = values.indexOf(dataMin);
    const ext = hasExtremes && dataMax !== dataMin ? { iMax, iMin } : null;

    return {
      ext,
      pts,
      ovPts,
      line,
      area,
      ovLine,
      yOf,
      pad,
      leftPct: (i: number) => `${(pts[i][0] / w) * 100}%`,
      topPx: (i: number) => `${pts[i][1]}px`,
    };
  }, [values, overlaySeries, height, w, zeroBaseline, strokeWidth, hasExtremes]);

  // Per-INSTANCE gradient id. It was derived from the colour, so two sparklines in the same hue
  // on one page (the pro board draws several) emitted the same id twice — invalid HTML, and the
  // second fill silently resolved to the first one's gradient. useId is unique and SSR-stable
  // (called before the early return, like every hook); non-alphanumerics are stripped so
  // url(#…) stays a plain fragment.
  const instanceId = useId();

  if (!geom) return null;
  const { ext, pts, ovPts, line, area, ovLine, yOf, pad, leftPct, topPx } = geom;

  /** Keep an extreme's label inside the chart at the two ends: centred on its point in the
   *  middle, left-aligned near the left edge, right-aligned near the right one. */
  const alignX = (i: number) => {
    const f = pts[i][0] / w;
    return f < 0.12 ? "-8%" : f > 0.88 ? "-92%" : "-50%";
  };

  const id = `sp-${instanceId.replace(/[^a-z0-9]/gi, "")}`;
  const animated = animate && !reduce;

  // Set the hovered index AND the body-portal anchor (the point's viewport
  // position), so the readout chip can't be clipped by an overflow-hidden card.
  const setAt = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setHover(i);
    const py = rect.top + pts[i][1];
    setAnchor({ x: rect.left + (pts[i][0] / w) * rect.width, top: py, bottom: py });
  };
  const clearHover = () => {
    setHover(null);
    setAnchor(null);
  };
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    setAt(Math.round(frac * (values.length - 1)));
  }
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const last = values.length - 1;
    const cur = hover ?? -1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setAt(Math.min(last, cur + 1)); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setAt(Math.max(0, (hover ?? values.length) - 1)); e.preventDefault(); }
    else if (e.key === "Home") { setAt(0); e.preventDefault(); }
    else if (e.key === "End") { setAt(last); e.preventDefault(); }
    else if (e.key === "Escape") clearHover();
  }
  const keyboard = interactive && !!ariaLabel;

  const showLive = dot && live && hover === null;
  const showEndDot = dot && hover === null;

  return (
    <div
      ref={wrapRef}
      className={cn("relative outline-none", interactive && "cursor-crosshair", keyboard && "focus-visible:ring-2 focus-visible:ring-white/40", className)}
      style={{ height, touchAction: interactive ? "pan-y" : undefined }}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      tabIndex={keyboard ? 0 : undefined}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={clearHover}
      onKeyDown={keyboard ? onKey : undefined}
      onBlur={clearHover}
    >
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${w} ${height}`}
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

        {band && (() => {
          const yA = yOf(band.from);
          const yB = yOf(band.to);
          return (
            <rect x={0} y={Math.min(yA, yB)} width={w} height={Math.abs(yA - yB)} fill={band.color ?? color} fillOpacity={0.12} />
          );
        })()}

        {baseline && (
          <line
            x1={pad}
            y1={pts[0][1]}
            x2={w - pad}
            y2={pts[0][1]}
            stroke={color}
            strokeOpacity={0.18}
            strokeWidth={1}
            strokeDasharray="3 4"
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

        {/* Single stroke with a GPU-composited drop-shadow glow. With a 1:1 viewBox
            the pathLength draw-in now reveals the WHOLE curve. */}
        <motion.path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 2px ${color})` }}
          initial={animated ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.05, ease: EASE }}
        />

        {ovPts && (
          <motion.path
            d={ovLine}
            fill="none"
            stroke={overlaySeries!.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 2px ${overlaySeries!.color})` }}
            initial={animated ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.05, delay: animated ? 0.1 : 0, ease: EASE }}
          />
        )}

        {overlayLine && (
          <motion.line
            x1={pad}
            y1={yOf(overlayLine.from)}
            x2={w - pad}
            y2={yOf(overlayLine.to)}
            stroke={overlayLine.color ?? color}
            strokeOpacity={0.75}
            strokeWidth={1.5}
            strokeDasharray="5 4"
            strokeLinecap="round"
            initial={animated ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1, delay: animated ? 0.35 : 0, ease: EASE }}
          />
        )}

        {hover !== null && (
          <line
            x1={pts[hover][0]}
            y1={0}
            x2={pts[hover][0]}
            y2={height}
            stroke={color}
            strokeOpacity={0.45}
            strokeWidth={1}
          />
        )}
      </svg>

      {/* Live endpoint: a soft halo that BREATHES in place behind the solid dot. */}
      {showLive && !reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{ left: leftPct(values.length - 1), top: topPx(values.length - 1), translate: "-50% -50%", width: 12, height: 12, background: color, filter: "blur(2px)" }}
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: [0.5, 0.15, 0.5], scale: [1, 1.35, 1] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        />
      )}
      {showEndDot && (
        <motion.span
          className="pointer-events-none absolute size-1.5 rounded-full"
          style={{ left: leftPct(values.length - 1), top: topPx(values.length - 1), translate: "-50% -50%", background: color, boxShadow: `0 0 0 3px ${tint(color, 20)}, 0 0 8px 1px ${color}` }}
          initial={animated ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: animated ? 0.95 : 0, duration: 0.4, ease: EASE }}
        />
      )}

      {/* Always-on extremes: a dot on the highest and the lowest point, each with its value. */}
      {ext && extremes && (
        <>
          {([
            { i: ext.iMax, word: extremes.highLabel, c: extremes.highColor ?? "#ff9f43", above: true },
            { i: ext.iMin, word: extremes.lowLabel, c: extremes.lowColor ?? color, above: false },
          ] as const).map(({ i, word, c, above }) => (
            <span key={above ? "max" : "min"} aria-hidden="true">
              <span
                className="pointer-events-none absolute size-2 rounded-full ring-2 ring-white/80"
                style={{ left: leftPct(i), top: topPx(i), translate: "-50% -50%", background: c }}
              />
              <span
                className="pointer-events-none absolute whitespace-nowrap text-[11px] font-semibold tabular-nums leading-none"
                style={{
                  left: leftPct(i),
                  top: topPx(i),
                  translate: `${alignX(i)} ${above ? "calc(-100% - 7px)" : "7px"}`,
                  color: c,
                }}
              >
                {word ? <span className="font-medium opacity-80">{word} </span> : null}
                {extremes.format(values[i])}
              </span>
            </span>
          ))}
        </>
      )}

      {/* Crosshair tracking dot while scrubbing. */}
      {hover !== null && (
        <span
          className="pointer-events-none absolute size-2 rounded-full ring-2 ring-[var(--surface,#0b1220)]"
          style={{ left: leftPct(hover), top: topPx(hover), translate: "-50% -50%", background: color, boxShadow: `0 0 8px 1px ${color}` }}
        />
      )}
      {/* …and a matching dot on the OVERLAY series, so a scrub marks both lines. */}
      {hover !== null && ovPts && (
        <span
          className="pointer-events-none absolute size-2 rounded-full ring-2 ring-[var(--surface,#0b1220)]"
          style={{ left: `${(ovPts[hover][0] / w) * 100}%`, top: `${ovPts[hover][1]}px`, translate: "-50% -50%", background: overlaySeries!.color, boxShadow: `0 0 8px 1px ${overlaySeries!.color}` }}
        />
      )}

      {/* Floating readout chip — rendered in a body PORTAL (see ChartTip), so an
          overflow-hidden card can never clip it; it sits above the hovered point,
          flipping below only at the viewport edge. */}
      <ChartTip
        anchor={anchor}
        reduced={reduce}
        content={
          hover !== null
            ? tip
              ? tip(hover)
              : { label: times?.[hover], value: formatValue ? formatValue(values[hover]) : String(values[hover]), accent: color }
            : { value: "" }
        }
      />
    </div>
  );
}
