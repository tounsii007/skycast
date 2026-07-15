import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/compare/domain/compare_logic.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentBrief _b({
  double temp = 20, double feels = 20, int rain = 10, int cloud = 20,
  double wind = 10, int humidity = 50, double uv = 4,
}) =>
    CurrentBrief(
      temperature: temp, apparentTemperature: feels, weatherCode: 1, isDay: true,
      windSpeed: wind, humidity: humidity, uvIndexMax: uv, precipProbMax: rain,
      tempMax: temp + 3, tempMin: temp - 5, cloudCover: cloud,
    );

void main() {
  test('builds the full metric row set', () {
    final m = buildComparison(_b(), _b());
    expect(m.length, 7);
    expect(m.map((e) => e.labelKey), containsAll(['cmp.temp', 'cmp.rain', 'cmp.sun', 'cmp.wind', 'cmp.uv']));
  });

  test('warmer side wins temperature; drier side wins rain', () {
    final m = buildComparison(_b(temp: 25, rain: 5), _b(temp: 18, rain: 40));
    final temp = m.firstWhere((e) => e.labelKey == 'cmp.temp');
    final rain = m.firstWhere((e) => e.labelKey == 'cmp.rain');
    expect(temp.better, Side.a); // warmer A
    expect(rain.better, Side.a); // drier A (lower precip prob)
    expect(temp.delta, 7);
  });

  test('equal metrics tie', () {
    final m = buildComparison(_b(), _b());
    expect(m.every((e) => e.better == Side.tie), true);
  });

  test('overallWinner counts metric wins', () {
    final m = buildComparison(_b(temp: 26, rain: 5, cloud: 5, wind: 5), _b(temp: 15, rain: 60, cloud: 90, wind: 30));
    expect(overallWinner(m), Side.a);
  });

  test('overall tie when even', () {
    final m = buildComparison(_b(), _b());
    expect(overallWinner(m), Side.tie);
  });
}
