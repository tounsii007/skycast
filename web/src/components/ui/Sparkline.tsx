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
  /** Mehrere Referenzbaender statt eines. Gedacht fuer Skalen, deren Grenzen gestaffelt sind —
   *  die Flugkategorien etwa enden bei 1000 UND bei 3000 ft, und eine Linie allein sagt einem
   *  Piloten nur die halbe Lage. Wird zusaetzlich zu `band` gezeichnet. */
  bands?: Array<{ from: number; to: number; color?: string; opacity?: number }>;
  /** A straight reference line across the full width (e.g. an OLS trend line),
   *  given as its y-values at the first and last x. Drawn on top, dashed, using
   *  the same y-scale as the series so it reads as "the fitted trend". */
  overlayLine?: { from: number; to: number; color?: string };
  /** A SECOND data series drawn over the first on its OWN y-scale (so two
   *  differently-scaled renewables read by shape). On scrub it gets its own
   *  crosshair dot, and the `tip` callback can surface both values at the hovered
   *  index — i.e. one tooltip covering BOTH lines. */
  overlaySeries?: {
    values: number[];
    color: string;
    /** Formats the overlay's own min/max labels. Without it the overlay gets no extremes. */
    format?: (n: number) => string;
    /** Beide Reihen auf EINER y-Skala statt je einer eigenen.
     *
     *  Zwei y-Skalen in einem Diagramm sind der haeufigste Diagrammfehler ueberhaupt: die
     *  Ausrichtung der beiden Skalen ist willkuerlich, und das Bild behauptet damit einen
     *  Zusammenhang, der in den Daten nicht steht — zwei Kurven kreuzen sich an einer Stelle,
     *  die allein daher kommt, wie man die Achsen uebereinandergelegt hat.
     *
     *  Erlaubt ist die Ueberlagerung nur, wenn beide Reihen auf EINER Skala vergleichbar sind.
     *  Der Aufrufer muss sie also vorher auf eine gemeinsame Groesse bringen; diese Eigenschaft
     *  sagt der Komponente, dass er das getan hat. */
    sharedScale?: boolean;
  };
  /** Tageslicht je Datenpunkt, gleich lang wie `values`. Die Nachtstunden werden als dunkles
   *  Band hinter der Kurve gezeichnet. Ohne das erklaert nichts, warum Solarertrag und UV-Index
   *  ueber Stunden auf null liegen — die flache Nacht sah aus wie ein Ausfall der Quelle.
   *  Gezeichnet wird das Band VOR jedem Referenzband, damit farbige Guetebaender darueber
   *  lesbar bleiben. */
  daylight?: boolean[];
  /** Ein Wort fuer den Fall, dass die Reihe ueber den ganzen Zeitraum KONSTANT ist (bereits
   *  uebersetzt — die Komponente bringt keinen eigenen Text mit). Es steht dann zusammen mit
   *  dem gleichbleibenden Wert an der Ruhelinie. Ohne das bleibt bei null Spanne ein
   *  gestrichelter Strich ohne Zahl stehen, und der Leser weiss nicht, ob die Reihe null ist
   *  oder die Quelle nichts geliefert hat. */
  restLabel?: string;
  /** Die Kurve fuellt die uebrige Hoehe ihrer Karte, statt auf `height` festzustehen.
   *
   *  Eine Rasterzeile ist so hoch wie ihre hoechste Karte. Karten, die mit einem Diagramm
   *  ENDEN, hatten darunter deshalb einen toten Block — und die Kurve am Boden zu verankern
   *  half nicht: dann stossen ihre Hoch-/Tief-Beschriftungen an den Kartenrand. Waechst die
   *  Kurve stattdessen mit, wird aus dem toten Block Diagrammflaeche. `height` bleibt die
   *  Mindesthoehe, damit eine Karte ohne Ueberschuss unveraendert aussieht. */
  grow?: boolean;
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
   *  written next to it — so the range reads without hovering (a phone has no hover).
   *
   *  Since v1.26.5 this is ON BY DEFAULT wherever the chart already knows how to write its
   *  values (`formatValue`), in the curve's own colour; the overlay series gets its own pair
   *  when it carries a `format`. Pass an object to set words/colours ("Max." / "Min.",
   *  "最高" / "最低" … — already localized; the component adds no text of its own), or
   *  `false` for an inline micro-trend that has no room for labels. The label bands are ADDED
   *  above and below `height`, so the curve itself keeps the height the caller asked for. */
  extremes?:
    | {
        format: (n: number) => string;
        highLabel?: string;
        lowLabel?: string;
        highColor?: string;
        lowColor?: string;
      }
    | false;
}

/** Vertical room added above and below the curve for one row of extreme labels. */
const EXTREME_BAND = 18;
/** One more row, when a second series' label would collide with the first's. */
const EXTREME_ROW = 13;
/** Rough glyph advance of the 11 px tabular label, px — enough to tell two labels apart. */
const LABEL_CH = 6.4;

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
  bands,
  overlayLine,
  daylight,
  restLabel,
  grow = false,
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
  // Until the first measurement the viewBox still holds the `width` guess (240). With the
  // default aspect handling that drew the whole curve in a 240 px strip CENTRED in a 1100 px
  // chart — axis labels and extreme markers (positioned in %) spread wide, the line did not.
  // Measured 11.09.2026: that is what the server HTML and every not-yet-hydrated view showed on
  // a large screen. Before measuring, the SVG stretches to the box instead (a slightly wider
  // stroke for a moment); after it, the 1:1 viewBox takes over as before.
  const [measured, setMeasured] = useState(false);
  // Gemessene Hoehe, nur fuer `grow`. Ohne `grow` setzt die Komponente die Hoehe selbst, und
  // sie zurueckzulesen waere eine Schleife; mit `grow` gibt das Flex-Layout sie vor und die
  // Messung ist die einzige Quelle.
  const [hMeasured, setHMeasured] = useState(0);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box?.width && box.width > 0) { setW(box.width); setMeasured(true); }
      if (grow && box?.height && box.height > 0) setHMeasured(Math.round(box.height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [grow]);

  // All curve geometry (point map + d3 paths + y-scale) is memoized so it is
  // computed ONCE per data/size change — not on every scrub-hover re-render, which
  // is the hot path (a pointer move sets `hover`/`anchor` and would otherwise
  // re-run Math.min/max + two d3 path generators each frame). Keyed on the inputs
  // that actually change the shape; `hover`/`anchor` are intentionally excluded.
  // Resolved extremes: an explicit object, or — by default — the chart's own formatter in the
  // curve's colour. `false` switches them off.
  const ext0 =
    extremes === false ? null : extremes ?? (formatValue ? { format: formatValue } : null);
  const autoColours = extremes === undefined;
  const ovFormat = ext0 ? overlaySeries?.format ?? null : null;
  // Keyed on WHETHER extremes are shown, not on the objects: callers pass them inline, and a new
  // object every render would re-run this memo on every scrub move — the hot path it exists for.
  const hasExtremes = !!ext0;
  const hasOvExtremes = !!ovFormat;
  // Label band added ABOVE and BELOW the requested height (one row, two when a second series
  // may need to step aside). The curve keeps exactly `height`; the box grows by 2 × band.
  const bandPx = hasExtremes ? EXTREME_BAND + (hasOvExtremes ? EXTREME_ROW : 0) : 0;
  // `height` ist die Hoehe der KURVE; die Beschriftungsbaender kommen oben und unten dazu.
  // Mit `grow` gibt stattdessen die gemessene Box die Gesamthoehe vor — nie unter dem, was
  // die Kurve plus ihre Baender mindestens brauchen.
  // Eine Reihe ohne jede Spanne ist keine Kurve, sondern ein Zustand: UV nach Sonnenuntergang,
  // CAPE bei 0 J/kg, sechs regenfreie Stunden. Sie wird zur gestrichelten Ruhelinie — und sie
  // waechst NICHT mit: eine Ruhelinie auf 200 px Hoehe ist ein grosses leeres Feld mit einem
  // Strich darin und sieht nach Ausfall aus, gerade WEIL sie so viel Platz bekommt. Sie bleibt
  // schlank; der Ueberschuss faellt an den Kartenfuss, wo das Auge ihn als Rand liest.
  // Eine Ueberlagerungsreihe mit eigener Spanne hebt den Ruhezustand auf.
  const restLine =
    values.length > 0 && values.every((v) => v === values[0]) && !overlaySeries?.values?.length;
  const canGrow = grow && !restLine;
  // Wachstum mit Obergrenze. Ohne sie fuellte eine 24-Stunden-Kurve die ganze Karte: bei
  // zeroBaseline und einem Hoechstwert von 17 % lag die Linie dann in den unteren zwei
  // Zehnteln einer 380 px hohen Flaeche — mehr Leere als vorher, nur anders verteilt. Das
  // Doppelte der angesagten Hoehe nimmt den ueblichen Ueberschuss einer Rasterzeile auf und
  // haelt das Seitenverhaeltnis einer Kurve, die noch als Kurve liest.
  const growCap = height * 2 + bandPx * 2;
  const H = canGrow
    ? Math.min(growCap, Math.max(height + bandPx * 2, hMeasured))
    : height + bandPx * 2;
  const geom = useMemo(() => {
    if (!values.length) return null;
    // Bei gemeinsamer Skala spannen BEIDE Reihen die Achse auf — sonst liefe die
    // Ueberlagerung oben oder unten aus dem Bild, sobald sie weiter reicht als die erste.
    const ovAll = overlaySeries?.sharedScale ? (overlaySeries.values ?? []) : [];
    const dataMin = Math.min(...values, ...ovAll);
    const dataMax = Math.max(...values, ...ovAll);
    const min = zeroBaseline ? Math.min(0, dataMin) : dataMin;
    const max = dataMax;
    const span = max - min || 1;
    const pad = strokeWidth + 2;
    // Vertical padding: the stroke margin plus the label band; the plot itself stays `height`.
    const padY = pad + bandPx;
    const plotH = H - padY * 2;
    const stepX = (w - pad * 2) / (values.length - 1 || 1);

    const pts: [number, number][] = values.map((v, i) => [
      pad + i * stepX,
      padY + (1 - (v - min) / span) * plotH,
    ]);

    // Optional second series on its OWN y-scale (independent magnitude), so two
    // differently-scaled renewables overlay by shape; same x-step as the primary.
    const ovVals = overlaySeries?.values ?? [];
    const ovPts: [number, number][] | null =
      overlaySeries && ovVals.length
        ? (() => {
            // Gemeinsame Skala: dieselbe Abbildung wie die Hauptreihe. Sonst je eine eigene —
            // das bleibt fuer Aufrufer erhalten, die bewusst nur die FORM vergleichen.
            if (overlaySeries.sharedScale) {
              return ovVals.map((v, i) => [pad + i * stepX, padY + (1 - (v - min) / span) * plotH] as [number, number]);
            }
            const oMin0 = Math.min(...ovVals);
            const oMax = Math.max(...ovVals);
            const oMin = zeroBaseline ? Math.min(0, oMin0) : oMin0;
            const oSpan = oMax - oMin || 1;
            return ovVals.map((v, i) => [pad + i * stepX, padY + (1 - (v - oMin) / oSpan) * plotH] as [number, number]);
          })()
        : null;

    // d3-shape: a monotone-cubic curve (smooth, no overshoot — the sparkline
    // standard) for both the stroke and the gradient area. Always renders the
    // FULL series, edge to edge.
    const lineGen = d3line<[number, number]>().x((d) => d[0]).y((d) => d[1]).curve(curveMonotoneX);
    const areaGen = d3area<[number, number]>().x((d) => d[0]).y0(H - bandPx).y1((d) => d[1]).curve(curveMonotoneX);
    const line = lineGen(pts) ?? "";
    const area = areaGen(pts) ?? "";
    const ovLine = ovPts ? (lineGen(ovPts) ?? "") : "";

    // Shared y-mapping (value → pixel) so reference overlays line up with the curve.
    const yOf = (v: number) => clamp(padY + (1 - (v - min) / span) * plotH, bandPx, H - bandPx);

    // First occurrence of each extreme. A flat series has no range to point at, so none.
    const ext = hasExtremes && dataMax !== dataMin ? { iMax: values.indexOf(dataMax), iMin: values.indexOf(dataMin) } : null;
    const ovMax = ovVals.length ? Math.max(...ovVals) : 0;
    const ovMin = ovVals.length ? Math.min(...ovVals) : 0;
    const ovExt =
      hasOvExtremes && ovPts && ovMax !== ovMin ? { iMax: ovVals.indexOf(ovMax), iMin: ovVals.indexOf(ovMin) } : null;

    return {
      ext,
      ovExt,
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
  }, [values, overlaySeries, H, bandPx, w, zeroBaseline, strokeWidth, hasExtremes, hasOvExtremes]);

  // Per-INSTANCE gradient id. It was derived from the colour, so two sparklines in the same hue
  // on one page (the pro board draws several) emitted the same id twice — invalid HTML, and the
  // second fill silently resolved to the first one's gradient. useId is unique and SSR-stable
  // (called before the early return, like every hook); non-alphanumerics are stripped so
  // url(#…) stays a plain fragment.
  const instanceId = useId();

  if (!geom) return null;
  const { ext, ovExt, pts, ovPts, line, area, ovLine, yOf, pad, leftPct, topPx } = geom;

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

  const showLive = dot && live && hover === null && !restLine;
  const showEndDot = dot && hover === null && !restLine;

  return (
    <div
      ref={wrapRef}
      className={cn("relative outline-none", canGrow && "min-h-0 flex-1", interactive && "cursor-crosshair", keyboard && "focus-visible:ring-2 focus-visible:ring-white/40", className)}
      style={{
        // Mit `grow` bestimmt das Flex-Layout die Hoehe — eine feste Hoehe hier wuerde sie
        // wieder festnageln. Die Mindesthoehe haelt die Kurve lesbar, wenn nichts uebrig ist.
        height: canGrow ? undefined : H,
        minHeight: canGrow ? height + bandPx * 2 : undefined,
        // Die Obergrenze gehoert auch an die Box, nicht nur an die Rechnung — sonst waechst
        // der Kasten weiter, waehrend die Zeichnung darin stehen bleibt.
        maxHeight: canGrow ? growCap : undefined,
        touchAction: interactive ? "pan-y" : undefined,
      }}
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
        height={H}
        viewBox={`0 0 ${w} ${H}`}
        preserveAspectRatio={measured ? undefined : "none"}
        className="block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.12" />
            <stop offset="55%" stopColor={color} stopOpacity="0.05" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Nachtbaender — zusammenhaengende Laeufe ohne Tageslicht, je als ein Rechteck. Die
            Kante liegt auf der MITTE zwischen der letzten Tag- und der ersten Nachtstunde, nicht
            auf dem Stundenpunkt: der Uebergang faellt zwischen zwei Messungen, und eine Kante
            genau auf dem Punkt haette die Daemmerungsstunde willkuerlich einer Seite zugeschlagen. */}
        {daylight?.length === values.length && (() => {
          const runs: Array<[number, number]> = [];
          for (let i = 0; i < daylight.length; i++) {
            if (daylight[i]) continue;
            const start = i;
            while (i + 1 < daylight.length && !daylight[i + 1]) i++;
            runs.push([start, i]);
          }
          if (!runs.length || runs.length === 1 && runs[0][0] === 0 && runs[0][1] === daylight.length - 1) {
            // Durchgehende Nacht braucht kein Band — ein Rechteck ueber die ganze Karte traegt
            // keine Auskunft und verdunkelt nur die Kurve.
            return null;
          }
          const mid = (a: number, b: number) => (pts[a][0] + pts[b][0]) / 2;
          return runs.map(([a, b]) => {
            const x0 = a === 0 ? 0 : mid(a - 1, a);
            const x1 = b === daylight.length - 1 ? w : mid(b, b + 1);
            return (
              <rect
                key={`n${a}`}
                x={x0}
                // Ueber die GANZE Hoehe, nicht nur ueber den Kurvenbereich: auf halber Hoehe
                // abgeschnitten las das Band sich als gefuellte Flaeche UNTER der Kurve — also
                // als Wert — statt als Zeitraum. Ein Zeitraum reicht von oben bis unten.
                y={0}
                width={Math.max(0, x1 - x0)}
                height={H}
                fill="var(--color-night-band)"
              />
            );
          });
        })()}

        {band && (() => {
          const yA = yOf(band.from);
          const yB = yOf(band.to);
          return (
            <rect x={0} y={Math.min(yA, yB)} width={w} height={Math.abs(yA - yB)} fill={band.color ?? color} fillOpacity={0.12} />
          );
        })()}

        {bands?.map((b, i) => {
          const yA = yOf(b.from);
          const yB = yOf(b.to);
          return (
            <rect key={i} x={0} y={Math.min(yA, yB)} width={w} height={Math.abs(yA - yB)} fill={b.color ?? color} fillOpacity={b.opacity ?? 0.1} />
          );
        })}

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

        {fill && !restLine && (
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
          strokeWidth={restLine ? 1.5 : strokeWidth}
          strokeOpacity={restLine ? 0.7 : 1}
          strokeDasharray={restLine ? "4 6" : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={restLine ? undefined : { filter: `drop-shadow(0 0 2px ${color})` }}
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
            y2={H}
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
          className="pointer-events-none absolute size-2 rounded-full"
          style={{ left: leftPct(values.length - 1), top: topPx(values.length - 1), translate: "-50% -50%", background: color, boxShadow: `0 0 0 3px ${tint(color, 20)}, 0 0 8px 1px ${color}` }}
          initial={animated ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: animated ? 0.95 : 0, duration: 0.4, ease: EASE }}
        />
      )}

      {/* Die Ruhelinie beschriftet sich selbst: Wort + gleichbleibender Wert, rechtsbuendig auf
          der Linie. Sie tritt an die Stelle der Hoch-/Tief-Marken, die eine Reihe ohne Spanne
          nicht hat. */}
          {/* Wort und Wert durch den Mittelpunkt getrennt, nicht nur durch ein Leerzeichen.
              `pro.dd.trendSteady` ist nicht ueberall ein blankes Adverb: pl „bez zmian" und bg
              „без промяна" sind Praepositionalphrasen, cs „setrvalý stav" ist eine
              Nominalphrase. Direkt vor eine Zahl gestellt ergaebe das „bez zmian 0 mm" — zwei
              Bruchstuecke. Mit dem Mittelpunkt bleiben es zwei Angaben nebeneinander, genau wie
              an seiner urspruenglichen Stelle („Kuehllast · gleichbleibend") und wie an den
              Hoch-/Tief-Marken („17° · 02:00"). */}
      {restLine && restLabel && formatValue && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-0 whitespace-nowrap text-[11px] font-medium leading-none"
          style={{ top: `${pts[0][1]}px`, translate: "0 calc(-100% - 6px)", color }}
        >
          <span className="opacity-80">{restLabel} · </span>
          <span className="font-semibold tabular-nums">{formatValue(values[0])}</span>
        </span>
      )}

      {/* Always-on extremes: a dot on the highest and the lowest point of each series, with its
          value and — when the chart knows its times — the hour it falls on. */}
      {ext0 && (ext || ovExt) && (() => {
        type Mark = { key: string; x: number; y: number; text: string; time?: string; word?: string; c: string; above: boolean; row: number };
        const marks: Mark[] = [];
        const push = (key: string, xy: [number, number] | undefined, v: number, i: number, fmt: (n: number) => string, c: string, above: boolean, word?: string) => {
          if (!xy) return;
          marks.push({ key, x: xy[0], y: xy[1], text: fmt(v), time: times?.[i], word, c, above, row: 0 });
        };
        if (ext) {
          push("max", pts[ext.iMax], values[ext.iMax], ext.iMax, ext0.format, autoColours ? color : ext0.highColor ?? "#ff9f43", true, ext0.highLabel);
          push("min", pts[ext.iMin], values[ext.iMin], ext.iMin, ext0.format, autoColours ? color : ext0.lowColor ?? color, false, ext0.lowLabel);
        }
        if (ovExt && ovPts && ovFormat && overlaySeries) {
          push("omax", ovPts[ovExt.iMax], overlaySeries.values[ovExt.iMax], ovExt.iMax, ovFormat, overlaySeries.color, true);
          push("omin", ovPts[ovExt.iMin], overlaySeries.values[ovExt.iMin], ovExt.iMin, ovFormat, overlaySeries.color, false);
        }
        // Two series put both maxima on the top edge (each on its own scale) — when two labels on
        // the same side would overprint, the later one steps one row further out.
        const width = (m: Mark) => ((m.word ? m.word.length + 1 : 0) + m.text.length + (m.time ? m.time.length + 3 : 0)) * LABEL_CH;
        // Near an end a label hangs mostly to the inward side; in the middle it is centred.
        const anchorPct = (m: Mark) => (m.x / w < 0.12 ? 8 : m.x / w > 0.88 ? 92 : 50);
        // Where the browser puts a label: ON its point, slid left by that share of its OWN width
        // and clamped between "left edge at 0" and "right edge at the box". Percentages in
        // `translate` are the label's own width, so the clamp works with the real glyphs. It was a
        // px clamp on the glyph ESTIMATE below, which counts characters — Arabic or CJK labels and
        // wide digits are wider than it thinks (15.09.2026).
        const slide = (m: Mark) => `clamp(${-m.x}px, ${-anchorPct(m)}%, calc(${w - m.x}px - 100%))`;
        // The estimate (glyph count plus 8 %) now only decides whether two labels collide.
        const leftOf = (m: Mark) => {
          const wd = width(m) * 1.08;
          return clamp(m.x - (wd * anchorPct(m)) / 100, 0, Math.max(0, w - wd));
        };
        const spanOf = (m: Mark) => {
          const left = leftOf(m);
          return [left, left + width(m) * 1.08] as const;
        };
        for (let a = 0; a < marks.length; a++) {
          for (let b = 0; b < a; b++) {
            if (marks[a].above !== marks[b].above || marks[a].row !== marks[b].row) continue;
            const [l1, r1] = spanOf(marks[a]);
            const [l2, r2] = spanOf(marks[b]);
            if (l1 < r2 + 4 && l2 < r1 + 4) marks[a].row = 1;
          }
        }
        return marks.map((m) => {
          const off = 7 + m.row * EXTREME_ROW;
          return (
            <span key={m.key} aria-hidden="true">
              <span
                className="pointer-events-none absolute size-2 rounded-full ring-2 ring-[var(--color-panel)]"
                style={{ left: `${(m.x / w) * 100}%`, top: `${m.y}px`, translate: "-50% -50%", background: m.c }}
              />
              <span
                className="pointer-events-none absolute whitespace-nowrap text-[11px] font-semibold tabular-nums leading-none"
                data-extreme={m.key}
                style={{
                  left: `${(m.x / w) * 100}%`,
                  top: `${m.y}px`,
                  // calc() on both sides: jsdom's style parser drops "clamp(…) 7px" (browsers take it),
                  // which would leave the tests below with no translate to read.
                  translate: `${slide(m)} ${m.above ? `calc(-100% - ${off}px)` : `calc(${off}px)`}`,
                  color: m.c,
                }}
              >
                {m.word ? <span className="font-medium opacity-80">{m.word} </span> : null}
                {m.text}
                {m.time ? <span className="font-medium text-ink-dim"> · {m.time}</span> : null}
              </span>
            </span>
          );
        });
      })()}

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
