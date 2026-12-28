import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/controlled_forecast.dart';

void main() {
  final now = DateTime.utc(2026, 12, 13, 21);
  Map<String, Object?> fixture() => {
    'source': {'name': 'WeatherAPI.com', 'url': 'https://www.weatherapi.com/'},
    'validUntil': now.add(const Duration(minutes: 20)).toIso8601String(),
    'checkedAt': now.toIso8601String(),
    'forecast': {
      'timezone': 'Europe/Berlin',
      'samples': [
        {'time': '2026-12-13T20:00:00Z', 'temperatureC': 22},
        {'time': '2026-12-13T22:00:00Z', 'temperatureC': 0},
        {'time': '2026-12-13T23:00:00Z', 'temperatureC': null},
      ],
      'days': [
        {'date': '2026-12-14', 'minC': null, 'maxC': 7},
      ],
    },
  };

  test(
    'preserves actual zero and does not invent an observation or daily low',
    () {
      final result = ControlledForecast.fromJson(fixture(), now)!;
      expect(result.current, isNull);
      expect(result.samples.single.celsius, 0);
      expect(result.samples.single.time, DateTime.utc(2026, 12, 13, 22));
      expect(result.days.single.minC, isNull);
      expect(result.days.single.maxC, 7);
      expect(result.sourceUrl.host, 'www.weatherapi.com');
    },
  );

  test('rejects expired responses and unsafe attribution targets', () {
    expect(
      ControlledForecast.fromJson(
        fixture(),
        now.add(const Duration(minutes: 20)),
      ),
      isNull,
    );
    expect(
      ControlledForecast.fromJson({
        ...fixture(),
        'source': {'name': 'Unsafe', 'url': 'http://example.test'},
      }, now),
      isNull,
    );
  });
}
