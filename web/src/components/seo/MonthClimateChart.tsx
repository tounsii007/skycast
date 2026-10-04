"use client";

// The twelve-month temperature chart of /best-time-to-visit.
//
// THE BUG IT REPLACES. The old chart was `AnimatedBars`, which draws a bar as `value / max` of a
// track whose floor is zero — and the caller handed it `Math.max(0, round(mean))`. Everything at
// or below freezing therefore drew NOTHING, and `AnimatedBars` prints no number for a zero value
// either, so the column was simply blank. On a page whose entire job is "when should I go", the
// cold months of Reykjavik, Moscow, Calgary and Ulaanbaatar were invisible, and the one month a
// visitor most needs warning about was the one the chart left out. Yakutsk drew four bars out of
// twelve.
//
// WHAT IT DRAWS INSTEAD. A climograph column per month, from the average daily LOW to the average
// daily HIGH, on an axis that includes zero whenever the year crosses it, with the freezing line
// ruled across. The column is filled in its comfort-band colour, so the chart still answers
// "which months are pleasant" at a glance — it just no longer has to pretend the year starts at
// 0 °C. Where a brief carries no high/low (cached before those fields existed) the column
// collapses to a tick at the 24-hour mean, which is honest about carrying one figure, not three.
//
// NO SVG, NO TRIGONOMETRY: plain percentage-positioned boxes. Charts in this house that compute
// coordinates in JS have drifted between Node and the browser at the last bit and torn hydration
// (see svg-trig-hydration-drift); percentages of a flex track cannot.

import { HoverTip } from "@/components/ui/chart-tooltip";
import { tint } from "@/lib/colors";
import { fmtNum } from "@/lib/units";

export interface ClimateColumn {
  /** Localized short month name. */
  label: string;
  /** Localized long month name, for the spoken label. */
  long: string;
  mean: number | null;
  high: number | null;
  low: number | null;
  /** The comfort-band colour for this month. */
  color: string;
  /** Localized band word, for the spoken label. */
  bandLabel: string;
  /** True for the months inside the recommended window — they get the ring. */
  best?: boolean;
}

export interface ClimateChartLabels {
  high: string;
  low: string;
  /** Label for the freezing rule, e.g. "0 °C". Only drawn when the year crosses it. */
  freezing: string;
  /** "Best window to go" — appended to the spoken label of a window month. */
  bestWindow: string;
}

const nn = (x: number | null | undefined): x is number => x != null && Number.isFinite(x);

/** Nice-ish rounding outwards to a multiple of 5, so the axis does not end on 23.4 °C. */
const floor5 = (v: number) => Math.floor(v / 5) * 5;
const ceil5 = (v: number) => Math.ceil(v / 5) * 5;

export function MonthClimateChart({
  columns,
  labels,
  height = 132,
  lang,
}: {
  columns: ClimateColumn[];
  labels: ClimateChartLabels;
  height?: number;
  /** Page language. Numbers go through `fmtNum`, which pins ar/fa to Latin digits — the standing
   *  product decision for every locale (lib/units). A formatter cannot be passed in as a prop:
   *  this is a client component, and a function does not cross the server boundary. */
  lang: string;
}) {
  const fmt = (v: number) => fmtNum(v, lang);
  const lows = columns.map((c) => (nn(c.low) ? c.low : c.mean)).filter(nn);
  const highs = columns.map((c) => (nn(c.high) ? c.high : c.mean)).filter(nn);
  if (!lows.length || !highs.length) return null;

  // The axis always contains every column AND zero whenever the year reaches it, because the
  // freezing line is the one reference a travel reader brings with them.
  const dataMin = Math.min(...lows);
  const dataMax = Math.max(...highs);
  const min = floor5(Math.min(dataMin, dataMax >= 0 && dataMin <= 0 ? 0 : dataMin));
  const max = ceil5(Math.max(dataMax, dataMin >= 0 ? dataMax : 0));
  const span = Math.max(1, max - min);
  const pct = (v: number) => ((max - v) / span) * 100; // distance from the TOP, %
  const crossesZero = min < 0 && max > 0;

  return (
    <div className="mt-3">
      <div className="relative" style={{ height }}>
        {/* The freezing rule. Drawn behind the columns, labelled at the start edge so the label
            never sits under a column; only present when the year actually crosses it. */}
        {crossesZero && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border-strong"
              style={{ top: `${pct(0)}%` }}
            />
            {/* text-ink-soft, not text-ink-dim: the dim token measured 3.98:1 on bg-veil-strong in
                the DARK theme (04.10.2026), and 9 px needs 4.5. Caught by the contrast probe on a
                label this round had just introduced. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute start-0 z-10 -translate-y-1/2 rounded bg-veil-strong px-1 text-[9px] font-medium leading-tight text-ink-soft tnum"
              style={{ top: `${pct(0)}%` }}
              dir="ltr"
            >
              {labels.freezing}
            </span>
          </>
        )}
        <div className="flex h-full items-stretch gap-0.5 sm:gap-1.5">
          {columns.map((c, i) => {
            const hi = nn(c.high) ? c.high : c.mean;
            const lo = nn(c.low) ? c.low : c.mean;
            const hasRange = nn(c.high) && nn(c.low) && c.high > c.low;
            const aria = [
              c.long,
              c.bandLabel,
              hasRange ? `${labels.high} ${fmt(c.high as number)}°, ${labels.low} ${fmt(c.low as number)}°` : nn(c.mean) ? `${fmt(c.mean)}°` : "",
              c.best ? labels.bestWindow : "",
            ].filter(Boolean).join(" · ");
            return (
              <HoverTip
                key={i}
                className="flex min-w-0 flex-1 items-stretch"
                ariaLabel={aria}
                tip={{
                  label: c.long,
                  value: hasRange ? `${fmt(c.low as number)}° / ${fmt(c.high as number)}°` : nn(c.mean) ? `${fmt(c.mean)}°` : "—",
                  sub: c.bandLabel,
                  accent: c.color,
                }}
              >
                <span className="relative block h-full w-full rounded bg-veil">
                  {nn(hi) && nn(lo) && (
                    <>
                      <span
                        className="absolute inset-x-0 rounded transition-[filter] duration-200 group-hover:brightness-125 group-hover:saturate-[1.4]"
                        style={{
                          top: `${pct(hi)}%`,
                          // A month whose high and low coincide (or a mean-only brief) still needs
                          // a visible mark: 4 px of track, not a zero-height box.
                          height: `max(4px, ${Math.max(0, pct(lo) - pct(hi))}%)`,
                          background: `linear-gradient(180deg, ${c.color}, ${tint(c.color, 55)})`,
                          boxShadow: c.best ? `0 0 0 1.5px ${c.color}, 0 6px 16px -10px ${c.color}` : undefined,
                        }}
                        aria-hidden="true"
                      />
                      {/* The 24-hour mean as a hairline across the column — the figure the month
                          table's rainfall and comfort rows are keyed to, so it belongs on the
                          chart rather than only in the tooltip. */}
                      {nn(c.mean) && hasRange && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 h-px bg-white/55 mix-blend-overlay"
                          style={{ top: `${pct(c.mean)}%` }}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -translate-y-full text-center text-[9px] font-semibold leading-tight text-ink-soft tnum sm:text-[10px]"
                        style={{ top: `${pct(hi)}%` }}
                      >
                        {fmt(hi)}
                      </span>
                    </>
                  )}
                </span>
              </HoverTip>
            );
          })}
        </div>
      </div>
      <div className="mt-1 flex gap-0.5 sm:gap-1.5">
        {columns.map((c, i) => (
          <span key={i} className="min-w-0 flex-1 truncate text-center text-[9px] text-ink-dim sm:text-[10px]">{c.label}</span>
        ))}
      </div>
    </div>
  );
}
