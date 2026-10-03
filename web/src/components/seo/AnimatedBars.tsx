"use client";

import { m as motion } from "framer-motion";
import { HoverTip } from "@/components/ui/chart-tooltip";

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

/** A small animated vertical-bar strip (height = value/max), used by the vertical
 *  SEO pages (ski fresh-snow, etc.). Bars grow on mount via framer-motion; each bar
 *  reveals a modern hover/focus/tap tooltip (label + value) via HoverTip. The tooltip
 *  value uses `tipUnit` (falling back to `unit`) so callers can label it — e.g. "µg/m³"
 *  — without changing the compact inline number above each bar. */
/** Hoehe der Ruhezeile, px — gerade so viel, dass die Grundlinie Luft hat. */
const REST_HEIGHT = 10;

export function AnimatedBars({ bars, height = 60, unit = "", tipUnit }: { bars: BarDatum[]; height?: number; unit?: string; tipUnit?: string }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const u = tipUnit ?? unit;
  const tipValue = (v: number) => `${Math.round(v)}${u ? ` ${u}` : ""}`;
  // Past a handful of bars there is no room for a per-bar unit on a PHONE: the
  // 12 monthly bars render "46mm" at ~29px each, so the strip wants ~418px of
  // the 338px a 412px-wide phone actually gives it. Flex items default to
  // min-width:auto and refuse to shrink below that label, so the trailing bars
  // used to land past the card edge — and with body{overflow-x:hidden} they
  // were clipped away rather than scrollable, silently hiding Nov+Dec.
  //
  // Hide the unit with a BREAKPOINT rather than dropping it outright: from sm up
  // there is room (12 bars x 29px + gaps ≈ 414px in a ≥570px strip), so tablet
  // and desktop keep reading "46mm" exactly as before. Only the narrow case
  // loses it, where the tooltip and the caption still carry it.
  const hideUnitOnPhone = bars.length > 8;
  // Eine Reihe, in der JEDER Wert null ist, ist kein Diagramm, sondern ein Zustand: eine
  // Skiseite im Sommer, ein Monat ohne Niederschlag. Gezeichnet wurden trotzdem alle Rahmen in
  // voller Hoehe — auf /de/ski-weather/zermatt sieben leere graue Kaesten (gemessen 03.10.2026),
  // was wie ein Ladefehler aussieht und nicht wie „kein Neuschnee". Die Reihe faellt dann auf
  // eine schlanke Grundlinie zusammen; die Beschriftungen bleiben, und die Bildunterschrift der
  // Karte sagt die Lage ohnehin in Worten — es braucht also KEINEN neuen Schluessel.
  const ruht = bars.length > 0 && bars.every((b) => b.value === 0);
  return (
    // Enger Abstand auf dem Telefon. Zwoelf Monatsbalken teilen sich bei 320 px rund 248 px;
    // mit 6 px Abstand bleiben 15 px je Zelle, und darin passt kein Monatsname — die Achse
    // zeigte dort „J… F… M… A… M… J… Jul A…", und „J…" kann Januar, Juni oder Juli heissen
    // (gemessen 03.10.2026 auf /de/best-time-to-visit/bali). Mit 2 px bleiben rund 19 px, und
    // der Name steht wieder ganz da. Zwei Pixel sind ausserdem genau der Abstand, den eine
    // Balkenreihe laut Lehrbuch zwischen beruehrenden Marken haelt; ab `sm` ist Platz fuer die
    // luftigere Teilung.
    <div className="flex items-end gap-0.5 sm:gap-1.5">
      {bars.map((b, i) => (
        <HoverTip
          key={i}
          className="flex min-w-0 flex-1 flex-col items-center gap-1"
          ariaLabel={`${b.label} ${tipValue(b.value)}`}
          tip={{ label: b.label, value: tipValue(b.value), accent: b.color }}
        >
          <span className="tnum w-full truncate text-center text-[10px] text-ink-soft transition group-hover:text-ink">
            {b.value > 0 ? Math.round(b.value) : ""}
            {b.value > 0 && unit ? <span className={hideUnitOnPhone ? "hidden sm:inline" : undefined}>{unit}</span> : null}
          </span>
          {ruht ? (
            <div className="flex w-full items-end" style={{ height: REST_HEIGHT }}>
              <div className="h-px w-full rounded" style={{ background: b.color, opacity: 0.55 }} />
            </div>
          ) : (
            <div className="flex w-full items-end overflow-hidden rounded bg-veil" style={{ height }}>
              <motion.div
                className="w-full rounded transition-[filter] duration-200 group-hover:brightness-125 group-hover:saturate-[1.4]"
                style={{ background: b.color }}
                initial={{ height: 0 }}
                animate={{ height: `${b.value > 0 ? Math.max((b.value / max) * 100, 8) : 0}%` }}
                transition={{ delay: Math.min(i * 0.05, 0.5), duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>
          )}
          {/* 9 px auf dem Telefon — die kleinste Groesse, die das Haus sonst auch fuehrt — und
              erst ab `sm` die gewohnten 10 px. Zusammen mit dem engeren Abstand oben reicht
              das fuer einen ganzen Monatsnamen; `truncate` bleibt als letzte Bremse, damit in
              einer Sprache mit laengeren Monatsnamen nichts aus der Karte laeuft. */}
          <span className="w-full truncate text-center text-[9px] text-ink-dim transition group-hover:text-ink-soft sm:text-[10px]">{b.label}</span>
        </HoverTip>
      ))}
    </div>
  );
}
