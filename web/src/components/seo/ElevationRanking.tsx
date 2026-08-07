"use client";

// Horizontal elevation bar-ranking for the mountains hub's "highest summits" section: each peak
// gets a bar whose length ∝ its summit elevation, tinted by an altitude ramp (green → brown →
// grey → snow). Rows link to the per-summit page. Server passes serializable rows + PRE-LOCALIZED
// labels; widths + colours computed client-side. Reduced-motion aware.
import { m as motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";

export type PeakRow = { name: string; cc: string; elevM: number; elevLabel: string; href: string; rankLabel: string };

// Altitude tint: vegetation → rock → high rock → snow.
function altColor(m: number): string {
  if (m >= 5000) return "#e8eef7";
  if (m >= 3500) return "#b9c2d6";
  if (m >= 2000) return "#b08a5c";
  return "#5b9d63";
}

export function ElevationRanking({ rows, max, ariaLabel }: { rows: PeakRow[]; max: number; ariaLabel: string }) {
  const reduce = useReducedMotion();
  const span = Math.max(1, max);
  const pct = (m: number) => 12 + (Math.max(0, Math.min(1, m / span)) * 88);

  return (
    <ol className="mt-3 space-y-1" aria-label={ariaLabel}>
      {rows.map((r, i) => (
        <li key={r.href}>
          <Link href={r.href} className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition hover:bg-white/[0.035]">
            <span className="w-4 shrink-0 text-center text-[11px] tnum text-ink-dim">{r.rankLabel}</span>
            <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10"><Flag code={r.cc} /></span>
            <span className="w-24 shrink-0 truncate text-sm text-ink group-hover:text-brand sm:w-36">{r.name}</span>
            <span className="relative h-4 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
              <motion.span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: `linear-gradient(90deg, #6b788f66, ${altColor(r.elevM)})` }}
                {...(reduce
                  ? { style: { width: `${pct(r.elevM)}%`, background: `linear-gradient(90deg, #6b788f66, ${altColor(r.elevM)})` } }
                  : { initial: { width: 0 }, whileInView: { width: `${pct(r.elevM)}%` }, viewport: { once: true }, transition: { duration: 0.6, delay: Math.min(i * 0.04, 0.5), ease: "easeOut" } })}
              />
            </span>
            <span className="tnum w-16 shrink-0 text-right text-xs font-semibold text-ink">{r.elevLabel}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
