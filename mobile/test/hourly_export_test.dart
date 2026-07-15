import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/domain/hourly_export.dart';

void main() {
  test('emits a header + one row per hour up to the limit', () {
    final base = DateTime(2026, 6, 29, 9);
    final hrs = [for (var i = 0; i < 60; i++) HourPoint(base.add(Duration(hours: i)), 20.5, 1, 30, true, 12.0, 0.4)];
    final csv = hourlyCsv(hrs, limit: 48);
    final lines = csv.split('\n');
    expect(lines.first, 'time,temperature_c,precip_probability_pct,precipitation_mm,wind_kmh');
    expect(lines.length, 49); // header + 48
    expect(lines[1], '2026-06-29T09:00,20.5,30,0.4,12');
  });

  test('handles an empty forecast', () {
    final csv = hourlyCsv(const []);
    expect(csv.split('\n').length, 1); // just the header
  });
}
