import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/domain/sun_events.dart';

DayPoint _day(DateTime date, DateTime sunrise, DateTime sunset) => DayPoint(
      date: date, weatherCode: 1, tempMax: 20, tempMin: 10, precipitationProbability: 0,
      precipitationSum: 0, sunrise: sunrise, sunset: sunset, uvIndexMax: 4, windSpeedMax: 10,
    );

void main() {
  final d0 = DateTime(2026, 6, 29);
  final daily = [
    _day(d0, DateTime(2026, 6, 29, 6), DateTime(2026, 6, 29, 21)),
    _day(d0.add(const Duration(days: 1)), DateTime(2026, 6, 30, 6), DateTime(2026, 6, 30, 21)),
  ];

  test('before sunrise → next is today sunrise', () {
    final e = nextSunEvent(daily, DateTime(2026, 6, 29, 5))!;
    expect(e.isSunset, false);
    expect(e.until, const Duration(hours: 1));
  });

  test('midday → next is today sunset', () {
    final e = nextSunEvent(daily, DateTime(2026, 6, 29, 13))!;
    expect(e.isSunset, true);
    expect(e.until, const Duration(hours: 8));
  });

  test('after sunset → next is tomorrow sunrise', () {
    final e = nextSunEvent(daily, DateTime(2026, 6, 29, 22))!;
    expect(e.isSunset, false);
    expect(e.at, DateTime(2026, 6, 30, 6));
  });

  test('no future events → null', () {
    expect(nextSunEvent(daily, DateTime(2026, 7, 1)), isNull);
    expect(nextSunEvent(const [], DateTime(2026, 6, 29)), isNull);
  });

  test('formatCountdown', () {
    expect(formatCountdown(const Duration(hours: 3, minutes: 12)), '3h 12m');
    expect(formatCountdown(const Duration(minutes: 45)), '45m');
  });
}
