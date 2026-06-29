import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/pro/domain/pro_insights.dart';

void main() {
  group('capacityFactor (turbine power curve)', () {
    test('zero below cut-in and above cut-out', () {
      expect(capacityFactor(0), 0);
      expect(capacityFactor(2 * 3.6), 0); // 2 m/s < 3 cut-in
      expect(capacityFactor(26 * 3.6), 0); // 26 m/s > 25 cut-out
    });
    test('full output from rated up to cut-out (inclusive)', () {
      expect(capacityFactor(12 * 3.6), 1); // rated
      expect(capacityFactor(25 * 3.6), 1); // cut-out
    });
    test('rises monotonically between cut-in and rated', () {
      expect(capacityFactor(5 * 3.6) < capacityFactor(8 * 3.6), isTrue);
      expect(capacityFactor(7.5 * 3.6), inExclusiveRange(0, 1));
    });
  });
}
