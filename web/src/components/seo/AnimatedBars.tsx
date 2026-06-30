"use client";

import { m as motion } from "framer-motion";

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

/** A small animated vertical-bar strip (height = value/max), used by the vertical
 *  SEO pages (ski fresh-snow, etc.). Bars grow on mount via framer-motion. */
export function AnimatedBars({ bars, height = 60, unit = "" }: { bars: BarDatum[]; height?: number; unit?: string }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="flex items-end gap-1.5">
      {bars.map((b, i) => (
        <div key={i} className="group flex flex-1 cursor-default flex-col items-center gap-1">
          <span className="tnum text-[10px] text-ink-soft transition group-hover:text-ink">{b.value > 0 ? `${Math.round(b.value)}${unit}` : ""}</span>
          <div className="flex w-full items-end overflow-hidden rounded bg-white/[0.05]" style={{ height }}>
            <motion.div
              className="w-full rounded transition-[filter] duration-200 group-hover:brightness-125 group-hover:saturate-[1.4]"
              style={{ background: b.color }}
              initial={{ height: 0 }}
              animate={{ height: `${b.value > 0 ? Math.max((b.value / max) * 100, 8) : 0}%` }}
              transition={{ delay: Math.min(i * 0.05, 0.5), duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            />
          </div>
          <span className="text-[9px] text-ink-dim transition group-hover:text-ink-soft">{b.label}</span>
        </div>
      ))}
    </div>
  );
}
