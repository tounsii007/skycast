import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/fact_levels.dart';

void main() {
  test('factLevel classifies by band boundary (v < boundary → lower band)', () {
    // humidity bands = [30, 55, 80]
    expect(factLevel(FactMetric.humidity, 20), 0);
    expect(factLevel(FactMetric.humidity, 30), 1);
    expect(factLevel(FactMetric.humidity, 54), 1);
    expect(factLevel(FactMetric.humidity, 55), 2);
    expect(factLevel(FactMetric.humidity, 79), 2);
    expect(factLevel(FactMetric.humidity, 80), 3);
    expect(factLevel(FactMetric.humidity, 100), 3);
  });

  test('pressure uses its own band (1005/1018/1028)', () {
    expect(factLevel(FactMetric.pressure, 1000), 0);
    expect(factLevel(FactMetric.pressure, 1010), 1);
    expect(factLevel(FactMetric.pressure, 1020), 2);
    expect(factLevel(FactMetric.pressure, 1030), 3);
  });

  test('every band has a colour and an lvl.* label key', () {
    expect(levelColors.length, 4);
    for (var lvl = 0; lvl < 4; lvl++) {
      expect(levelLabelKey(lvl), startsWith('lvl.'));
    }
  });
}
