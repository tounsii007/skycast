"use client";

import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { localizedCondition } from "@/lib/weather-codes";
import { fmtTemp } from "@/lib/units";
import { useLocale } from "@/lib/i18n";
import { numRange } from "@/lib/i18n-punctuation";
import type { UnitSystem } from "@/lib/types";
import type { OutlookDay } from "./OutlookStrip";

/**
 * The selected day's national summary (temperature range + dominant condition)
 * as a compact HORIZONTAL chip that sits in the controls row next to the country
 * picker. Was a card floating over the map's top-right corner; moving it off the
 * canvas frees that area for more city labels. The country is NOT repeated here
 * (the picker beside it already shows the flag + name).
 */
export function OutlookSummary({ day, units }: { day: OutlookDay | null; units: UnitSystem }) {
  const { code, tag } = useLocale();
  if (!day) return null;
  const condition = localizedCondition(day.weatherCode, code);
  const range = numRange(fmtTemp(day.tempMin, units, true, tag), fmtTemp(day.tempMax, units, true, tag), tag);
  return (
    <span
      className="inline-flex items-center gap-2 rounded-2xl glass px-3 py-1.5"
      role="group"
      aria-label={`${range}, ${condition}`}
    >
      <span className="tnum text-sm font-bold text-ink-soft" aria-hidden="true">{range}</span>
      <AnimatedWeatherIcon
        code={day.weatherCode}
        isDay
        temp={day.tempMax}
        label={condition}
        className="size-5 shrink-0"
      />
      <span className="hidden text-sm font-medium text-ink-soft sm:inline" aria-hidden="true">{condition}</span>
    </span>
  );
}
