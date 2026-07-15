import 'pro_insights.dart';

/// A single garden decision (water / frost / mow / sow / fungus) with a favourable flag
/// and an l10n key. The mobile counterpart of the web Pro "garden decision helper" —
/// derived from data the Pro board already fetches (no extra request).
class GardenVerdict {
  final String key; // l10n label key
  final bool favourable; // true = go ahead / safe; false = caution
  const GardenVerdict(this.key, this.favourable);
}

/// Compute the five garden verdicts from primitive inputs (pure + trivially testable).
/// - water:  high evapotranspiration demand and little coming rain → water today
/// - frost:  a frost tonight → protect tender plants
/// - mow:    dry and not too windy and no frost → good to mow
/// - sow:    nights mild enough (soil warm) and no frost → good to sow
/// - fungus: humid (low VPD) with rain around → fungal-disease risk
List<GardenVerdict> gardenVerdicts({
  required double et0,
  required double rainNext6h,
  required bool frost,
  required double minTonight,
  required double vpdNow,
  required double maxGust,
}) {
  final waterNeeded = (et0 - rainNext6h) > 3.0;
  final mowOk = rainNext6h < 0.5 && !frost && maxGust < 30;
  final sowOk = minTonight >= 8 && !frost;
  final fungusRisk = vpdNow < 0.4 && rainNext6h > 0.5;
  return [
    GardenVerdict('garden.water', !waterNeeded), // favourable = no watering needed
    GardenVerdict('garden.frost', !frost), // favourable = no frost
    GardenVerdict('garden.mow', mowOk),
    GardenVerdict('garden.sow', sowOk),
    GardenVerdict('garden.fungus', !fungusRisk), // favourable = low fungus risk
  ];
}

/// Convenience wrapper pulling the inputs from a computed [ProInsights].
List<GardenVerdict> gardenVerdictsFrom(ProInsights p) => gardenVerdicts(
      et0: p.et0,
      rainNext6h: p.rainNext6h,
      frost: p.frost,
      minTonight: p.minTonight,
      vpdNow: p.vpdNow,
      maxGust: p.maxGust,
    );
