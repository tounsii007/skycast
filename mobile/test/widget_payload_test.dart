import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/home_widget/widget_payload.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

// The home-screen widget payload is built by a pure function so it can be unit
// tested without the native plugin: correct formatting (units + language),
// hi/lo, day/night icon, and the change-detection signature.

Forecast _forecast({
  required int code,
  double temp = 21,
  double feels = 19,
  bool isDay = true,
  bool withDaily = true,
}) =>
    Forecast(
      latitude: 0,
      longitude: 0,
      timezone: 'auto',
      current: CurrentWeather(
        time: DateTime(2026, 6, 29, 9, 5),
        temperature: temp,
        apparentTemperature: feels,
        weatherCode: code,
        isDay: isDay,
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
      hourly: const [],
      daily: withDaily
          ? [
              DayPoint(
                date: DateTime(2026, 6, 29),
                weatherCode: code,
                tempMax: 27,
                tempMin: 14,
                precipitationProbability: 10,
                precipitationSum: 0,
                sunrise: DateTime(2026, 6, 29, 5),
                sunset: DateTime(2026, 6, 29, 21),
                uvIndexMax: 7,
                windSpeedMax: 20,
              ),
            ]
          : const [],
    );

const _place = GeoPlace(
  id: 1,
  name: 'Marburg',
  latitude: 50.81,
  longitude: 8.77,
  country: 'Germany',
  countryCode: 'DE',
  admin1: 'Hesse',
  timezone: 'Europe/Berlin',
);

void main() {
  group('buildWidgetData', () {
    test('formats temp/hi/lo in metric and localizes the condition', () {
      final d = buildWidgetData(_forecast(code: 95), _place, UnitSystem.metric, 'de');
      expect(d['place'], 'Marburg');
      expect(d['temp'], '21°');
      expect(d['feels'], '19°');
      expect(d['high'], '27°');
      expect(d['low'], '14°');
      expect(d['condition'], 'Gewitter'); // WMO 95 → thunder, German
      expect(d['icon'], '⛈️');
      expect(d['updated'], '09:05'); // init-free 24h HH:mm
    });

    test('respects imperial units', () {
      final d = buildWidgetData(_forecast(code: 0, temp: 0), _place, UnitSystem.imperial, 'en');
      expect(d['temp'], '32°'); // 0°C → 32°F
      expect(d['condition'], 'Clear');
    });

    test('uses the night icon when isDay is false', () {
      final d = buildWidgetData(_forecast(code: 0, isDay: false), _place, UnitSystem.metric, 'en');
      expect(d['icon'], '🌙');
    });

    test('leaves hi/lo empty when there is no daily data', () {
      final d = buildWidgetData(_forecast(code: 0, withDaily: false), _place, UnitSystem.metric, 'en');
      expect(d['high'], '');
      expect(d['low'], '');
    });
  });

  group('widgetEmoji', () {
    test('maps representative codes', () {
      expect(widgetEmoji(0, isDay: true), '☀️');
      expect(widgetEmoji(61), '🌧️');
      expect(widgetEmoji(71), '❄️');
      expect(widgetEmoji(95), '⛈️');
    });
  });

  group('widgetSignature', () {
    test('is stable regardless of key order and changes with content', () {
      final a = widgetSignature({'b': '2', 'a': '1'});
      final b = widgetSignature({'a': '1', 'b': '2'});
      expect(a, b); // order-independent
      expect(a, isNot(widgetSignature({'a': '1', 'b': '3'})));
    });
  });
}
