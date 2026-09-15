// SSR forecast-confidence card — renders the multi-model agreement (lib/weather/
// model-consensus) transparently. Shows "model agreement 82/100" and an explicit level,
// NEVER a "% sure" (that would imply a calibrated probability we don't have). Includes an
// accessible <details> explainer: what's compared, which models, why they differ, and why
// confidence falls with the forecast horizon. Renders nothing when agreement is unknown
// (single-model / MET Norway fallback). en + de native, English fallback.
import type { ForecastConsensus } from "@/lib/weather/model-consensus";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";

interface Copy {
  title: string;
  levels: Record<"high" | "medium" | "low", string>;
  levelBody: Record<"high" | "medium" | "low", string>;
  agreement: string; // "{score}/100" label, e.g. "Model agreement"
  metricNames: Record<"temperature" | "wind" | "precipitation" | "direction", string>;
  explainSummary: string;
  explain: string[];
  models: string;
}

const EN: Copy = {
  title: "Forecast confidence",
  levels: { high: "Relatively high confidence", medium: "Moderate confidence", low: "Lower confidence" },
  levelBody: {
    high: "The forecast models agree closely, so today's forecast is relatively reliable.",
    medium: "The models broadly agree but differ on some details.",
    low: "The models disagree noticeably, so today's forecast is less certain than usual.",
  },
  agreement: "Model agreement",
  metricNames: { temperature: "Temperature", wind: "Wind", precipitation: "Precipitation", direction: "Wind direction" },
  explainSummary: "How is this measured?",
  explain: [
    "We blend several independent global models (ECMWF, ICON, GFS, GEM). This score reflects how closely they agree — not a probability of a specific outcome.",
    "A small spread between the models means high agreement; a large spread means genuine uncertainty.",
    "Models can differ because of how they represent the atmosphere, especially for precipitation and in unstable weather.",
    "Confidence naturally falls the further ahead the forecast reaches.",
  ],
  models: "Models",
};

const DE: Copy = {
  title: "Prognosesicherheit",
  levels: { high: "Relativ hohe Sicherheit", medium: "Mittlere Sicherheit", low: "Geringere Sicherheit" },
  levelBody: {
    high: "Die Wettermodelle stimmen eng überein — die heutige Vorhersage ist relativ verlässlich.",
    medium: "Die Modelle stimmen im Großen und Ganzen überein, unterscheiden sich aber in einigen Details.",
    low: "Die Modelle weichen deutlich voneinander ab — die heutige Vorhersage ist unsicherer als sonst.",
  },
  agreement: "Modellübereinstimmung",
  metricNames: { temperature: "Temperatur", wind: "Wind", precipitation: "Niederschlag", direction: "Windrichtung" },
  explainSummary: "Wie wird das gemessen?",
  explain: [
    "Wir kombinieren mehrere unabhängige globale Modelle (ECMWF, ICON, GFS, GEM). Dieser Wert zeigt, wie stark sie übereinstimmen — es ist keine Eintrittswahrscheinlichkeit.",
    "Eine kleine Abweichung zwischen den Modellen bedeutet hohe Übereinstimmung; eine große Abweichung echte Unsicherheit.",
    "Modelle können sich unterscheiden, weil sie die Atmosphäre unterschiedlich abbilden — besonders beim Niederschlag und bei labiler Wetterlage.",
    "Die Sicherheit nimmt naturgemäß ab, je weiter die Vorhersage in die Zukunft reicht.",
  ],
  models: "Modelle",
};

const BUNDLES: Record<string, Copy> = { en: EN, de: DE };

const LEVEL_COLOR: Record<"high" | "medium" | "low", string> = {
  high: "text-emerald-600 dark:text-emerald-400",
  medium: "text-amber-600 dark:text-amber-400",
  low: "text-rose-600 dark:text-rose-400",
};

export function ForecastConfidenceCard({ consensus, lang }: { consensus: ForecastConsensus; lang: string }) {
  if (consensus.level === "unknown") return null;
  const level = consensus.level as "high" | "medium" | "low";
  // en + de only: every other language got this card in English on the city page (15.09.2026),
  // so it stays off there until the copy is translated — the same rule as WeatherInsights.
  const t = BUNDLES[lang];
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
          {t.explain.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {consensus.availableModels.length > 0 && (
            <p className="text-black/50 dark:text-white/50">
              {t.models}: {consensus.availableModels.join(", ")}
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
