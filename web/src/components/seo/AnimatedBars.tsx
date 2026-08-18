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
export function AnimatedBars({ bars, height = 60, unit = "", tipUnit }: { bars: BarDatum[]; height?: number; unit?: string; tipUnit?: string }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const u = tipUnit ?? unit;
  const tipValue = (v: number) => `${Math.round(v)}${u ? ` ${u}` : ""}`;
  // Past a handful of bars there is no room for a per-bar unit on a phone: the
  // 12 monthly bars render "46mm" at ~29px each, so the strip wants ~418px of
  // the 338px a 412px-wide phone actually gives it. Flex items default to
  // min-width:auto and refuse to shrink below that label, so the trailing bars
  // used to land past the card edge — and with body{overflow-x:hidden} they
  // were clipped away rather than scrollable, silently hiding Nov+Dec. Drop the
  // inline unit past that point; the tooltip and the caption still carry it.
  const inlineUnit = bars.length > 8 ? "" : unit;
  return (
    <div className="flex items-end gap-1.5">
      {bars.map((b, i) => (
        <HoverTip
          key={i}
          className="flex min-w-0 flex-1 flex-col items-center gap-1"
          ariaLabel={`${b.label} ${tipValue(b.value)}`}
          tip={{ label: b.label, value: tipValue(b.value), accent: b.color }}
        >
          <span className="tnum w-full truncate text-center text-[10px] text-ink-soft transition group-hover:text-ink">{b.value > 0 ? `${Math.round(b.value)}${inlineUnit}` : ""}</span>
          <div className="flex w-full items-end overflow-hidden rounded bg-veil" style={{ height }}>
            <motion.div
              className="w-full rounded transition-[filter] duration-200 group-hover:brightness-125 group-hover:saturate-[1.4]"
              style={{ background: b.color }}
              initial={{ height: 0 }}
              animate={{ height: `${b.value > 0 ? Math.max((b.value / max) * 100, 8) : 0}%` }}
              transition={{ delay: Math.min(i * 0.05, 0.5), duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            />
          </div>
          <span className="w-full truncate text-center text-[9px] text-ink-dim transition group-hover:text-ink-soft">{b.label}</span>
        </HoverTip>
      ))}
    </div>
  );
}
