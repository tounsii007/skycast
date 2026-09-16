// Forecast confidence from multi-model agreement — the web mirror of the mobile
// forecast_confidence.dart. The blended models' current-temperature spread
// (Forecast.tempSpread) classifies how much the models agree: a tight spread =
// high confidence, a wide spread = genuine uncertainty. A signal no mainstream
// competitor surfaces.

export type ForecastConfidence = "high" | "medium" | "low" | "unknown";

/** Classify the model temperature spread (°C). Absent → "unknown" (single model or MET Norway
 *  fallback) so the UI can hide the badge. 0 is a reading, not a gap: the models agree exactly →
 *  "high". Until 16.09.2026 0 counted as unknown too, which hid the card exactly when the models
 *  agreed best; no web source writes 0 for a missing spread any more (the blend leaves the key
 *  out, the backend sends null). Thresholds match mobile, whose 0-sentinel is its own. */
export function confidenceFromSpread(spreadCelsius: number | undefined): ForecastConfidence {
  if (spreadCelsius == null || !Number.isFinite(spreadCelsius) || spreadCelsius < 0) return "unknown";
  if (spreadCelsius < 1.5) return "high";
  if (spreadCelsius < 3.5) return "medium";
  return "low";
}

/** i18n key for a confidence level's label. */
export const confidenceLabelKey = (c: ForecastConfidence): string =>
  c === "unknown" ? "conf.unknown" : `conf.${c}`;
