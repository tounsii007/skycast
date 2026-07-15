import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/domain/dayparts.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

HourPoint _h(DateTime t, double temp) => HourPoint(t, temp, 1, 0, true, 5);

void main() {
  test('groups hours into morning/afternoon/evening ranges', () {
    final base = DateTime(2026, 6, 29, 6);
    final hrs = [
      for (var i = 0; i < 18; i++) _h(base.add(Duration(hours: i)), 10.0 + i), // 06:00..23:00
    ];
    final parts = computeDayparts(hrs, maxParts: 3);
    expect(parts.length, 3);
    expect(parts[0].part, 0); // morning 06-11
    expect(parts[1].part, 1); // afternoon 12-17
    expect(parts[2].part, 2); // evening 18-23
    // morning covers 06..11 → temps 10..15
    expect(parts[0].min, 10);
    expect(parts[0].max, 15);
  });

  test('empty input → empty', () {
    expect(computeDayparts(const []), isEmpty);
  });

  test('respects maxParts cap', () {
    final base = DateTime(2026, 6, 29, 6);
    final hrs = [for (var i = 0; i < 48; i++) _h(base.add(Duration(hours: i)), 12.0)];
    expect(computeDayparts(hrs, maxParts: 4).length, 4);
  });

  test('daypartKey maps indices', () {
    expect(daypartKey(0), 'part.morning');
    expect(daypartKey(1), 'part.afternoon');
    expect(daypartKey(2), 'part.evening');
  });
}
