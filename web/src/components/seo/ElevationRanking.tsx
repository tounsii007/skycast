"use client";

// Horizontal elevation bar-ranking for the mountains hub's "highest summits" section: each peak
// gets a bar whose length ∝ its summit elevation, tinted by an altitude ramp (green → brown →
// grey → snow). Rows link to the per-summit page. Server passes serializable rows + PRE-LOCALIZED
// labels; widths + colours computed client-side. Reduced-motion aware.
import { m as motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { tint } from "@/lib/colors";

export type PeakRow = { name: string; cc: string; elevM: number; elevLabel: string; href: string; rankLabel: string };

/**
 * Altitude tint: vegetation → rock → high rock → snow — ueber THEME-MARKEN.
 *
 * Vorher feste Hex-Werte, im dunklen Thema gewaehlt. Gemessen am 04.10.2026 auf /mountains im
 * HELLEN Thema, Balkenende gegen sein eigenes Gleis (rgb(223,226,234)): 1,11:1 fuer die Stufe
 * ab 5.000 m, 1,38:1 ab 3.500 m, 2,44 und 2,51 fuer die beiden unteren. Eine
 * bedeutungstragende Grafik braucht 3:1 — und die oberste Stufe traegt die zwoelf
 * Achttausender, also genau die Zeilen, um die es in dieser Rangliste geht.
 */
function altColor(m: number): string {
  if (m >= 5000) return "var(--color-alt-snow)";
  if (m >= 3500) return "var(--color-alt-rock-high)";
  if (m >= 2000) return "var(--color-alt-rock)";
  return "var(--color-alt-veg)";
}

export function ElevationRanking({ rows, max, ariaLabel }: { rows: PeakRow[]; max: number; ariaLabel: string }) {
  const reduce = useReducedMotion();
  const span = Math.max(1, max);
  const pct = (m: number) => 12 + (Math.max(0, Math.min(1, m / span)) * 88);

  return (
    <ol className="mt-3 space-y-1" aria-label={ariaLabel}>
      {rows.map((r, i) => (
        <li key={r.href}>
          {/* AUF DEM TELEFON ZWEI ZEILEN, AB `sm` EINE. Die Reihe war EIN Flex-Streifen mit vier
              festen Breiten: Rang 16 px, Flagge 24 px, Name 96 px, Hoehe 64 px, dazu 30 px
              Abstaende. Bei 320 px ist die Karte innen 246 px breit — 200 + 30 = 230 davon waren
              vergeben, und der Balken, der die einzige Aussage dieser Ansicht traegt, bekam
              GENAU 0 px (nachgemessen am 24.09.2026). Gleichzeitig reichten dem Namen seine
              96 px nicht: "Kangchenjunga" braucht 108.
              Ein Raster loest beides auf einmal. Unter `sm` steht der Name ueber zwei Spalten
              (186 px) in der ersten Zeile, und Balken (172 px) und Hoehe teilen sich die zweite;
              ab `sm` traegt dieselbe Reihe fuenf Spalten und sieht aus wie zuvor. */}
          <Link href={r.href} className="group grid grid-cols-[1rem_1.5rem_1fr_4rem] items-center gap-x-2.5 gap-y-1.5 rounded-lg px-1.5 py-1.5 transition hover:bg-veil sm:grid-cols-[1rem_1.5rem_9rem_1fr_4rem]">
            <span className="w-4 shrink-0 text-center text-[11px] tnum text-ink-dim">{r.rankLabel}</span>
            <span className="flag-dot"><Flag code={r.cc} /></span>
            <span className="col-span-2 min-w-0 truncate text-sm text-ink group-hover:text-brand sm:col-span-1">{r.name}</span>
            <span className="relative col-span-3 h-4 overflow-hidden rounded-full bg-veil-strong sm:col-span-1">
              <motion.span
                className="absolute inset-y-0 start-0 rounded-full rtl:-scale-x-100"
                style={{ background: `linear-gradient(90deg, ${tint(altColor(r.elevM), 45)}, ${altColor(r.elevM)})` }}
                {...(reduce
                  ? { style: { width: `${pct(r.elevM)}%`, background: `linear-gradient(90deg, ${tint(altColor(r.elevM), 45)}, ${altColor(r.elevM)})` } }
                  : { initial: { width: 0 }, whileInView: { width: `${pct(r.elevM)}%` }, viewport: { once: true }, transition: { duration: 0.6, delay: Math.min(i * 0.04, 0.5), ease: "easeOut" } })}
              />
            </span>
            <span className="tnum text-end text-xs font-semibold text-ink">{r.elevLabel}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
