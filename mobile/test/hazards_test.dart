import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/severe/domain/hazards.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentWeather _cur({double gust = 10, double feels = 20}) => CurrentWeather(
      time: DateTime(2026, 6, 29, 9), temperature: feels, apparentTemperature: feels,
      weatherCode: 1, isDay: true, windSpeed: 10, windDirection: 200, windGusts: gust,
      humidity: 50, pressure: 1010, precipitation: 0, cloudCover: 20, uvIndex: 4, visibility: 12000,
    );

Forecast _fc(List<HourPoint> hrs, {double gust = 10, double feels = 20}) => Forecast(
      latitude: 0, longitude: 0, timezone: 'UTC', current: _cur(gust: gust, feels: feels),
      hourly: hrs, daily: const [],
    );

HourPoint _h(DateTime t, {double temp = 20, int code = 1, int pop = 0, double wind = 10}) =>
    HourPoint(t, temp, code, pop, true, wind);

void main() {
  final base = DateTime(2026, 6, 29, 9);

  test('calm mild forecast → all hazards low', () {
    final f = _fc([for (var i = 0; i < 12; i++) _h(base.add(Duration(hours: i)))]);
    final hz = computeHazards(f);
    expect(hz.length, 6);
    expect(hz.every((h) => h.risk < 33), true);
  });

  test('strong winds raise the wind hazard', () {
    final f = _fc([for (var i = 0; i < 6; i++) _h(base.add(Duration(hours: i)), wind: 90)]);
    final wind = computeHazards(f).firstWhere((h) => h.key == 'hz.wind');
    expect(wind.risk, greaterThan(50));
  });

  test('thunder codes raise lightning; no thunder → zero', () {
    final storm = _fc([for (var i = 0; i < 6; i++) _h(base.add(Duration(hours: i)), code: 95, pop: 80)]);
    final calm = _fc([for (var i = 0; i < 6; i++) _h(base.add(Duration(hours: i)), pop: 80)]);
    expect(computeHazards(storm).firstWhere((h) => h.key == 'hz.lightning').risk, greaterThan(0));
    expect(computeHazards(calm).firstWhere((h) => h.key == 'hz.lightning').risk, 0);
  });

  test('extreme heat and cold map to their hazards', () {
    final hot = _fc([for (var i = 0; i < 6; i++) _h(base.add(Duration(hours: i)), temp: 42)], feels: 42);
    final freezing = _fc([for (var i = 0; i < 6; i++) _h(base.add(Duration(hours: i)), temp: -18)], feels: -18);
    expect(computeHazards(hot).firstWhere((h) => h.key == 'hz.heat').risk, greaterThan(60));
    expect(computeHazards(freezing).firstWhere((h) => h.key == 'hz.cold').risk, greaterThan(60));
  });

  test('band buckets risk into low/moderate/high', () {
    expect(const Hazard('x', 10).band, 0);
    expect(const Hazard('x', 50).band, 1);
    expect(const Hazard('x', 80).band, 2);
  });

  group('hourlySeverity', () {
    test('one value per hour, calm forecast stays low', () {
      final f = _fc([for (var i = 0; i < 12; i++) _h(base.add(Duration(hours: i)))]);
      final s = hourlySeverity(f, hours: 12);
      expect(s.length, 12);
      expect(s.every((v) => v < 33), true);
    });

    test('a stormy windy hour spikes severity', () {
      final f = _fc([
        _h(base, wind: 100, code: 95, pop: 90),
        _h(base.add(const Duration(hours: 1))),
      ]);
      final s = hourlySeverity(f, hours: 2);
      expect(s.first, greaterThan(66));
      expect(s[1], lessThan(33));
    });
  });
}
