"use client";

import { Sparkline } from "@/components/ui/Sparkline";

interface Props {
  /** ISO local hour strings (…THH:MM). */
  times: string[];
  temps: number[];
  /** Precip probability % per hour (for the labels below). */
  precip: number[];
  /** City name — for the chart's accessible label. */
  label: string;
}

/** Interactive next-24h temperature curve embedded in the (server-rendered) city
 *  page — hydrated from the server's forecast so the static SEO page also gives
 *  visitors a real, scrubbable chart. */
export function CityHourly({ times, temps, precip, label }: Props) {
  const hhmm = times.map((t) => t.slice(11, 16));
  const ticks = [0, 4, 8, 12, 16, 20, 23].filter((i) => i < hhmm.length);
  const maxPrecip = Math.max(...precip, 0);
  return (
    <div>
      <Sparkline
        values={temps}
        times={times}
        interactive
        zeroBaseline={false}
        height={96}
        strokeWidth={2.5}
        ariaLabel={`Hourly temperature forecast for ${label}`}
        formatValue={(n) => `${Math.round(n)}°C`}
        className="w-full"
      />
      <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-ink-dim">
        {ticks.map((i) => (
          <span key={i}>{hhmm[i]}</span>
        ))}
      </div>
      {maxPrecip > 0 && (
        <p className="mt-1 text-[11px] text-ink-dim">Peak rain chance in the next 24 h: {Math.round(maxPrecip)}%.</p>
      )}
    </div>
  );
}
