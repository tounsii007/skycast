"use client";

import { m as motion } from "framer-motion";
import { Activity, Bike, Flame, Footprints, Tent } from "lucide-react";
import { Gauge } from "@/components/ui/Gauge";
import type { Activity as Act } from "@/lib/seo/activity-score";
import { labelSep } from "@/lib/i18n-punctuation";

const ICONS: Record<Act, typeof Activity> = {
  hiking: Footprints,
  running: Activity,
  cycling: Bike,
  camping: Tent,
  grilling: Flame,
};

export interface OutdoorItem {
  key: Act;
  label: string;
  today: number;
  color: string;
  bandLabel: string;
  bestDayLabel: string;
  days: Array<{ label: string; score: number; color: string }>;
}

export function OutdoorBoard({ items, bestDayLabel = "Best day:", lang }: { items: OutdoorItem[]; bestDayLabel?: string; lang: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((it, idx) => {
        const Icon = ICONS[it.key];
        return (
          <motion.div
            key={it.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.07, 0.4), duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="rounded-3xl glass p-5"
          >
            <div className="flex items-center gap-4">
              <Gauge
                value={it.today}
                max={100}
                color={it.color}
                size={104}
                thickness={9}
                name={it.label}
                labelNode={<span className="tnum text-2xl font-bold" style={{ color: it.color }}>{it.today}<span className="text-[11px] font-normal text-ink-dim">/100</span></span>}
                sublabel={it.bandLabel}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Icon className="size-4 shrink-0" style={{ color: it.color }} aria-hidden="true" />
                  {it.label}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{bestDayLabel} <span className="font-medium text-ink-soft">{it.bestDayLabel}</span></div>
                {/* 7-day score strip — animated bars, height = score. */}
                <div className="mt-2 flex items-end gap-1" aria-hidden="true">
                  {it.days.map((d, di) => (
                    <div key={di} className="flex flex-1 flex-col items-center gap-1" title={`${d.label}${labelSep(lang)}${d.score}/100`}>
                      <div className="flex h-10 w-full items-end overflow-hidden rounded-[3px] bg-veil">
                        <motion.div
                          className="w-full rounded-[3px]"
                          style={{ background: d.color }}
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(6, d.score)}%` }}
                          transition={{ delay: Math.min(idx * 0.07 + di * 0.03, 0.7), duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                        />
                      </div>
                      <span className="text-[10px] text-ink-dim">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
