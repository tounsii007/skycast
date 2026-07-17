import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/climate/domain/best_time.dart';

void main() {
  group('best-time evalMonth (mirrors web BestTimeView.evalMonth)', () {
    test('a mild, dry month scores in the ideal band', () {
      // temp 18 → highEst 25 (ideal 20–28 → tScore 100); rain 20mm → rScore 89.
      final e = evalMonth(5, 18, 20);
      expect(e.score, greaterThanOrEqualTo(75));
      expect(e.band, VisitBand.ideal);
    });

    test('a cold month is penalised on temperature', () {
      // temp 0 → highEst 7; tScore = 100 - (20-7)*6 = 22.
      final e = evalMonth(0, 0, 10);
      expect(e.band, anyOf(VisitBand.avoid, VisitBand.fair));
      expect(e.score, lessThan(evalMonth(5, 18, 20).score));
    });

    test('a hot month is penalised too', () {
      // temp 30 → highEst 37; tScore = 100 - (37-28)*6 = 46.
      expect(evalMonth(6, 30, 5).score, lessThan(evalMonth(5, 18, 20).score));
    });

    test('heavy rain drags the score down', () {
      final dry = evalMonth(5, 18, 10).score;
      final wet = evalMonth(5, 18, 160).score; // rScore = max(0,100-88) = 12
      expect(wet, lessThan(dry));
    });

    test('a missing temperature normal yields avoid/0', () {
      final e = evalMonth(3, null, 40);
      expect(e.score, 0);
      expect(e.band, VisitBand.avoid);
    });

    test('scores stay within 0..100', () {
      for (final t in [-40.0, -10.0, 0.0, 12.0, 22.0, 35.0, 50.0]) {
        final e = evalMonth(0, t, 300);
        expect(e.score, inInclusiveRange(0, 100));
      }
    });
  });

  group('bestMonths', () {
    test('picks the highest-scoring month(s)', () {
      final temps = <double?>[0, 2, 8, 14, 18, 21, 23, 22, 18, 12, 6, 1];
      final precs = <double>[40, 35, 40, 45, 50, 45, 40, 45, 40, 50, 55, 45];
      final evals = evalMonths(temps, precs);
      final best = bestMonths(evals);
      expect(best, isNotEmpty);
      // The warm, mid-year months (indices 5–7) should win over the cold ones.
      for (final m in best) {
        expect(m, inInclusiveRange(4, 8));
      }
    });

    test('is empty when every temperature normal is missing', () {
      final evals = evalMonths(List<double?>.filled(12, null), List<double>.filled(12, 30));
      expect(bestMonths(evals), isEmpty);
    });
  });
}
