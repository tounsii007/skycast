import '../../weather/domain/entities/weather_entities.dart';

/// Which side "wins" a compared metric (higher/lower isn't always better, so the winner
/// is metric-specific — e.g. lower precip probability is "better").
enum Side { a, b, tie }

/// One row of the city-vs-city comparison: a labelled metric with both values, the
/// preferred side, and the absolute gap. Formatting (units) is applied by the UI.
class CompareMetric {
  final String labelKey; // l10n key
  final double a;
  final double b;
  final Side better;
  final String Function(double) fmt;
  const CompareMetric(this.labelKey, this.a, this.b, this.better, this.fmt);

  double get delta => (a - b).abs();
}

/// True when higher is "nicer weather" for this metric; used to pick [Side.better].
Side _better(double a, double b, {required bool higherIsBetter, double eps = 0.01}) {
  if ((a - b).abs() <= eps) return Side.tie;
  final aWins = higherIsBetter ? a > b : a < b;
  return aWins ? Side.a : Side.b;
}

String _f0(double v) => v.round().toString();
String _f1(double v) => (v * 10).round() / 10 == (v).roundToDouble() ? v.round().toString() : ((v * 10).round() / 10).toString();

/// Build the comparison rows for two places' current briefs. Order matches the web
/// compare dimensions (warmth, comfort, dryness, sun, calm, humidity, UV).
List<CompareMetric> buildComparison(CurrentBrief a, CurrentBrief b) {
  return [
    CompareMetric('cmp.temp', a.temperature, b.temperature, _better(a.temperature, b.temperature, higherIsBetter: true), _f1),
    CompareMetric('cmp.feels', a.apparentTemperature, b.apparentTemperature,
        _better(a.apparentTemperature, b.apparentTemperature, higherIsBetter: true), _f1),
    CompareMetric('cmp.rain', a.precipProbMax.toDouble(), b.precipProbMax.toDouble(),
        _better(a.precipProbMax.toDouble(), b.precipProbMax.toDouble(), higherIsBetter: false), _f0),
    CompareMetric('cmp.sun', (100 - a.cloudCover).toDouble(), (100 - b.cloudCover).toDouble(),
        _better((100 - a.cloudCover).toDouble(), (100 - b.cloudCover).toDouble(), higherIsBetter: true), _f0),
    CompareMetric('cmp.wind', a.windSpeed, b.windSpeed, _better(a.windSpeed, b.windSpeed, higherIsBetter: false), _f0),
    CompareMetric('cmp.humidity', a.humidity.toDouble(), b.humidity.toDouble(),
        _better(a.humidity.toDouble(), b.humidity.toDouble(), higherIsBetter: false), _f0),
    CompareMetric('cmp.uv', a.uvIndexMax, b.uvIndexMax, _better(a.uvIndexMax, b.uvIndexMax, higherIsBetter: false), _f0),
  ];
}

/// Overall winner: the side that "wins" more metrics (ties don't count). Used for the
/// headline verdict ("A has nicer weather today").
Side overallWinner(List<CompareMetric> metrics) {
  var a = 0, b = 0;
  for (final m in metrics) {
    if (m.better == Side.a) a++;
    if (m.better == Side.b) b++;
  }
  if (a == b) return Side.tie;
  return a > b ? Side.a : Side.b;
}
