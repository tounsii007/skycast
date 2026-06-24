"use client";

import { Sparkline } from "@/components/ui/Sparkline";
import { useLocale } from "@/lib/i18n";
import { fmtZoned } from "@/lib/units";

interface Props {
  /** ISO hour strings — naive-local (Open-Meteo) or UTC-Z (met.no fallback). */
  times: string[];
  temps: number[];
  /** Precip probability % per hour (for the labels below). */
  precip: number[];
  /** City name — for the chart's accessible label. */
  label: string;
  /** City IANA / Etc-GMT timezone, so hours render in the CITY's local time
   *  instead of UTC (the met.no fallback ships UTC-Z strings). */
  timezone: string;
}

/** Interactive next-24h temperature curve embedded in the (server-rendered) city
 *  page — hydrated from the server's forecast so the static SEO page also gives
 *  visitors a real, scrubbable chart. Hours render in the city's local time. */
export function CityHourly({ times, temps, precip, label, timezone }: Props) {
  const { tag } = useLocale();
  // Each hour in the CITY's local time. A raw slice would show UTC on the met.no
  // fallback (its strings end in "Z"); fmtZoned converts using the city zone, so
  // both the axis ticks and the scrub tooltip read e.g. "20:00", never "…18:00Z".
  const local = times.map(
    (t) => fmtZoned(t, tag, { hour: "2-digit", minute: "2-digit", hour12: false }, timezone) || t.slice(11, 16),
  );
  const ticks = [0, 4, 8, 12, 16, 20, 23].filter((i) => i < local.length);
  const maxPrecip = Math.max(...precip, 0);
  return (
    <div>
      <Sparkline
        values={temps}
        interactive
        zeroBaseline={false}
        height={96}
        strokeWidth={2.5}
        ariaLabel={`Hourly temperature forecast for ${label}`}
        formatValue={(n) => `${Math.round(n)}°C`}
        tip={(i) => ({ label: local[i], value: `${Math.round(temps[i])}°C` })}
        className="w-full"
      />
      <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-ink-dim">
        {ticks.map((i) => (
          <span key={i}>{local[i]}</span>
        ))}
      </div>
      {maxPrecip > 0 && (
        <p className="mt-1 text-[11px] text-ink-dim">Peak rain chance in the next 24 h: {Math.round(maxPrecip)}%.</p>
      )}
    </div>
  );
}
