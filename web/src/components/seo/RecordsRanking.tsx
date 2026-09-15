"use client";

// Horizontal temperature bar-ranking for /weather-records/<country>: each ranked city gets a
// bar whose length ∝ its temperature on the shared [min,max] domain, coloured by the tempColor
// ramp — far more scannable than the old text <ol>. Rows are links to the city forecast. Server
// passes serializable rows + PRE-LOCALIZED labels; colours + widths computed client-side.
import { m as motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { tempColor, tempInk } from "@/lib/units";
import { Flag } from "@/components/ui/Flag";

export type RankRow = { city: string; cc: string; cond: string; temp: number; tempLabel: string; href: string; rankLabel: string };

const MEDAL = ["var(--color-medal-gold)", "var(--color-medal-silver)", "var(--color-medal-bronze)"];

export function RecordsRanking({ rows, min, max, ariaLabel }: { rows: RankRow[]; min: number; max: number; ariaLabel: string }) {
  const reduce = useReducedMotion();
  const span = Math.max(1, max - min);
  const pct = (t: number) => 8 + (Math.max(0, Math.min(1, (t - min) / span)) * 92); // 8–100%

  return (
    <ol className="space-y-1" aria-label={ariaLabel}>
      {rows.map((r, i) => {
        const medal = MEDAL[i];
        return (
          <li key={r.href}>
            <Link href={r.href} className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition hover:bg-veil">
              <span className={`w-5 shrink-0 text-center text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{r.rankLabel}</span>
              <span className="flex w-24 shrink-0 items-center gap-1.5 text-sm text-ink group-hover:text-brand sm:w-32">
                <Flag code={r.cc} className="shrink-0" />
                <span className="truncate">{r.city}</span>
              </span>
              <span className="relative h-5 flex-1 overflow-hidden rounded-full bg-veil-strong">
                <motion.span
                  className="absolute inset-y-0 start-0 rounded-full rtl:-scale-x-100"
                  style={{ background: `linear-gradient(90deg, ${tempColor(min)}55, ${tempColor(r.temp)})` }}
                  {...(reduce
                    ? { style: { width: `${pct(r.temp)}%`, background: `linear-gradient(90deg, ${tempColor(min)}55, ${tempColor(r.temp)})` } }
                    : { initial: { width: 0 }, animate: { width: `${pct(r.temp)}%` }, transition: { duration: 0.6, delay: Math.min(i * 0.03, 0.5), ease: "easeOut" } })}
                />
              </span>
              <span className="hidden w-24 shrink-0 truncate text-end text-xs text-ink-dim sm:inline">{r.cond}</span>
              <span className="tnum w-12 shrink-0 text-end text-sm font-semibold" style={{ color: tempInk(r.temp) }}>{r.tempLabel}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
