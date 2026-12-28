import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/wind_vector.dart';

void main() {
  test('wind travels away from its meteorological bearing', () {
    expect(windVector(10, 0).north, closeTo(-10, .0001));
    expect(windVector(10, 90).east, closeTo(-10, .0001));
    expect(windVector(10, 270).east, closeTo(10, .0001));
    expect(windVector(10, 359).north, closeTo(windVector(10, 1).north, .0001));
  });
  test('missing direction never becomes a false north wind', () {
    expect(parseWindDirection(null), isNull);
    expect(parseWindDirection(double.nan), isNull);
    expect(parseWindDirection(361), isNull);
    expect(parseWindDirection(360), 0);
    expect(windVector(0, 90), (east: 0.0, north: 0.0));
  });
}
