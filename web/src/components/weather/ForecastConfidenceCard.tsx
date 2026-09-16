// SSR forecast-confidence card — renders the multi-model agreement (lib/weather/
// model-consensus) transparently. Shows "model agreement 82/100" and an explicit level,
// NEVER a "% sure" (that would imply a calibrated probability we don't have). Includes an
// accessible <details> explainer: what's compared, which models, why they differ, and that
// the score covers only the current conditions. Renders nothing when agreement is unknown
// (single-model / MET Norway fallback). Copy for every page language lives in
// lib/weather/forecast-confidence-copy.
import type { ForecastConsensus } from "@/lib/weather/model-consensus";
import { EXPLAIN_ORDER, forecastConfidenceCopy, modelsLine } from "@/lib/weather/forecast-confidence-copy";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";

// WCAG AA for the 14 px level line (16.09.2026; ratchet in the test). Light: -600 gave 2.75–4.34 : 1,
// -700 still left amber at 4.32 on the page. Dark: the card is not glass, so the fixed weather sky
// shows through — the shades hold wherever the card's own white/70 body text holds, up to the
// cloudy-day sky top #46506a (emerald-400 3.83, rose-300 3.87 there).
const LEVEL_COLOR: Record<"high" | "medium" | "low", string> = {
  high: "text-emerald-800 dark:text-emerald-300",
  medium: "text-amber-800 dark:text-amber-300",
  low: "text-rose-800 dark:text-rose-200",
};

export function ForecastConfidenceCard({ consensus, lang }: { consensus: ForecastConsensus; lang: string }) {
  if (consensus.level === "unknown") return null;
  const level = consensus.level as "high" | "medium" | "low";
  // Every page language has its copy since 16.09.2026. A language without it gets no card rather
  // than an English one — the same rule as WeatherInsights.
  const t = forecastConfidenceCopy(lang);
  if (!t) return null;

  return (
    <section aria-labelledby="forecast-confidence-title" className="mt-6 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="forecast-confidence-title" className="text-sm font-semibold">{t.title}</h2>
        <span className="text-xs text-black/60 dark:text-white/60">
          {t.agreement} {consensus.overallScore}/100
        </span>
      </div>
      <p className={`mt-1 text-sm font-medium ${LEVEL_COLOR[level]}`}>{t.levels[level]}</p>
      <p className="mt-0.5 text-sm text-black/70 dark:text-white/70">{t.levelBody[level]}</p>

      {consensus.metrics.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
          {consensus.metrics.map((m) => (
            <div key={m.key}>
              <dt className="text-black/55 dark:text-white/55">{t.metricNames[m.key]}</dt>
              <dd className="font-medium">{m.score}/100</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Wie in AccessibleForecastTable: Standard-Dreieck und feste Schwarz/Weiss-Werte raus. */}
      <details className="mt-3 text-xs text-ink-soft">
        <summary className={SUMMARY_ROW}>
          <span className="font-medium">{t.explainSummary}</span>
          <SummaryChevron />
        </summary>
        <div className="mt-2 space-y-1.5">
          {EXPLAIN_ORDER.map((k) => (
            <p key={k}>{t.explain[k]}</p>
          ))}
          {consensus.availableModels.length > 0 && (
            <p className="text-black/50 dark:text-white/50">{modelsLine(lang, t, consensus.availableModels)}</p>
          )}
        </div>
      </details>
    </section>
  );
}
