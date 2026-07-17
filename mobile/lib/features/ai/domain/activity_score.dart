// Activity-specific "is it good out?" scoring (0–100), ported verbatim from the
// web `lib/seo/activity-score.ts` so the two apps can never drift. Each activity
// weights the conditions differently — cycling cares most about wind, running
// likes it cool, grilling wants a warm dry evening. Pure + deterministic → unit
// tested. Keep weights/caps identical to the web source.

import 'dart:math' as math;

enum Activity { hiking, running, cycling, camping, grilling }

const List<Activity> kActivities = Activity.values;

class ActivityInput {
  final double temp; // °C — the temperature the activity is judged at
  final double windSpeed; // km/h
  final double precipProb; // %
  final double cloudCover; // %
  final int weatherCode; // WMO
  const ActivityInput({
    required this.temp,
    required this.windSpeed,
    required this.precipProb,
    required this.cloudCover,
    required this.weatherCode,
  });
}

class _Spec {
  final double idealLo, idealHi, falloff, wTemp, wRain, wWind, wSun;
  const _Spec(this.idealLo, this.idealHi, this.falloff, this.wTemp, this.wRain, this.wWind, this.wSun);
}

// Weights sum to 1 per activity (mirrors the web SPECS map).
const Map<Activity, _Spec> _specs = {
  Activity.hiking: _Spec(10, 22, 6, 0.3, 0.3, 0.2, 0.2),
  Activity.running: _Spec(7, 16, 7, 0.35, 0.3, 0.15, 0.2),
  Activity.cycling: _Spec(14, 24, 6, 0.25, 0.25, 0.35, 0.15),
  Activity.camping: _Spec(16, 27, 6, 0.3, 0.35, 0.2, 0.15),
  Activity.grilling: _Spec(19, 30, 6, 0.3, 0.35, 0.15, 0.2),
};

double _bandScore(double v, double lo, double hi, double falloff) {
  if (v >= lo && v <= hi) return 100;
  final d = v < lo ? lo - v : v - hi;
  return math.max(0, 100 - d * falloff);
}

/// Suitability score (0–100) of the conditions [i] for activity [a].
int activityScore(Activity a, ActivityInput i) {
  final s = _specs[a]!;
  final tempScore = _bandScore(i.temp, s.idealLo, s.idealHi, s.falloff);
  final rainScore = math.max(0, 100 - i.precipProb);
  final windScore = math.max(0, 100 - i.windSpeed * 2.5); // gentle ≈40 km/h → 0
  final sunScore = math.max(0, 100 - i.cloudCover);
  var score = tempScore * s.wTemp + rainScore * s.wRain + windScore * s.wWind + sunScore * s.wSun;
  // Hard weather caps regardless of the blend.
  if (i.weatherCode >= 95) {
    score *= 0.25; // thunderstorm
  } else if (i.weatherCode >= 71 && i.weatherCode <= 77) {
    score *= 0.55; // snow / ice
  } else if (i.weatherCode >= 51) {
    score *= 0.85; // any drizzle/rain code shaves a little
  }
  return score.clamp(0, 100).round();
}

enum ActivityBand { excellent, good, fair, poor }

ActivityBand activityBand(int score) => score >= 80
    ? ActivityBand.excellent
    : score >= 60
        ? ActivityBand.good
        : score >= 40
            ? ActivityBand.fair
            : ActivityBand.poor;
