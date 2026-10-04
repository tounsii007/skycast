// The verdict card at the top of /best-time-to-visit — the one surface that answers the question
// in the page title. Server component, no state, every string already localized by the caller.
//
// WHAT CHANGED, AND WHY IT IS A DIFFERENT CARD RATHER THAN A RESTYLED ONE:
//
// 1. It was green whatever it said. The inset ring, both blurred orbs and the dial were all
//    `ACCENTS.good`, so a destination whose best window scores 41 out of 100 got the same
//    reassuring green card as one scoring 93. The band now drives every colour on the card, and
//    the dial carries the band WORD, so the number says what it means.
// 2. It listed months instead of naming a window. See `bestWindow` in lib/seo/best-time-bands:
//    Bali's ideal months printed as "June, August, and September" under the heading "Best window
//    to go". A run of three or more months is now a RANGE ("May – September", and for Dubai
//    "November – April" across the turn of the year); one or two months stay a list, because
//    "July – August" is not more readable than "July, August".
// 3. It showed a score with no account of itself. The factor rail under the figures is the same
//    device the comparison view uses: one segment per factor, as WIDE as the weight that factor
//    carried and as FULL as its value. A reader can see at a glance that a 61 is 61 because of
//    the rain and not the temperature — which is the actual travel decision.
// 4. It quoted a temperature the rest of the page contradicted. The hero said "~22 °C average"
//    while the month tiles above the same fold said 25°, because one was the 24-hour mean and
//    the other the daily maximum and neither said so. Both are here now, each labelled.
import type { ReactNode } from "react";
import { Droplet, Droplets, Sparkles, Sun, Thermometer, Umbrella, Wind } from "lucide-react";
import { ACCENTS, tint } from "@/lib/colors";
import { ComfortGauge } from "@/components/seo/ComfortGauge";
import { InfoTip } from "@/components/ui/InfoTip";
import { BAND_COLOR, type Band, type Factor, type FactorKey } from "@/lib/seo/best-time-bands";

export interface VerdictLabels {
  /** "Best window to go" */
  heading: string;
  /** "Comfort" */
  comfort: string;
  comfortTip: string;
  /** The band word for the score — "Ideal", "Good", "Fair", "Off-season". */
  verdict: string;
  /** Per-factor names, all borrowed from verticals that already carry them in 34 languages. */
  factor: Record<FactorKey, string>;
}

export interface VerdictFigure {
  key: string;
  icon: ReactNode;
  /** A fully localized phrase — a translator's own template, which orders its own number. */
  text: ReactNode;
}

const FACTOR_ICON: Record<FactorKey, ReactNode> = {
  warmth: <Thermometer className="size-3" aria-hidden="true" />,
  dry: <Umbrella className="size-3" aria-hidden="true" />,
  rainDays: <Droplets className="size-3" aria-hidden="true" />,
  sun: <Sun className="size-3" aria-hidden="true" />,
  humidity: <Droplet className="size-3" aria-hidden="true" />,
  wind: <Wind className="size-3" aria-hidden="true" />,
};

const FACTOR_COLOR: Record<FactorKey, string> = {
  warmth: ACCENTS.hot,
  dry: ACCENTS.info,
  rainDays: ACCENTS.cold,
  sun: ACCENTS.mod,
  humidity: ACCENTS.teal,
  wind: "var(--color-m-wind)",
};

/**
 * One segment per factor: width = the share of the score that factor carried, fill = how
 * favourable it was. Graphics only (`aria-hidden`) — the spoken account is the figure list and the
 * per-month "what holds it back" text, which are real words rather than a bar to interpret.
 *
 * Segments under 7 % of the rail get no icon: at 320 px that is 19 px of track, and a 12 px glyph
 * in it reads as a smudge rather than a label.
 */
function FactorRail({ factors, labels }: { factors: Factor[]; labels: VerdictLabels }) {
  if (factors.length < 2) return null;
  return (
    <div className="mt-4" aria-hidden="true">
      <div className="flex w-full items-end gap-1">
        {factors.map((f) => (
          <div key={f.key} className="flex min-w-0 flex-col items-center gap-1" style={{ flexGrow: f.weight, flexBasis: 0 }} title={`${labels.factor[f.key]} ${f.value}`}>
            {/* The track is drawn to FULL height whatever the value, so the empty part of a weak
                factor is visible as a gap. A fill-only bar reads as a progress indicator — one
                long coloured strip — and loses the very thing the rail is for: the distance
                between what this factor gave and what it could have. */}
            <div className="relative h-5 w-full overflow-hidden rounded-[5px] bg-veil-strong">
              <div
                className="absolute inset-x-0 bottom-0 rounded-[5px]"
                style={{ height: `${Math.max(4, f.value)}%`, background: `linear-gradient(0deg, ${FACTOR_COLOR[f.key]}, ${tint(FACTOR_COLOR[f.key], 55)})` }}
              />
            </div>
            {/* The icon sits UNDER its bar, like an axis label — inside the fill it was a size-3
                glyph in ink-soft on a saturated gradient, which at 12 px is a smudge rather than
                a label. Segments narrower than 7 % of the rail get none: at 320 px that is 19 px
                of track, too little to hold one legibly. */}
            <span className="flex h-3 items-center justify-center text-ink-dim [&>svg]:size-3">
              {f.weight >= 0.07 ? FACTOR_ICON[f.key] : null}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BestTimeVerdict({
  band,
  score,
  /** The window's months as localized names, in run order. Empty renders no chip row. */
  monthNames,
  /** "May – September" when the run is three months or more, else null. */
  rangeLabel,
  figures,
  factors,
  labels,
}: {
  band: Band;
  score: number;
  monthNames: string[];
  rangeLabel: string | null;
  figures: VerdictFigure[];
  factors: Factor[];
  labels: VerdictLabels;
}) {
  const col = BAND_COLOR[band];
  return (
    <section
      className="animate-rise relative overflow-hidden rounded-3xl glass p-5 sm:p-6"
      style={{ boxShadow: `inset 0 0 0 1px ${tint(col, 19)}` }}
      aria-labelledby="bt-verdict-h"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-52 rounded-full opacity-20 blur-3xl" style={{ background: col }} />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/4 size-40 rounded-full opacity-[0.08] blur-3xl" style={{ background: col }} />
      {/* THE DIAL SITS BESIDE THE WINDOW ON A PHONE, NOT UNDER IT. A single stacking column put
          the heading, the range, six month chips, the figures and the factor rail above the score —
          measured on a 375 px viewport, the dial started 310 px down, below the fold of its own
          card. The score is the headline of this card; it belongs in the first row at every width.
          From `sm` the dial moves to the right of the whole block and centres on it, as before. */}
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4 sm:block">
            <div className="min-w-0">
              <h2 id="bt-verdict-h" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: col }}>
                <Sparkles className="size-3.5 shrink-0" aria-hidden="true" /> {labels.heading}
              </h2>
              {/* The window itself. A range when it is one — a reader planning a trip wants the
                  span, not a list to re-assemble. The chips stay below it as the detail. */}
              {rangeLabel && (
                <p className="mt-2 text-xl font-bold leading-tight text-ink sm:text-2xl" dir="auto">{rangeLabel}</p>
              )}
            </div>
            <div className="shrink-0 text-center sm:hidden">
              <ComfortGauge value={score} color={col} verdict={labels.verdict} size={84} />
              <div className="-mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-ink-dim">{labels.comfort}<InfoTip label={labels.comfortTip} /></div>
            </div>
          </div>
          {monthNames.length > 0 && (
            <div className={`${rangeLabel ? "mt-2" : "mt-2.5"} flex flex-wrap gap-1.5`}>
              {monthNames.map((n, i) => (
                <span
                  key={n}
                  className={`animate-rise rounded-full px-3 py-1 font-semibold transition duration-200 hover:brightness-125 ${rangeLabel ? "text-[11px]" : "text-sm"}`}
                  style={{ background: tint(col, 10), color: col, boxShadow: `inset 0 0 0 1px ${tint(col, 24)}`, animationDelay: `${Math.min(i * 0.04, 0.3)}s` }}
                >
                  {n}
                </span>
              ))}
            </div>
          )}
          {figures.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-ink-soft tnum">
              {figures.map((f) => (
                <span key={f.key} className="inline-flex items-center gap-1.5">{f.icon}{f.text}</span>
              ))}
            </div>
          )}
          <FactorRail factors={factors} labels={labels} />
        </div>
        <div className="hidden shrink-0 items-center gap-5 sm:flex sm:gap-6">
          <span aria-hidden="true" className="h-24 w-px bg-gradient-to-b from-transparent via-white/12 to-transparent" />
          <div className="text-center">
            <ComfortGauge value={score} color={col} verdict={labels.verdict} />
            <div className="-mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-ink-dim">{labels.comfort}<InfoTip label={labels.comfortTip} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
