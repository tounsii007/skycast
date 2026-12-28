"use client";

// Reusable per-day min→max temperature range chart: one vertical bar per day spanning its
// low→high on a shared temperature domain, coloured by the tempColor ramp, with an optional
// precip-probability indicator. Replaces bare day-by-day tables in the SEO leaf views.
// Server passes serializable numbers + PRE-LOCALIZED labels; colours come from tempColor.
import { Droplets } from "lucide-react";
import { tempColor, tempInk } from "@/lib/units";

export type RangeDay = {
  label: string;        // primary (e.g. weekday)
  sublabel?: string;    // secondary (e.g. short date)
  high: number | null;
  low: number | null;
  highLabel: string;
  lowLabel: string;
  precip?: number;      // 0–100 probability (or mm) for the indicator height
  precipLabel?: string; // shown under the bar
};

const H = 132; // track height in px

// Optional localized column headers for the screen-reader / crawler table.
export type RangeColLabels = { day: string; high?: string; low?: string; precip?: string };

export function DayRangeChart({ days, ariaLabel, colLabels }: { days: RangeDay[]; ariaLabel: string; colLabels?: RangeColLabels }) {
  const temperatures = days.flatMap(day => [day.low, day.high]).filter(value => value !== null);
  const dMin = Math.min(...temperatures) - 2;
  const dMax = Math.max(...temperatures) + 2;
  const span = Math.max(1, dMax - dMin);
  const y = (v: number) => H * (1 - (v - dMin) / span);
  const hasPrecip = days.some((d) => d.precipLabel);

  return (
    <>
    {/* Screen-reader + crawler equivalent of the visual chart: the same values as a table
        (the chart itself is role="img", so its inner text is not announced). */}
    <table className="sr-only">
      <caption>{ariaLabel}</caption>
      <thead>
        <tr>
          <th scope="col">{colLabels?.day ?? "Day"}</th>
          <th scope="col">{colLabels?.high ?? "High"}</th>
          <th scope="col">{colLabels?.low ?? "Low"}</th>
          {hasPrecip && <th scope="col">{colLabels?.precip ?? "Precipitation"}</th>}
        </tr>
      </thead>
      <tbody>
        {days.map((d, i) => (
          <tr key={i}>
            <th scope="row">{d.label}{d.sublabel ? ` ${d.sublabel}` : ""}</th>
            <td>{d.highLabel}</td>
            <td>{d.lowLabel}</td>
            {hasPrecip && <td>{d.precipLabel ?? "—"}</td>}
          </tr>
        ))}
      </tbody>
    </table>
    <div className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-brand" tabIndex={0} role="img" aria-label={ariaLabel}>
      <div className="flex min-w-max items-end gap-2 sm:gap-2.5">
        {days.map((d, i) => {
          const high = d.high ?? d.low;
          const low = d.low ?? d.high;
          return (
            <div key={i} className="flex w-10 shrink-0 flex-col items-center sm:w-11">
              <span className="tnum text-[11px] font-semibold" style={{ color: d.high === null ? undefined : tempInk(d.high) }}>{d.highLabel}</span>
              <div className="relative mt-1 w-2.5" style={{ height: H }}>
                {high !== null && low !== null && <span
                  className="absolute left-0 w-full rounded-full"
                  style={{ top: y(high), height: d.high === null || d.low === null ? 3 : Math.max(6, y(low) - y(high)), background: `linear-gradient(180deg, ${tempColor(high)}, ${tempColor(low)})` }}
                />}
              </div>
              <span className="tnum mt-1 text-[11px] text-ink-dim">{d.lowLabel}</span>
              {d.precipLabel && (
                // Das Lucide-Tropfensymbol in der Theme-Farbe `info`, wie die Regenwerte auf
                // Uebersicht und Wetterseite — statt eines Emojis in festem sky-400, das im hellen
                // Modus kaum lesbar war (22.09.2026).
                <span className="mt-1.5 inline-flex items-center gap-0.5 text-[10px] text-info" title={d.precipLabel}>
                  <Droplets className="size-2.5 shrink-0" aria-hidden="true" />{d.precipLabel}
                </span>
              )}
              <span className="mt-1 text-center text-[10px] font-medium leading-tight text-ink-soft">{d.label}</span>
              {d.sublabel && <span className="text-center text-[10px] leading-tight text-ink-dim">{d.sublabel}</span>}
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
}
