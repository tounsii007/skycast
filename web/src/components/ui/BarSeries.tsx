"use client";

import { useRef, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ChartTip, type TipContent } from "./chart-tooltip";

interface Props {
  /** One value per bar (e.g. hourly precipitation probability). */
  values: number[];
  /** Full-height value (default = max of values, min 1). Bars scale to this. */
  max?: number;
  /** Bar colour — a single colour or a per-value function (intensity ramp). */
  color: string | ((v: number, i: number) => string);
  times?: string[];
  formatValue?: (v: number) => string;
  /** Personalized tooltip content per bar (header + value + qualitative sub +
   *  accent). Overrides the default time/value chip. */
  tip?: (i: number) => TipContent;
  /** Accessible name for the series. When set the chart becomes a focusable
   *  role="img" scrubbable with the arrow keys (touch + keyboard). */
  ariaLabel?: string;
  /** Sparse axis ticks under the bars. */
  tickEvery?: number;
  tickLabel?: (i: number) => string;
  /** Tageslicht je Balken, gleich lang wie `values` — die Nachtstunden bekommen einen dunklen
   *  Streifen hinter sich. Dieselbe Zeitauskunft wie in der Sparkline: ohne sie steht eine
   *  Balkenreihe ueber 24 Stunden ohne jeden Anhalt, welche davon im Dunkeln liegen. */
  daylight?: boolean[];
  /** Waagerechte Hilfslinien bei diesen Werten (in der Einheit der Reihe), jeweils beschriftet.
   *  Ein Balkendiagramm ohne Skala laesst nur „mehr" und „weniger" ablesen — auf einem
   *  Profi-Board ist der ABSOLUTWERT die Auskunft. */
  gridAt?: number[];
  gridLabel?: (v: number) => string;
  /** Ein Wort fuer den Fall, dass JEDER Wert der Reihe null ist (bereits uebersetzt — die
   *  Komponente bringt keinen eigenen Text mit). Es steht dann zusammen mit dem Wert an der
   *  Grundlinie, an Stelle der 24 Balken auf dem Mindestanteil. Ohne das bleibt ein leeres
   *  Feld mit einem Streifen am Boden stehen, und der Leser weiss nicht, ob die Reihe null ist
   *  oder die Quelle nichts geliefert hat. */
  restLabel?: string;
  /** Die Balken fuellen die uebrige Hoehe ihrer Karte statt auf `height` festzustehen —
   *  dieselbe Absicht wie `grow` an der Sparkline. `height` bleibt die Mindesthoehe. */
  grow?: boolean;
  height?: number;
  className?: string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Breite der Achsenspalte fuer die Hilfslinien-Beschriftung, px. */
const AXIS_GUTTER = 26;
/** Hoehe der Ruhezeile, px — gerade so viel, dass Grundlinie und Beschriftung Luft haben. */
const REST_HEIGHT = 22;

type Hot = { i: number; x: number; top: number; bottom: number } | null;

/**
 * A compact vertical bar series — the "when does it happen" view (e.g. hourly
 * rain probability across the next day). Bars grow in on mount (transform only,
 * reduced-motion safe) and a scrub shows the value + time in a body PORTAL chip
 * (see ChartTip) so an overflow-hidden card can never clip it.
 */
export function BarSeries({
  values,
  max,
  color,
  times,
  formatValue,
  tip,
  ariaLabel,
  tickEvery,
  tickLabel,
  daylight,
  gridAt,
  gridLabel,
  restLabel,
  grow = false,
  height = 44,
  className,
}: Props) {
  const reduce = useReducedMotion() ?? false;
  const [hot, setHot] = useState<Hot>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  if (!values.length) return null;
  const n = values.length;
  const top = max ?? Math.max(1, ...values);
  const colAt = (v: number, i: number) => (typeof color === "function" ? color(v, i) : color);
  // Breite der Achsenspalte. Nur reserviert, wenn es ueberhaupt eine beschriftete Hilfslinie
  // gibt — ohne sie soll ein schlichtes Balkenband die volle Breite behalten.
  const hasAxis = !!(gridAt?.length && gridLabel);
  // Eine Balkenreihe, in der JEDER Wert null ist, ist kein Diagramm, sondern ein Zustand:
  // „kein Niederschlag im ganzen Zeitraum". Gezeichnet wurde sie trotzdem als volle Reihe —
  // 24 Balken auf dem Mindestanteil von 2 %, also ein leeres Feld mit einem Streifen am Boden
  // (gemessen 30.09.2026 an Lissabon, 0 % Regenrisiko). Dieselbe Entscheidung wie bei der
  // Sparkline: der Ruhezustand bekommt seine eigene Gestalt und waechst NICHT mit — viel Platz
  // laesst ihn nach Ausfall aussehen, gerade weil er leer ist.
  const restRow = values.every((v) => v === 0);
  const canGrow = grow && !restRow;

  // Der Zeiger rechnet gegen die BALKENbreite, nicht gegen die Kastenbreite: die Achsenspalte
  // gehoert keinem Balken, und ohne den Abzug waere jeder getroffene Balken um eine knappe
  // Stunde verschoben.
  const at = (i: number, rect: DOMRect) => {
    const gut = hasAxis ? AXIS_GUTTER : 0;
    setHot({ i, x: rect.left + gut + ((i + 0.5) / n) * (rect.width - gut), top: rect.top, bottom: rect.bottom });
  };

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const gut = hasAxis ? AXIS_GUTTER : 0;
    const frac = clamp((e.clientX - rect.left - gut) / Math.max(1, rect.width - gut), 0, 0.9999);
    at(Math.floor(frac * n), rect);
  }
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const rect = barsRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cur = hot?.i ?? -1;
    let ni: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") ni = Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") ni = Math.max(0, (hot?.i ?? n) - 1);
    else if (e.key === "Home") ni = 0;
    else if (e.key === "End") ni = n - 1;
    else if (e.key === "Escape") {
      setHot(null);
      return;
    } else return;
    e.preventDefault();
    at(ni, rect);
  }

  // Nachtlaeufe als zusammenhaengende Bloecke — je ein Streifen, nicht 24 einzelne hinter den
  // Balken. Die Kante liegt auf der Balkengrenze, weil ein Balken eine ganze Stunde MEINT
  // (anders als der Punkt einer Kurve, der einen Zeitpunkt meint).
  const nightRuns: Array<[number, number]> = [];
  if (daylight?.length === n) {
    for (let i = 0; i < n; i++) {
      if (daylight[i]) continue;
      const a = i;
      while (i + 1 < n && !daylight[i + 1]) i++;
      nightRuns.push([a, i]);
    }
  }
  const allNight = nightRuns.length === 1 && nightRuns[0][0] === 0 && nightRuns[0][1] === n - 1;

  return (
    <div className={cn("relative", canGrow && "flex min-h-0 flex-1 flex-col", className)}>
      <div
        className={canGrow ? "relative min-h-0 flex-1" : "relative"}
        style={canGrow ? { minHeight: height, maxHeight: height * 2 } : { height: restRow ? REST_HEIGHT : height }}
      >
        {/* Nachtstreifen und Hilfslinien liegen HINTER den Balken, in derselben Box. */}
        {!allNight && !restRow &&
          nightRuns.map(([a, b]) => (
            <span
              key={`n${a}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                insetInlineStart: `calc(${hasAxis ? `${AXIS_GUTTER}px + ` : ""}(100% - ${hasAxis ? AXIS_GUTTER : 0}px) * ${a / n})`,
                width: `calc((100% - ${hasAxis ? AXIS_GUTTER : 0}px) * ${(b - a + 1) / n})`,
                background: "var(--color-night-band)",
              }}
            />
          ))}
        {/* Hilfslinien mit ihrer Beschriftung in einer eigenen Achsenspalte LINKS (logisch:
            am Anfang) statt auf der Linie liegend. Mittig auf der Linie stand die Zahl vor den
            Balken und war gegen sie kaum zu lesen — ein Traeger in Kartenfarbe half nicht, weil
            die Balken darunter durchscheinen. Die Spalte kostet `AXIS_GUTTER` Breite; dafuer
            liegt die Skala dort, wo eine Skala hingehoert. */}
        {(restRow ? undefined : gridAt)?.map((g) => {
          if (g <= 0 || g >= top) return null;
          return (
            <span
              key={`g${g}`}
              aria-hidden="true"
              className="pointer-events-none absolute end-0 border-t border-dashed border-[var(--color-border)]"
              style={{ bottom: `${(g / top) * 100}%`, insetInlineStart: hasAxis ? AXIS_GUTTER : 0 }}
            >
              {gridLabel && (
                <span
                  className="tnum absolute bottom-[-4px] text-[9px] leading-none text-ink-dim"
                  style={{ insetInlineEnd: "100%", paddingInlineEnd: 4 }}
                >
                  {gridLabel(g)}
                </span>
              )}
            </span>
          );
        })}
      <div
        ref={barsRef}
        className="relative flex cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{ height: canGrow ? "100%" : restRow ? REST_HEIGHT : height, touchAction: "pan-y", paddingInlineStart: hasAxis ? AXIS_GUTTER : undefined }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        tabIndex={ariaLabel ? 0 : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHot(null)}
        onKeyDown={ariaLabel ? onKey : undefined}
        onBlur={() => setHot(null)}
      >
        {restRow
          ? null
          : values.map((v, i) => {
          const h = `${clamp((v / top) * 100, 2, 100)}%`;
          return (
            <div key={i} className="flex h-full flex-1 items-end">
              <motion.div
                className="w-full rounded-[2px]"
                style={{
                  background: colAt(v, i),
                  opacity: hot === null || hot.i === i ? 1 : 0.55,
                }}
                initial={reduce ? false : { height: 0 }}
                animate={{ height: h }}
                transition={{ duration: 0.5, delay: reduce ? 0 : Math.min(i * 0.012, 0.3), ease: EASE }}
              />
            </div>
          );
        })}
      </div>
      {/* Grundlinie: ohne sie schwebt die Balkenreihe, und ein Balken mit dem Mindestanteil von
          2 % sieht aus wie ein Wert, nicht wie die Null, die er ist.
          Im Ruhezustand IST sie die Darstellung — gestrichelt, halbe Deckkraft, mit dem Ruhewort
          daneben. Dieselbe Gestalt wie die Ruhelinie der Sparkline, damit ein Board, auf dem
          beides nebeneinander steht, zweimal dasselbe sagt und nicht zweierlei. */}
      {restRow ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-0 bottom-0 border-t border-dashed"
          style={{
            insetInlineStart: hasAxis ? AXIS_GUTTER : 0,
            borderColor: colAt(0, 0),
            opacity: 0.7,
          }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-0 bottom-0 h-px bg-[var(--color-border-strong)]"
          style={{ insetInlineStart: hasAxis ? AXIS_GUTTER : 0 }}
        />
      )}
      {restRow && restLabel && formatValue && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-0 bottom-0 whitespace-nowrap text-[11px] font-medium leading-none"
          style={{ translate: "0 calc(-100% - 6px)", color: colAt(0, 0) }}
        >
          {/* Mittelpunkt wie an der Ruhelinie der Sparkline — siehe die Begruendung dort. */}
          <span className="opacity-80">{restLabel} · </span>
          <span className="font-semibold tabular-nums">{formatValue(0)}</span>
        </span>
      )}
      </div>

      {tickEvery && tickLabel && (
        <div className="mt-1 flex text-[10px] text-ink-dim" style={{ paddingInlineStart: hasAxis ? AXIS_GUTTER : undefined }}>
          {values.map((_, i) =>
            i % tickEvery === 0 ? (
              <span key={i} className="tnum" style={{ flex: tickEvery, minWidth: 0 }}>
                {tickLabel(i)}
              </span>
            ) : null,
          )}
        </div>
      )}

      <ChartTip
        anchor={hot ? { x: hot.x, top: hot.top, bottom: hot.bottom } : null}
        reduced={reduce}
        content={
          hot
            ? tip
              ? tip(hot.i)
              : { label: times?.[hot.i], value: formatValue ? formatValue(values[hot.i]) : String(values[hot.i]), accent: colAt(values[hot.i], hot.i) }
            : { value: "" }
        }
      />
    </div>
  );
}
