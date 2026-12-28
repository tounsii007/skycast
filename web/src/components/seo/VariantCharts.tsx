"use client";

// Client wrappers for the forecast-variant diagrams. CityWeather is a SERVER
// component, and the shared chart primitives (BarSeries/Sparkline/HeatStrip) are
// client components that take FUNCTION props (color/tickLabel/formatValue/tip) —
// which cannot cross the server→client boundary. These wrappers accept only
// serialisable data (arrays + strings) and supply the function props internally.
import { BarSeries } from "@/components/ui/BarSeries";
import { Sparkline } from "@/components/ui/Sparkline";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";

const round = (n: number) => Math.round(n);
// Intensity-ramped blue for rain-probability bars (shared with the dashboard).
const precipColor = (v: number) => `rgba(76, 201, 255, ${(0.3 + (0.55 * Math.min(v, 100)) / 100).toFixed(2)})`;

/** Hourly (or daily) rain-probability bars — the practical "when will it rain". */
export function PrecipBars({ values, labels, label }: { values: Array<number | null>; labels: string[]; label: string }) {
  return (
    <div className="mt-4">
      <div className="mb-1.5 text-xs font-medium text-ink-dim">{label}</div>
      <BarSeries
        values={values}
        max={100}
        color={precipColor}
        times={labels}
        height={40}
        tickEvery={Math.max(4, Math.round(values.length / 6))}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={label}
        formatValue={(v) => `${round(v)}%`}
      />
    </div>
  );
}

/** 14-day temperature trend: daily max (hot) with the min (cold) overlaid. */
export function TempTrend({
  maxVals, minVals, labels, condLabels, tempLabel, highLabel, lowLabel,
}: { maxVals: number[]; minVals: number[]; labels: string[]; condLabels: string[]; tempLabel: string; highLabel: string; lowLabel: string }) {
  return (
    <>
      <div className="mt-3">
        <Sparkline
          values={maxVals}
          // Both curves mark their own warmest and coldest day (with the day), in their colour.
          overlaySeries={{ values: minVals, color: ACCENTS.cold, format: (n) => `${round(n)}°` }}
          formatValue={(n) => `${round(n)}°`}
          color={ACCENTS.hot}
          height={90}
          interactive
          ariaLabel={tempLabel}
          times={labels}
          tip={(i) => ({ label: labels[i], value: `${round(maxVals[i])}°`, sub: condLabels[i], delta: `${round(minVals[i])}°`, deltaColor: ACCENTS.cold, accent: ACCENTS.hot })}
        />
      </div>
      <div className="mt-1.5 flex items-center gap-4 text-[10px] text-ink-dim">
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-[3px] w-3.5 rounded-full" style={{ background: ACCENTS.hot }} aria-hidden="true" />{highLabel}</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-[3px] w-3.5 rounded-full" style={{ background: ACCENTS.cold }} aria-hidden="true" />{lowLabel}</span>
      </div>
    </>
  );
}

/** Per-day max wind bars (calm→gale colour ramp) — the "which days are windy". */
export function WindBars({
  values, labels, label, unit, showLabel = true,
}: { values: number[]; labels: string[]; label: string; unit: string; /** false where the card heading already names it. */ showLabel?: boolean }) {
  const max = Math.max(...values, 10);
  return (
    <div className="mt-4">
      {showLabel && <div className="mb-1.5 text-xs font-medium text-ink-dim">{label}</div>}
      <BarSeries
        values={values}
        max={max}
        color={(v) => (v >= 50 ? ACCENTS.bad : v >= 28 ? ACCENTS.warn : v >= 12 ? ACCENTS.info : ACCENTS.teal)}
        times={labels}
        height={44}
        tickEvery={Math.max(2, Math.round(values.length / 7))}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={label}
        formatValue={(v) => `${round(v)} ${unit}`}
      />
    </div>
  );
}

/** 48-hour temperature heatmap ribbon (one colour-ramped cell per hour). */
export function HourHeatStrip({ temps, labels, isDay, tempLabel }: { temps: number[]; labels: string[]; isDay: boolean[]; tempLabel: string }) {
  return (
    <HeatStrip
      values={temps}
      colorFor={tempColor}
      times={labels}
      isDay={isDay}
      height={34}
      className="mt-3"
      formatValue={(v) => `${round(v)}°`}
      tickEvery={8}
      tickLabel={(i) => labels[i] ?? ""}
      ariaLabel={tempLabel}
    />
  );
}
