// Server-rendered presentation for the per-city climate-CHANGE pages
// (/climate/<city>/future | temperature-change | heat-risk | rainfall-change).
//
// Everything here is a pure server component: the numbers are baked into the HTML
// (no client JS, no hydration) so the projection data is fully crawlable and the
// pages stay CWV-clean. Colour comes from the design-system tokens (theme-aware)
// except the warming-stripe/diverging ramp, which is a deliberate data encoding.
import type { ReactNode } from "react";
import { anomalyColor, type ProjMetric, type SeasonChange, type Season } from "@/lib/climate-projection";

export { anomalyColor };

/* --------------------------------- format ---------------------------------- */

export const signed = (v: number, digits = 1): string => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}`;
const signedInt = (v: number): string => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(Math.round(v))}`;
const num1 = (v: number): string => (Math.abs(v) >= 10 ? Math.round(v).toString() : v.toFixed(1));

/** Sentiment of a change, for colour: warming/more-heat/less-cold reads "hot", the
 *  reverse "cold"; precip changes are neutral-informational. */
type Tone = "hot" | "cold" | "wet" | "dry" | "neutral";
const toneColor: Record<Tone, string> = {
  hot: "var(--color-hot)",
  cold: "var(--color-cold)",
  wet: "var(--color-info)",
  dry: "var(--color-warn)",
  neutral: "var(--color-m-neutral)",
};

/* --------------------------------- chips ----------------------------------- */

export function DeltaChip({ metric, unit, tone, pct = false }: { metric: ProjMetric; unit: string; tone: Tone; pct?: boolean }) {
  const value = pct && metric.pctChange != null ? `${signedInt(metric.pctChange)} %` : `${signed(metric.delta)}${unit}`;
  const color = metric.delta === 0 ? "var(--color-m-neutral)" : toneColor[tone];
  return (
    <span className="tnum inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
      {value}
    </span>
  );
}

/** Small five-dot ensemble-agreement meter: how many of the models concur on the sign. */
export function AgreementMeter({ agreement, models }: { agreement: number; models: number }) {
  const filled = Math.round(agreement * 5);
  const pct = Math.round(agreement * 100);
  return (
    <span className="inline-flex items-center gap-1" title={`${Math.round(agreement * models)} of ${models} models agree on the direction of change`}>
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i < filled ? "var(--color-good)" : "color-mix(in srgb, var(--color-m-neutral) 30%, transparent)" }} />
        ))}
      </span>
      <span className="text-[10px] text-ink-dim">{pct}% agree</span>
    </span>
  );
}

/* ------------------------------- change card ------------------------------- */

export interface ChangeCardProps {
  label: string;
  sub: string;
  metric: ProjMetric;
  unit: string;
  tone: Tone;
  models: number;
  pct?: boolean;
  /** How to render the baseline/future numbers (default one decimal). */
  format?: (v: number) => string;
}

/** A single indicator's baseline → future story: the two period values, the change
 *  chip, the model-spread range, and the ensemble-agreement meter. */
export function ChangeCard({ label, sub, metric, unit, tone, models, pct = false, format = num1 }: ChangeCardProps) {
  const rangeLow = pct ? null : `${signed(metric.deltaLow)}`;
  const rangeHigh = pct ? null : `${signed(metric.deltaHigh)}`;
  return (
    <div className="inset-surface flex flex-col rounded-2xl p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{label}</span>
        <DeltaChip metric={metric} unit={unit} tone={tone} pct={pct} />
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="tnum text-lg font-semibold text-ink-soft">{format(metric.baseline)}{unit}</span>
        <span className="text-ink-dim" aria-hidden>→</span>
        <span className="tnum text-2xl font-bold text-ink">{format(metric.future)}{unit}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-ink-soft">{sub}</p>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2">
        {rangeLow != null ? (
          <span className="tnum text-[10px] text-ink-dim" title="Range across the individual climate models">
            models {rangeLow}{unit} … {rangeHigh}{unit}
          </span>
        ) : (
          <span className="text-[10px] text-ink-dim">{metric.baseline}{unit} baseline</span>
        )}
        <AgreementMeter agreement={metric.agreement} models={models} />
      </div>
    </div>
  );
}

/* ---------------------------- warming stripes ------------------------------ */

/** The iconic "warming stripes": one vertical band per year, coloured by that year's
 *  temperature anomaly against the baseline mean. Pure SVG, fully server-rendered. */
export function WarmingStripes({ trajectory, baselineMean, height = 56 }: { trajectory: Array<{ year: number; temp: number }>; baselineMean: number; height?: number }) {
  if (!trajectory.length) return null;
  const first = trajectory[0].year;
  const last = trajectory[trajectory.length - 1].year;
  const span = Math.max(1, last - first);
  const w = 1000;
  const bw = w / (span + 1);
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="h-14 w-full rounded-lg" role="img" aria-label={`Annual temperature anomaly stripes, ${first} to ${last}`}>
      {trajectory.map((d) => (
        <rect key={d.year} x={((d.year - first) / (span + 1)) * w} y={0} width={bw + 0.5} height={height} fill={anomalyColor(d.temp - baselineMean)} />
      ))}
    </svg>
  );
}

/* --------------------------- trajectory line chart ------------------------- */

/** SVG line of the ensemble-mean annual temperature, with the baseline and future
 *  period means drawn as reference bands. The 2021–2030 gap (not fetched) renders as a
 *  natural break because there are no points there. */
export function TrajectoryChart({
  trajectory,
  baselineMean,
  futureMean,
  baselineLabel,
  futureLabel,
  height = 220,
}: {
  trajectory: Array<{ year: number; temp: number }>;
  baselineMean: number;
  futureMean: number;
  baselineLabel: string;
  futureLabel: string;
  height?: number;
}) {
  if (trajectory.length < 2) return null;
  const w = 1000;
  const padL = 44, padR = 16, padT = 16, padB = 26;
  const years = trajectory.map((d) => d.year);
  const temps = trajectory.map((d) => d.temp);
  const minY = Math.floor(Math.min(...temps, baselineMean) - 0.5);
  const maxY = Math.ceil(Math.max(...temps, futureMean) + 0.5);
  const x0 = Math.min(...years), x1 = Math.max(...years);
  const sx = (yr: number) => padL + ((yr - x0) / Math.max(1, x1 - x0)) * (w - padL - padR);
  const sy = (t: number) => padT + (1 - (t - minY) / Math.max(1, maxY - minY)) * (height - padT - padB);

  // Split the polyline at year gaps > 3 so the 2021–2030 hole isn't bridged by a line.
  const segments: Array<Array<{ year: number; temp: number }>> = [];
  let cur: Array<{ year: number; temp: number }> = [];
  for (const d of trajectory) {
    if (cur.length && d.year - cur[cur.length - 1].year > 3) { segments.push(cur); cur = []; }
    cur.push(d);
  }
  if (cur.length) segments.push(cur);

  const ticks = [minY, Math.round((minY + maxY) / 2), maxY];
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" role="img" aria-label={`Annual mean temperature from ${x0} to ${x1}, rising from about ${baselineMean.toFixed(1)} to ${futureMean.toFixed(1)} degrees Celsius`}>
      {/* baseline & future reference bands */}
      <line x1={padL} x2={w - padR} y1={sy(baselineMean)} y2={sy(baselineMean)} stroke="var(--color-cold)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
      <line x1={padL} x2={w - padR} y1={sy(futureMean)} y2={sy(futureMean)} stroke="var(--color-hot)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
      {ticks.map((t) => (
        <g key={t}>
          <text x={padL - 6} y={sy(t) + 3} textAnchor="end" className="fill-[var(--color-m-neutral)] text-[11px]" opacity={0.6}>{t}°</text>
        </g>
      ))}
      {[x0, Math.round((x0 + x1) / 2), x1].map((yr) => (
        <text key={yr} x={sx(yr)} y={height - 8} textAnchor="middle" className="fill-[var(--color-m-neutral)] text-[11px]" opacity={0.6}>{yr}</text>
      ))}
      {segments.map((seg, si) => (
        <polyline
          key={si}
          fill="none"
          stroke="url(#climGrad)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={seg.map((d) => `${sx(d.year)},${sy(d.temp)}`).join(" ")}
        />
      ))}
      <defs>
        <linearGradient id="climGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--color-cold)" />
          <stop offset="100%" stopColor="var(--color-hot)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ------------------------------ seasonal bars ------------------------------ */

const SEASON_LABEL: Record<Season, string> = { DJF: "Dec–Feb", MAM: "Mar–May", JJA: "Jun–Aug", SON: "Sep–Nov" };

/** Horizontal bars of per-season warming (°C) — a compact "when does the warming land". */
export function SeasonWarmingBars({ seasons }: { seasons: SeasonChange[] }) {
  const maxDelta = Math.max(0.1, ...seasons.map((s) => Math.abs(s.tempDelta)));
  return (
    <div className="space-y-2">
      {seasons.map((s) => (
        <div key={s.season} className="flex items-center gap-3">
          <span className="w-16 shrink-0 text-[11px] text-ink-dim">{SEASON_LABEL[s.season]}</span>
          <div className="relative h-5 flex-1 overflow-hidden rounded bg-white/[0.05]">
            <div
              className="absolute inset-y-0 left-0 rounded"
              style={{ width: `${(Math.abs(s.tempDelta) / maxDelta) * 100}%`, background: anomalyColor(s.tempDelta) }}
            />
          </div>
          <span className="tnum w-12 shrink-0 text-right text-xs font-semibold text-ink">{signed(s.tempDelta)}°</span>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------- section ---------------------------------- */

/** Consistent glass section wrapper for the climate-change pages. */
export function Panel({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-3xl glass p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export { toneColor };
export type { Tone };
