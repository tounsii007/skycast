import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/aviation/data/aviation_data.dart';

void main() {
  group('flightCategory', () {
    test('VFR when both ceiling and visibility are high', () {
      expect(flightCategory(5000, 10), 0);
    });
    test('ranks by the worse of ceiling and visibility', () {
      expect(flightCategory(2000, 10), 1); // ceiling -> MVFR
      expect(flightCategory(5000, 2), 2); // vis -> IFR
      expect(flightCategory(300, 10), 3); // ceiling -> LIFR
      expect(flightCategory(2000, 0.5), 3); // max(MVFR, LIFR) = LIFR
    });
    test('inclusive boundaries map to MVFR', () {
      expect(flightCategory(3000, 10), 1); // ceiling <= 3000
      expect(flightCategory(5000, 5), 1); // vis <= 5
    });
  });

  group('unit conversions', () {
    test('km/h to knots', () => expect(kmhToKt(100), closeTo(53.9957, 0.01)));
    test('metres to feet', () => expect(mToFt(1000), closeTo(3280.84, 0.1)));
    test('metres to statute miles', () => expect(mToSm(1609.344), closeTo(1.0, 1e-6)));
  });

  group('crosswindKt', () {
    test('perpendicular wind is the full speed; aligned is zero', () {
      expect(crosswindKt(10, 90, 0), closeTo(10, 1e-6));
      expect(crosswindKt(10, 0, 0), closeTo(0, 1e-6));
    });
  });

  group('estimateCeilingFt', () {
    test('infinite ceiling when low cloud is below 50%', () {
      expect(estimateCeilingFt(20, 10, 40), double.infinity);
    });
    test('410 ft per degree of temp/dew spread when overcast', () {
      expect(estimateCeilingFt(20, 10, 80), closeTo(4100, 1e-6));
      expect(estimateCeilingFt(20, 20, 80), 0);
    });
  });
}
