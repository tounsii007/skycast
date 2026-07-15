import 'entities/weather_entities.dart';

/// Build a CSV export of the hourly forecast — the mobile counterpart of the web
/// HourlyExportMenu's CSV download. Pure so it's unit-tested; the screen shares the
/// resulting string via the native share sheet. Values are the raw metric units
/// (°C, mm, %, km/h) with an ISO-8601 local time — a portable, spreadsheet-friendly form.
String hourlyCsv(List<HourPoint> hours, {int limit = 48}) {
  final rows = <String>['time,temperature_c,precip_probability_pct,precipitation_mm,wind_kmh'];
  for (final h in hours.take(limit)) {
    rows.add([
      _iso(h.time),
      _n(h.temperature),
      h.precipitationProbability.toString(),
      _n(h.precipitation),
      _n(h.windSpeed),
    ].join(','));
  }
  return rows.join('\n');
}

String _iso(DateTime t) =>
    '${t.year.toString().padLeft(4, '0')}-${t.month.toString().padLeft(2, '0')}-${t.day.toString().padLeft(2, '0')}'
    'T${t.hour.toString().padLeft(2, '0')}:${t.minute.toString().padLeft(2, '0')}';

String _n(double v) {
  final r = (v * 10).round() / 10;
  return r == r.roundToDouble() ? r.round().toString() : r.toString();
}
