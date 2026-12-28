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
  /** Anzahl der Skalenstriche auf dem Bogen (Abschnitte, nicht Striche: 4 ergibt 5 Marken von
   *  0 bis `max`). Ohne sie ist der Bogen eine Fuellstandsanzeige ohne Skala — man sieht, dass
   *  etwas „ziemlich voll" ist, aber nicht, gegen WELCHEN Bereich. Auf einem Profi-Board ist
   *  genau das die Auskunft: UV 8 von 12, VPD 1,3 von 2,5. */
  ticks?: number;
  /** Die Enden der Skala als Text (z. B. "0" und "12"). Nur zusammen mit `ticks` sinnvoll;
   *  die Beschriftung sitzt unter den beiden Bogenenden, wo der 270°-Bogen offen ist. */
  range?: [string, string];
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
  ticks,
  range,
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
          {/* Skalenstriche auf dem Bogen. Gezeichnet VOR der Bahn, damit der farbige Wertbogen
              sie ueberdeckt, wo er hinreicht — der Strich markiert dann die Grenze, ueber die
              der Wert schon hinaus ist, statt sie zu durchschneiden. */}
          {ticks
            ? Array.from({ length: ticks + 1 }, (_, i) => {
                const a = ((i / ticks) * sweep * Math.PI) / 180;
                const inner = r - thickness / 2 - 1;
                const outer = r + thickness / 2 + 1;
                return (
                  <line
                    key={i}
                    x1={cx + inner * Math.cos(a)}
                    y1={cy + inner * Math.sin(a)}
                    x2={cx + outer * Math.cos(a)}
                    y2={cy + outer * Math.sin(a)}
                    stroke="var(--color-border-strong)"
                    strokeWidth={i === 0 || i === ticks ? 1.6 : 1}
                    strokeLinecap="round"
                  />
                );
              })
            : null}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            // Die leere Bahn ist eine HELLERE STUFE der Wertfarbe, kein neutrales Grau. Eine
            // Anzeige, deren Bahn grau ist, zeigt den Zustand nur dort, wo der Bogen schon
            // gefuellt ist; mit der eigenen Farbe im Hintergrund liest die Lage ueber die
            // ganze Skala — bei einem Wert von 3 von 100 war der farbige Teil sonst ein
            // Fleck in einem grauen Ring und das Band dahinter nicht zu erkennen.
            stroke={tint(color, 14)}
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
      {/* Skalenenden. Der 270°-Bogen ist unten offen — genau dort ist Platz fuer die beiden
          Grenzen, ohne den Mittelwert oder das Bandwort zu beruehren. Sie stehen innerhalb des
          Quadrats, damit die Kachel keinen zusaetzlichen Platz braucht. */}
      {range && ticks ? (
        <>
          <span
            aria-hidden="true"
            className="tnum pointer-events-none absolute text-[9px] font-medium leading-none text-ink-dim"
            // Unter der Bogenkappe, nicht daneben. Bei 0,13/0,86 lag die Marke im Kasten der
            // runden Kappe (Mittelpunkt bei 0,18·size, Radius thickness/2) und klebte am
            // Bogenende — bei gefuelltem Bogen sah die Null aus wie ein Teil davon.
            style={{ left: size * 0.05, top: size * 0.905 }}
          >
            {range[0]}
          </span>
          <span
            aria-hidden="true"
            className="tnum pointer-events-none absolute text-[9px] font-medium leading-none text-ink-dim"
            style={{ right: size * 0.05, top: size * 0.905 }}
          >
            {range[1]}
          </span>
        </>
      ) : null}
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          {(labelNode ?? label) != null && (
            // PROPORTIONALE Ziffern. Gleich breite Ziffern sind dafuer da, dass Zahlen
            // UNTEREINANDER fluchten — in Tabellenzeilen und an Achsen. Die Zahl in der Mitte
            // einer Rundanzeige flucht mit nichts; `tnum` gab dort jeder Ziffer den Platz der
            // breitesten und liess die Zahl auseinanderfallen.
            <div className="text-3xl font-semibold leading-none text-ink">{labelNode ?? label}</div>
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
