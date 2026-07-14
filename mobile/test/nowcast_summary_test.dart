import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/domain/nowcast_summary.dart';

NowcastPoint _p(double mm) => NowcastPoint(DateTime(2026, 6, 29, 9), mm, 0);

void main() {
  group('summarizeNowcast', () {
    test('empty series → none', () {
      final s = summarizeNowcast(const []);
      expect(s.state, NowcastState.none);
    });

    test('dry now, rain arrives at index 2 → startsIn 30 min', () {
      final s = summarizeNowcast([_p(0), _p(0), _p(0.5), _p(0.5)]);
      expect(s.state, NowcastState.dryStartsIn);
      expect(s.minutes, 30);
    });

    test('raining now, stops at bucket 2 → stopsIn 30 min', () {
      final s = summarizeNowcast([_p(0.4), _p(0.2), _p(0), _p(0)]);
      expect(s.state, NowcastState.rainingStopsIn);
      expect(s.minutes, 30);
    });

    test('raining throughout → continues', () {
      final s = summarizeNowcast([_p(0.4), _p(0.5), _p(0.6)]);
      expect(s.state, NowcastState.rainingContinues);
      expect(s.minutes, 0);
    });

    test('dry throughout → no rain', () {
      final s = summarizeNowcast([_p(0), _p(0.05), _p(0)]);
      expect(s.state, NowcastState.dryNoRain);
    });

    test('peak reflects the wettest bucket', () {
      final s = summarizeNowcast([_p(0.2), _p(1.4), _p(0.3)]);
      expect(s.peakMm, 1.4);
    });

    test('respects a custom threshold', () {
      // 0.2 mm is below a 0.3 threshold → treated as dry.
      final s = summarizeNowcast([_p(0.2), _p(0.2)], threshold: 0.3);
      expect(s.state, NowcastState.dryNoRain);
    });
  });

  test('nowcastHeadlineKey maps every state', () {
    for (final st in NowcastState.values) {
      expect(nowcastHeadlineKey(st), isNotEmpty);
    }
  });
}
