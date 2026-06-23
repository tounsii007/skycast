import 'package:flutter/material.dart';

/// Mobile port of web `lib/seo/fact-levels.ts`. Classifies a current-conditions
/// metric into one of four magnitude bands — low / normal / high / very-high —
/// each with a colour and a localized label key, so the home metric tiles can
/// colour-code their values by interval like the web city pages.
///
/// Bands are value-magnitude (low value → blue, very-high → red); the label
/// describes WHERE the value sits, not whether it is "good" or "bad".
enum FactMetric { temp, humidity, pressure, wind, cloud, uv, visibility }

// [low/normal, normal/high, high/very-high] boundaries — identical to web BANDS.
const Map<FactMetric, List<double>> _bands = {
  FactMetric.temp: [8, 20, 30], // °C
  FactMetric.humidity: [30, 55, 80], // %
  FactMetric.pressure: [1005, 1018, 1028], // hPa
  FactMetric.wind: [12, 30, 50], // km/h (≈ Beaufort 3/5/7)
  FactMetric.cloud: [20, 55, 90], // %
  FactMetric.uv: [3, 6, 8], // index (WHO bands)
  FactMetric.visibility: [4, 10, 20], // km
};

/// Band index 0..3 for [v] under [metric].
int factLevel(FactMetric metric, double v) {
  final b = _bands[metric]!;
  return v < b[0] ? 0 : (v < b[1] ? 1 : (v < b[2] ? 2 : 3));
}

/// Band colours (low → very-high), matching web LEVEL_COLORS. Fixed hues (not
/// theme-tinted) so a value reads the same band in light and dark.
const List<Color> levelColors = [
  Color(0xFF5CC8FF), // low
  Color(0xFF34B36B), // normal (slightly deepened from web #4ade80 for light-bg contrast)
  Color(0xFFE0930A), // high   (deepened from web #fbbf24)
  Color(0xFFFB7185), // very high
];

const List<String> _levelKeys = ['lvl.low', 'lvl.normal', 'lvl.high', 'lvl.veryHigh'];

/// i18n key for a band's label.
String levelLabelKey(int level) => _levelKeys[level];
