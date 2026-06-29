// Forecast confidence from multi-model agreement — the web mirror of the mobile
// forecast_confidence.dart. The blended models' current-temperature spread
// (Forecast.tempSpread) classifies how much the models agree: a tight spread =
// high confidence, a wide spread = genuine uncertainty. A signal no mainstream
// competitor surfaces.

export type ForecastConfidence = "high" | "medium" | "low" | "unknown";

/** Classify the model temperature spread (°C). 0/absent → "unknown" (single-model
 *  or MET Norway fallback) so the UI can hide the badge. Thresholds match mobile. */
export function confidenceFromSpread(spreadCelsius: number | undefined): ForecastConfidence {
  if (!spreadCelsius || spreadCelsius <= 0) return "unknown";
  if (spreadCelsius < 1.5) return "high";
  if (spreadCelsius < 3.5) return "medium";
  return "low";
}

/** i18n key for a confidence level's label. */
export const confidenceLabelKey = (c: ForecastConfidence): string =>
  c === "unknown" ? "conf.unknown" : `conf.${c}`;
