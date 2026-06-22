"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtTemp } from "@/lib/units";
import { cn } from "@/lib/cn";

/**
 * The DAY's low / high temperature as a compact "↓min ↑max" chip, so every card
 * frames its data against today's range at a glance. Defaults to the current
 * location's daily extremes (forecast.daily[0]); pass explicit `min`/`max` for a
 * card that represents a DIFFERENT place (an outlook country, a travel city).
 * One role="img" with a spoken "low X, high Y" label; the arrows are decorative.
 */
export function DayHiLo({ min, max, className }: { min?: number; max?: number; className?: string }) {
  const { forecast } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  const today = forecast?.daily?.[0];
  const lo = min ?? today?.tempMin;
  const hi = max ?? today?.tempMax;
  if (lo == null || hi == null || !Number.isFinite(lo) || !Number.isFinite(hi)) return null;
  return (
    <div
      className={cn("tnum flex shrink-0 items-center gap-2 text-[11px] text-ink-soft", className)}
      role="img"
      aria-label={`${t("chart.low")} ${fmtTemp(lo, units, true, tag)}, ${t("chart.high")} ${fmtTemp(hi, units, true, tag)}`}
    >
      <span className="flex items-center gap-0.5" aria-hidden="true">
        <ArrowDown className="size-3 text-cold" />
        {fmtTemp(lo, units, true, tag)}
      </span>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        <ArrowUp className="size-3 text-hot" />
        {fmtTemp(hi, units, true, tag)}
      </span>
    </div>
  );
}
