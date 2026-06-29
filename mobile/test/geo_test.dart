import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/geo.dart';

void main() {
  test('zero distance for identical points', () {
    expect(haversineKm(52.52, 13.405, 52.52, 13.405), closeTo(0, 0.001));
  });

  test('Berlin -> Munich is ~504 km', () {
    expect(haversineKm(52.52, 13.405, 48.137, 11.575), closeTo(504, 12));
  });

  test('London -> Paris is ~344 km', () {
    expect(haversineKm(51.5074, -0.1278, 48.8566, 2.3522), closeTo(344, 10));
  });

  test('symmetric in argument order', () {
    final a = haversineKm(40.71, -74.0, 51.5, -0.13);
    final b = haversineKm(51.5, -0.13, 40.71, -74.0);
    expect(a, closeTo(b, 0.001));
  });
}
