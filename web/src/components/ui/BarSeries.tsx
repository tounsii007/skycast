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
  height?: number;
  className?: string;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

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

  const at = (i: number, rect: DOMRect) =>
    setHot({ i, x: rect.left + ((i + 0.5) / n) * rect.width, top: rect.top, bottom: rect.bottom });

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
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
    <div className={cn("relative", className)}>
      <div className="relative" style={{ height }}>
        {/* Nachtstreifen und Hilfslinien liegen HINTER den Balken, in derselben Box. */}
        {!allNight &&
          nightRuns.map(([a, b]) => (
            <span
              key={`n${a}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                left: `${(a / n) * 100}%`,
                width: `${((b - a + 1) / n) * 100}%`,
                background: "var(--color-night-band)",
              }}
            />
          ))}
        {gridAt?.map((g) => {
          if (g <= 0 || g >= top) return null;
          return (
            <span
              key={`g${g}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--color-border)]"
              style={{ bottom: `${(g / top) * 100}%` }}
            >
              {gridLabel && (
                <span className="tnum absolute end-0 -top-[7px] bg-[var(--color-panel)] ps-1 text-[9px] leading-none text-ink-dim">
                  {gridLabel(g)}
                </span>
              )}
            </span>
          );
        })}
      <div
        ref={barsRef}
        className="relative flex cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{ height, touchAction: "pan-y" }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        tabIndex={ariaLabel ? 0 : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHot(null)}
        onKeyDown={ariaLabel ? onKey : undefined}
        onBlur={() => setHot(null)}
      >
        {values.map((v, i) => {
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
          2 % sieht aus wie ein Wert, nicht wie die Null, die er ist. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[var(--color-border-strong)]" />
      </div>

      {tickEvery && tickLabel && (
        <div className="mt-1 flex text-[10px] text-ink-dim">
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
