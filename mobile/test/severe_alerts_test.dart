import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/severe/domain/alerts.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

// "now" is deliberately far from the real device clock (2030) so these tests
// pin the time contract: deriveAlerts must measure the forecast window from
// forecast.current.time (the location's local wall-clock), NOT DateTime.now().
// If someone swaps current.time back to DateTime.now(), the first test fails.
Forecast _forecast({required DateTime now, required List<HourPoint> hourly}) => Forecast(
      latitude: 0,
      longitude: 0,
      timezone: 'auto',
      current: CurrentWeather(
        time: now,
        temperature: 20,
        apparentTemperature: 20,
        weatherCode: 0,
        isDay: true,
        windSpeed: 5,
        windDirection: 0,
        windGusts: 8,
        humidity: 50,
        pressure: 1013,
        precipitation: 0,
        cloudCover: 0,
        uvIndex: 3,
        visibility: 10000,
      ),
      hourly: hourly,
      daily: const [],
    );

HourPoint _hour(DateTime t, int code) => HourPoint(t, 20, code, 0, true, 5);

bool _hasStorm(List<WeatherAlert> a) => a.any((x) => x.id == 'storm');

void main() {
  group('deriveAlerts storm window (location-local now)', () {
    final base = DateTime(2030, 1, 1, 12); // far from the device clock on purpose

    test('a thunderstorm within 12h raises a storm alert', () {
      final f = _forecast(now: base, hourly: [_hour(base.add(const Duration(hours: 3)), 95)]);
      expect(_hasStorm(deriveAlerts(f, null)), isTrue);
    });
    test('a thunderstorm beyond the 12h window does not', () {
      final f = _forecast(now: base, hourly: [_hour(base.add(const Duration(hours: 20)), 95)]);
      expect(_hasStorm(deriveAlerts(f, null)), isFalse);
    });
    test('a calm forecast raises no storm alert', () {
      final f = _forecast(now: base, hourly: [_hour(base.add(const Duration(hours: 2)), 0)]);
      expect(_hasStorm(deriveAlerts(f, null)), isFalse);
    });
  });
}
