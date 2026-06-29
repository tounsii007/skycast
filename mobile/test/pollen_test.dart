import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/air_quality/domain/pollen.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

void main() {
  group('pollenLevel', () {
    test('zero / negative / non-finite => band 0', () {
      expect(pollenLevel(0), 0);
      expect(pollenLevel(-5), 0);
      expect(pollenLevel(double.nan), 0);
      expect(pollenLevel(double.infinity), 0); // non-finite guarded to band 0
    });
    test('thresholds 20 / 50 / 100', () {
      expect(pollenLevel(19.9), 0);
      expect(pollenLevel(20), 1);
      expect(pollenLevel(49.9), 1);
      expect(pollenLevel(50), 2);
      expect(pollenLevel(99.9), 2);
      expect(pollenLevel(100), 3);
      expect(pollenLevel(5000), 3);
    });
  });

  group('groupValue', () {
    test('trees = max(alder, birch, olive)', () {
      final p = {'alder': 5.0, 'birch': 42.0, 'olive': 12.0};
      expect(groupValue(p, PollenGroup.trees), 42.0);
    });
    test('weeds = max(mugwort, ragweed)', () {
      final p = {'mugwort': 8.0, 'ragweed': 3.0};
      expect(groupValue(p, PollenGroup.weeds), 8.0);
    });
    test('grass is its own value', () {
      expect(groupValue({'grass': 30.0}, PollenGroup.grasses), 30.0);
    });
    test('missing / non-finite allergens ignored', () {
      final p = {'alder': double.nan, 'birch': 7.0};
      expect(groupValue(p, PollenGroup.trees), 7.0);
      expect(groupValue(const {}, PollenGroup.trees), 0);
    });
  });

  group('dominantAllergen', () {
    test('picks the highest non-zero allergen', () {
      final p = {'grass': 60.0, 'birch': 10.0, 'olive': 0.0};
      expect(dominantAllergen(p)!.key, 'grass');
      expect(dominantAllergen(p)!.value, 60.0);
    });
    test('null when all zero', () {
      expect(dominantAllergen({'grass': 0.0, 'birch': 0.0}), isNull);
      expect(dominantAllergen(const {}), isNull);
    });
  });

  group('overallLevel', () {
    test('= worst group band', () {
      // grass 120 => band 3, dominates
      expect(overallLevel({'grass': 120.0, 'birch': 5.0}), 3);
      expect(overallLevel({'grass': 25.0, 'birch': 5.0}), 1);
      expect(overallLevel(const {}), 0);
    });
  });

  test('palette + keys are 4-band aligned', () {
    expect(pollenColors.length, 4);
    expect(pollenLevelKeys.length, 4);
  });

  group('PollenForecast.fromHourly', () {
    test('reduces hourly to per-day maxima', () {
      final times = ['2026-06-24T00:00', '2026-06-24T12:00', '2026-06-25T00:00', '2026-06-25T12:00'];
      final f = PollenForecast.fromHourly(times, {
        'grass': [10, 80, 5, 30],
        'birch': [0, 0, 60, 20],
      });
      expect(f.days.length, 2);
      expect(f.days[0].year, 2026);
      expect(f.days[0].month, 6);
      expect(f.days[0].day, 24);
      expect(f.daily['grass'], [80, 30]); // per-day max
      expect(f.daily['birch'], [0, 60]);
    });
    test('empty input', () {
      final f = PollenForecast.fromHourly(const [], const {});
      expect(f.isEmpty, isTrue);
    });
  });

  group('pollenSeason', () {
    test('northern hemisphere: trees peak in April', () {
      final t = pollenSeason(PollenGroup.trees, southern: false);
      expect(t.length, 12);
      expect(t[3], 1.0); // April index 3
    });
    test('southern hemisphere shifts by 6 months', () {
      final n = pollenSeason(PollenGroup.grasses, southern: false);
      final s = pollenSeason(PollenGroup.grasses, southern: true);
      for (var i = 0; i < 12; i++) {
        expect(s[i], n[(i + 6) % 12]);
      }
    });
  });

  group('forecast helpers', () {
    final f = PollenForecast.fromHourly(
      ['2026-06-24T00:00', '2026-06-25T00:00', '2026-06-26T00:00'],
      {
        'grass': [10, 90, 20],
        'birch': [50, 5, 5],
      },
    );
    test('overallDailySeries = worst allergen each day', () {
      expect(overallDailySeries(f), [50, 90, 20]);
    });
    test('peakDayIndex finds the worst day', () {
      expect(peakDayIndex(overallDailySeries(f)), 1);
      expect(peakDayIndex(const [0, 0, 0]), -1);
      expect(peakDayIndex(const []), -1);
    });
  });
}
