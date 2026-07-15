import '../../weather/domain/entities/weather_entities.dart';
import '../../../core/utils/weather_codes.dart';

/// One hazard cell of the severe-weather matrix: a 0–100 risk for a named hazard,
/// derived from the forecast. The mobile counterpart of the web SevereView HazardMatrix.
class Hazard {
  final String key; // l10n label key
  final int risk; // 0..100
  const Hazard(this.key, this.risk);

  /// low / moderate / high band for colouring.
  int get band => risk >= 66 ? 2 : (risk >= 33 ? 1 : 0);
}

double _clamp01(double v) => v < 0 ? 0 : (v > 1 ? 1 : v);
int _pct(double f) => (_clamp01(f) * 100).round();

/// Compute the six hazard risks over the next [hours] hours from the forecast.
/// Uses only base-forecast fields (temperature, apparent temp via current, wind,
/// precip probability, weather code) so it needs no extra request.
List<Hazard> computeHazards(Forecast f, {int hours = 24}) {
  final now = f.current.time;
  final win = f.hourly
      .where((h) => !h.time.isBefore(DateTime(now.year, now.month, now.day, now.hour)))
      .take(hours)
      .toList();

  var maxWind = f.current.windGusts;
  var maxTemp = f.current.apparentTemperature;
  var minTemp = f.current.apparentTemperature;
  var maxPop = 0.0;
  var thunder = false;
  for (final h in win) {
    if (h.windSpeed > maxWind) maxWind = h.windSpeed;
    if (h.temperature > maxTemp) maxTemp = h.temperature;
    if (h.temperature < minTemp) minTemp = h.temperature;
    if (h.precipitationProbability > maxPop) maxPop = h.precipitationProbability.toDouble();
    if (weatherKind(h.weatherCode) == WeatherKind.thunder) thunder = true;
  }

  // Wind: negligible < 30 km/h, extreme ≥ 110 km/h.
  final wind = _pct((maxWind - 30) / 80);
  // Flood: driven by peak precipitation probability, only meaningful above ~40%.
  final flood = _pct((maxPop - 40) / 55);
  // Lightning: any thunder in the window is a real risk, scaled by precip probability.
  final lightning = thunder ? _pct(0.5 + maxPop / 200) : 0;
  // Hail: only with thunder, correlated to its intensity (precip probability).
  final hail = thunder ? _pct((maxPop - 40) / 80) : 0;
  // Heat: negligible < 27 °C apparent, extreme ≥ 42 °C.
  final heat = _pct((maxTemp - 27) / 15);
  // Cold: negligible > 0 °C apparent, extreme ≤ −20 °C.
  final cold = _pct((0 - minTemp) / 20);

  return [
    Hazard('hz.wind', wind),
    Hazard('hz.flood', flood),
    Hazard('hz.lightning', lightning),
    Hazard('hz.hail', hail),
    Hazard('hz.heat', heat),
    Hazard('hz.cold', cold),
  ];
}

/// Per-hour composite severity (0–100) for the next [hours] hours — the worst single
/// hazard each hour. Powers the severity timeline heat-strip. Pure.
List<double> hourlySeverity(Forecast f, {int hours = 24}) {
  final now = f.current.time;
  final win = f.hourly
      .where((h) => !h.time.isBefore(DateTime(now.year, now.month, now.day, now.hour)))
      .take(hours);
  return [
    for (final h in win)
      [
        (h.windSpeed - 30) / 80,
        (h.precipitationProbability - 40) / 55,
        weatherKind(h.weatherCode) == WeatherKind.thunder ? 0.6 + h.precipitationProbability / 250 : 0.0,
        (h.temperature - 27) / 15,
        (0 - h.temperature) / 20,
      ].map(_clamp01).reduce((a, b) => a > b ? a : b) * 100,
  ];
}
