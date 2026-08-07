"use client";

// Horizontal temperature bar-ranking for /weather-records/<country>: each ranked city gets a
// bar whose length ∝ its temperature on the shared [min,max] domain, coloured by the tempColor
// ramp — far more scannable than the old text <ol>. Rows are links to the city forecast. Server
// passes serializable rows + PRE-LOCALIZED labels; colours + widths computed client-side.
import { m as motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { tempColor } from "@/lib/units";

export type RankRow = { city: string; cond: string; temp: number; tempLabel: string; href: string; rankLabel: string };

const MEDAL = ["#f5c451", "#cdd5e0", "#cd8e57"];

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
            <Link href={r.href} className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition hover:bg-white/[0.035]">
              <span className={`w-5 shrink-0 text-center text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{r.rankLabel}</span>
              <span className="w-24 shrink-0 truncate text-sm text-ink group-hover:text-brand sm:w-32">{r.city}</span>
              <span className="relative h-5 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${tempColor(min)}55, ${tempColor(r.temp)})` }}
                  {...(reduce
                    ? { style: { width: `${pct(r.temp)}%`, background: `linear-gradient(90deg, ${tempColor(min)}55, ${tempColor(r.temp)})` } }
                    : { initial: { width: 0 }, whileInView: { width: `${pct(r.temp)}%` }, viewport: { once: true }, transition: { duration: 0.6, delay: Math.min(i * 0.03, 0.5), ease: "easeOut" } })}
                />
              </span>
              <span className="hidden w-24 shrink-0 truncate text-right text-xs text-ink-dim sm:inline">{r.cond}</span>
              <span className="tnum w-12 shrink-0 text-right text-sm font-semibold" style={{ color: tempColor(r.temp) }}>{r.tempLabel}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
