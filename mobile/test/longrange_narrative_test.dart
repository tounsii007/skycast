import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/longrange/data/longrange_data.dart';

LrDay _d(DateTime date, double mean, double precipProb) =>
    LrDay(date, mean + 4, mean - 4, mean, 0, precipProb, 10, 1);

LongrangeData _data(List<double> means, List<double> pops) {
  final base = DateTime(2026, 6, 29);
  return LongrangeData([
    for (var i = 0; i < means.length; i++) _d(base.add(Duration(days: i)), means[i], pops[i]),
  ], const []);
}

void main() {
  test('rising means → warming trend', () {
    final n = longrangeNarrative(_data([10, 11, 12, 13, 16, 17, 18, 19], [0, 0, 0, 0, 0, 0, 0, 0]));
    expect(n.trendKey, 'lr.warming');
  });

  test('falling means → cooling trend', () {
    final n = longrangeNarrative(_data([20, 19, 18, 17, 12, 11, 10, 9], [0, 0, 0, 0, 0, 0, 0, 0]));
    expect(n.trendKey, 'lr.cooling');
  });

  test('flat means → steady', () {
    final n = longrangeNarrative(_data([15, 15, 15, 15, 15, 15, 15, 15], [0, 0, 0, 0, 0, 0, 0, 0]));
    expect(n.trendKey, 'lr.steady');
  });

  test('surfaces the wettest day when >=30%', () {
    final n = longrangeNarrative(_data([15, 15, 15, 15], [10, 70, 20, 5]));
    expect(n.wettestDayIndex, 1);
    expect(n.wettestProb, 70);
  });

  test('hides an insignificant wettest day (<30%)', () {
    final n = longrangeNarrative(_data([15, 15, 15, 15], [10, 20, 15, 5]));
    expect(n.wettestDayIndex, -1);
  });
}
