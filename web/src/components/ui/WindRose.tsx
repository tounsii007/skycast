"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { svgCoord } from "@/lib/svg-coord";
import { compassRose } from "@/lib/units";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  /** 16 compass sectors, index 0 = N going clockwise (N, NNE, NE, …). */
  rose: { freq: number; speed: number }[];
  /** Maps a sector's mean speed to a petal colour (a wind-speed ramp). */
  colorFor: (speed: number) => string;
  size?: number;
  className?: string;
  /** Accessible summary (e.g. "Prevailing W, 18 km/h"). */
  label?: string;
  /** Per-sector hover tooltip content (direction · speed · frequency share).
   *  When provided, each petal becomes hoverable and reveals a personalized chip. */
  tip?: (i: number) => TipContent;
  /** The language whose compass rose labels the four axes. Without it the axes read
   *  N/E/S/W while the hover chip — which the caller builds with `compass(deg, lang)` —
   *  reads the language's own letters, so a Russian rose said "З" in the chip and "W" on
   *  the axis of the same diagram. The axis letters are the rose's own 0/4/8/12, so the
   *  two can no longer drift apart. */
  lang?: string;
  /** Beschriftung des AEUSSEREN Rings — der Anteil, den der haeufigste Sektor auf sich
   *  vereint, schon formatiert (z. B. „38 %"). Die drei Ringe waren reine Zierde: man sah,
   *  dass eine Bluete lang ist, aber gegen NICHTS. Mit der Zahl am aeusseren Ring wird die
   *  Rose ablesbar — so, wie eine Windrose es ueberall sonst auch ist. Die Zahl kommt vom
   *  Aufrufer, damit sie in seiner Sprache formatiert ist. */
  ringLabel?: string;
}

/** Indices of N, E, S and W in the sixteen-point rose. */
const CARDINAL_AT = [0, 4, 8, 12] as const;
/** Die vier Zwischenrichtungen (NO, SO, SW, NW). Sie stehen kleiner und blasser als die
 *  Haupthimmelsrichtungen, damit die Rose feiner ablesbar wird, ohne ihre Achsen zu verlieren:
 *  mit nur vier Beschriftungen musste man jede Bluete gegen 90°-Sektoren schaetzen. */
const INTERCARDINAL_AT = [2, 6, 10, 14] as const;

/**
 * A wind rose — 16 petals radiating from the centre, petal length = how often
 * the wind blew from that direction over the window, petal colour = the mean
 * speed from it. The suite's first genuinely DIRECTIONAL visualization (wind
 * direction was previously only ever a single arrow): it answers "which way and
 * how hard" at a glance. Pure SVG; with `tip`, each petal reveals a personalized
 * hover chip (direction · speed · share). Idle state stays compositor-free.
 */
export function WindRose({ rose, colorFor, size = 132, className, label, tip, lang, ringLabel }: Props) {
  const cardinals = compassRose(lang);
  const reduce = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);
  const cx = size / 2;
  const cy = size / 2;
  // Platz fuer die Beschriftungen aussen. Mit 14 px passten nur 9er- und 7er-Schriften; die
  // sind unter der Hausgrenze (das Board schreibt sonst nirgends kleiner als 9 px, und 7 px
  // waren auf dem Telefon nicht mehr zu lesen — gemessen 01.10.2026 ueber 14 Breiten).
  const pad = 17;
  const maxR = size / 2 - pad;
  const maxFreq = Math.max(1, ...rose.map((r) => r.freq));
  const n = rose.length || 16;
  const step = 360 / n;

  // Compass bearing (0 = up/North, clockwise) → SVG point, rounded so the SSR HTML and the
  // hydrating browser agree (lib/svg-coord).
  const polar = (bearingDeg: number, r: number): [number, number] => {
    const a = (bearingDeg * Math.PI) / 180;
    return [svgCoord(cx + r * Math.sin(a)), svgCoord(cy - r * Math.cos(a))];
  };

  // Highlight a petal AND anchor the body-portal chip at the petal's tip (mapped
  // from SVG space to viewport px), so the chip never clips against the card.
  const enter = (i: number) => {
    setHover(i);
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const len = Math.max(2, (rose[i].freq / maxFreq) * maxR);
    const [px, py] = polar(i * step, Math.min(maxR, len + 6));
    const y = r.top + py * (r.height / size);
    setAnchor({ x: r.left + px * (r.width / size), top: y, bottom: y });
  };
  const leave = () => {
    setHover(null);
    setAnchor(null);
  };

  return (
    <div ref={wrapRef} className={cn("relative inline-block", className)} style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="overflow-visible"
        role="img"
        aria-label={label}
      >
        {/* Concentric guide rings + cardinal spokes. Der aeussere Ring traegt jetzt die
            Haeufigkeit, auf die er sich bezieht (die des staerksten Sektors) — vorher waren die
            drei Ringe reine Zierde: man sah, dass eine Bluete „lang" ist, aber gegen nichts. */}
        {[0.34, 0.67, 1].map((f) => (
          <circle
            key={f}
            cx={cx}
            cy={cy}
            r={maxR * f}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={1}
          />
        ))}
        {[0, 4, 8, 12].map((i) => {
          const [x, y] = polar(i * step, maxR);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-border)" strokeWidth={1} />;
        })}
        {INTERCARDINAL_AT.map((i) => {
          const [x, y] = polar(i * step, maxR);
          // DURCHGEZOGEN, nur duenner und blasser als die Hauptspeichen. Gestrichelt waren sie
          // bis v1.36.20 — eine Strichelung liest sich als Prognose oder Schwellwert, und eine
          // Hilfsachse ist beides nicht. Zurueckgenommen wird sie ueber Staerke und Deckkraft,
          // nicht ueber ein Muster. (Eigene Zutat aus v1.35.90; auf /de/weather-history waren
          // es die vier einzigen gestrichelten Linien der ganzen Ansicht.)
          return <line key={`d${i}`} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-border)" strokeWidth={0.6} strokeOpacity={0.6} />;
        })}

        {/* Petals — one wedge per sector, length ∝ frequency, colour ∝ mean speed.
            The group settles in on mount (scale-up + slight rotation); skipped
            for reduced motion. */}
        <g style={reduce ? undefined : { animation: "wind-bloom 0.8s cubic-bezier(0.2,0.8,0.2,1) both", transformBox: "fill-box", transformOrigin: "center" }}>
        {rose.map((r, i) => {
          if (r.freq <= 0) return null;
          const len = Math.max(2, (r.freq / maxFreq) * maxR);
          const bearing = i * step;
          const half = step * 0.42; // small gap between petals
          const [x0, y0] = polar(bearing - half, len);
          const [x1, y1] = polar(bearing + half, len);
          const active = hover === i;
          const c = colorFor(r.speed);
          return (
            <path
              key={i}
              d={`M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${len.toFixed(2)},${len.toFixed(2)} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`}
              fill={c}
              fillOpacity={hover === null || active ? 0.85 : 0.4}
              stroke={c}
              strokeWidth={active ? 1.5 : 0.75}
              strokeLinejoin="round"
              style={tip ? { cursor: "pointer", filter: active ? `drop-shadow(0 0 5px ${c})` : undefined } : undefined}
              onPointerEnter={tip ? () => enter(i) : undefined}
              onPointerLeave={tip ? leave : undefined}
            />
          );
        })}
        </g>

        <circle cx={cx} cy={cy} r={2.4} fill="var(--color-ink-soft)" />

        {/* Ringbeschriftung: auf der NNW-Flanke zwischen Nordspeiche und Nordwestspeiche, wo
            keine Achsenbeschriftung steht. Ein Traeger in Kartenfarbe nimmt die Ringlinie
            unter der Zahl weg, damit sie nicht durchgestrichen wirkt. */}
        {ringLabel && (() => {
          // AUSSERHALB des aeusseren Rings, auf der NNW-Flanke zwischen der Nord- und der
          // Nordwest-Beschriftung. Innen lag die Zahl auf den Blueten: ein Traeger in
          // Kartenfarbe half nicht, weil `--color-panel` durchscheinend ist und die Bluete
          // darunter durchkam (gemessen 01.10.2026, Rose mit langer NNW-Bluete). Eine Bluete
          // reicht hoechstens bis `maxR`, hier draussen kann keine mehr stoeren — und der Platz
          // ist frei, weil dort keine Himmelsrichtung steht.
          //
          // Der Text bleibt AUFRECHT; ihn mitzudrehen haette die Zahl schraeg gestellt.
          const [lx, ly] = polar(337.5, maxR + 7);
          return (
            <text x={lx} y={ly + 3} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--color-ink-dim)">
              {ringLabel}
            </text>
          );
        })()}

        {/* Cardinal labels. */}
        {CARDINAL_AT.map((i) => {
          const [x, y] = polar(i * step, maxR + 8);
          return (
            <text key={i} x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--color-ink-soft)">
              {cardinals[i]}
            </text>
          );
        })}
        {INTERCARDINAL_AT.map((i) => {
          const [x, y] = polar(i * step, maxR + 7);
          return (
            <text key={`t${i}`} x={x} y={y + 3} textAnchor="middle" fontSize="9" fontWeight="500" fill="var(--color-ink-dim)" opacity={0.8}>
              {cardinals[i]}
            </text>
          );
        })}
      </svg>

      {/* Per-petal hover chip — rendered in a body PORTAL (ChartTip) anchored at
          the petal's tip, so it can never be clipped by the card. */}
      {tip && (
        <ChartTip anchor={anchor} reduced={reduce} content={hover !== null && rose[hover] ? tip(hover) : { value: "" }} />
      )}
    </div>
  );
}
