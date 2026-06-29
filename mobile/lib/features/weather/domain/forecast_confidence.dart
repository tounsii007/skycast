/// Forecast confidence derived from multi-model agreement: when the blended global
/// models (ECMWF/ICON/GFS/GEM/best_match) closely agree on the current temperature,
/// the forecast is high-confidence; a wide spread flags genuine uncertainty. This
/// turns the ensemble-blend accuracy work into a user-visible signal that no
/// mainstream competitor shows.
enum ForecastConfidence { high, medium, low, unknown }

/// Classify the model temperature spread (°C). Thresholds chosen so typical
/// settled weather reads "high" and only real model disagreement reads "low".
/// A spread of 0 means we have no multi-model signal (single-model/backend path)
/// → [ForecastConfidence.unknown] (callers hide the badge).
ForecastConfidence confidenceFromSpread(double spreadCelsius) {
  if (spreadCelsius <= 0) return ForecastConfidence.unknown;
  if (spreadCelsius < 1.5) return ForecastConfidence.high;
  if (spreadCelsius < 3.5) return ForecastConfidence.medium;
  return ForecastConfidence.low;
}

/// l10n key for a confidence level's label (resolved by the UI via AppLocalizations).
String confidenceLabelKey(ForecastConfidence c) => switch (c) {
      ForecastConfidence.high => 'conf.high',
      ForecastConfidence.medium => 'conf.medium',
      ForecastConfidence.low => 'conf.low',
      ForecastConfidence.unknown => 'conf.unknown',
    };
