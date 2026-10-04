"use client";

// Ed-Hawkins-style "warming stripes": one coloured column per year, blue (cold) → red (warm)
// by the year's anomaly from the series mean. A recognizable, high-impact climate visual for
// the per-city climate page's trend section. Server passes the annual means (serializable);
// the diverging colour is computed here. Reduced-motion aware.
import { m as motion, useReducedMotion } from "framer-motion";
import { fmtNum } from "@/lib/units";
import { labelSep } from "@/lib/i18n-punctuation";

type Props = {
  stripes: { year: number; value: number }[];
  ariaLabel: string;
  firstLabel: string;
  lastLabel: string;
  /** BCP-47-Tag der Seite. Das Dezimaltrennzeichen der Jahrestemperaturen gehoert der Sprache:
   *  `toFixed(1)` schrieb bis v1.36.60 "10.4 °C" in den Streifen-Tooltip UND in die sr-only-
   *  Tabelle darunter — in 28 Sprachen, die ein Komma schreiben. Die Tabelle wiegt dabei
   *  schwerer als der Tooltip: sie ist der Text, den Vorleser und Crawler sehen. */
  tag: string;
};

// RdBu-style 5-stop diverging ramp; t in [-1, 1] (negative = cooler, positive = warmer).
const STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [5, 48, 97]],
  [0.25, [67, 147, 195]],
  [0.5, [247, 247, 247]],
  [0.75, [214, 96, 77]],
  [1.0, [103, 0, 31]],
];
function divColor(t: number): string {
  const x = Math.max(0, Math.min(1, (t + 1) / 2));
  let a = STOPS[0], b = STOPS[STOPS.length - 1];
  for (let i = 0; i < STOPS.length - 1; i++) {
    if (x >= STOPS[i][0] && x <= STOPS[i + 1][0]) { a = STOPS[i]; b = STOPS[i + 1]; break; }
  }
  const span = b[0] - a[0] || 1;
  const f = (x - a[0]) / span;
  const c = (i: number) => Math.round(a[1][i] + (b[1][i] - a[1][i]) * f);
  return `rgb(${c(0)}, ${c(1)}, ${c(2)})`;
}

export function WarmingStripes({ stripes, ariaLabel, firstLabel, lastLabel, tag }: Props) {
  const reduce = useReducedMotion();
  const oneDp = (v: number) => fmtNum(v, tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const mean = stripes.reduce((s, d) => s + d.value, 0) / Math.max(1, stripes.length);
  const maxAbs = Math.max(0.1, ...stripes.map((d) => Math.abs(d.value - mean)));

  return (
    <div>
      {/* Perf: ONE viewport observer on the container (variants + staggerChildren) instead of one
          per stripe — a series can be 30–70 years, so this avoids dozens of IntersectionObservers. */}
      <motion.div
        className="flex h-16 w-full overflow-hidden rounded-xl ring-1 ring-veil-strong"
        role="img"
        aria-label={ariaLabel}
        {...(reduce ? {} : { initial: "hidden", whileInView: "show", viewport: { once: true }, variants: { show: { transition: { staggerChildren: 0.012 } } } })}
      >
        {stripes.map((d) => (
          <motion.span
            key={d.year}
            className="h-full flex-1"
            style={{ background: divColor((d.value - mean) / maxAbs) }}
            title={`${d.year}${labelSep(tag)}${oneDp(d.value)} °C`}
            {...(reduce ? {} : { variants: { hidden: { opacity: 0 }, show: { opacity: 1 } }, transition: { duration: 0.35 } })}
          />
        ))}
      </motion.div>
      <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-ink-dim">
        <span>{firstLabel}</span>
        <span>{lastLabel}</span>
      </div>
      {/* Screen-reader + crawler equivalent — the stripes are role="img", so expose the
          per-year annual means as a table. */}
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {stripes.map((d) => (
            <tr key={d.year}>
              <th scope="row">{d.year}</th>
              <td>{oneDp(d.value)} °C</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
