import 'dart:ui';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/cities/domain/map_field.dart';

void main() {
  group('idw', () {
    test('returns the exact value at a coincident sample point', () {
      final pts = [(lat: 0.0, lon: 0.0, t: 10.0), (lat: 1.0, lon: 1.0, t: 20.0)];
      expect(idw(pts, 0.0, 0.0), 10.0);
      expect(idw(pts, 1.0, 1.0), 20.0);
    });
    test('interpolates to the average at the midpoint of two equal samples', () {
      final pts = [(lat: 0.0, lon: 0.0, t: 10.0), (lat: 0.0, lon: 2.0, t: 20.0)];
      expect(idw(pts, 0.0, 1.0), closeTo(15.0, 1e-6));
    });
    test('weights the nearer sample more heavily', () {
      final pts = [(lat: 0.0, lon: 0.0, t: 0.0), (lat: 0.0, lon: 10.0, t: 100.0)];
      expect(idw(pts, 0.0, 1.0) < 50, isTrue); // closer to the 0-value point
    });
  });

  group('windColor', () {
    test('changes across the ramp and clamps above 60', () {
      expect(windColor(0), isNot(windColor(60)));
      expect(windColor(100), windColor(60));
    });
  });

  group('buildFieldPixels', () {
    test('returns gw*gh*4 RGBA bytes with the requested colour + alpha', () {
      final pts = [
        (lat: 1.0, lon: 0.0, t: 0.0),
        (lat: -1.0, lon: 0.0, t: 0.0),
        (lat: 0.0, lon: 1.0, t: 0.0),
      ];
      final px = buildFieldPixels(
        pts: pts,
        north: 1,
        south: -1,
        west: -1,
        east: 1,
        colorFor: (_) => const Color(0xFF112233),
        gw: 4,
        gh: 4,
        alpha: 150,
      );
      expect(px.length, 4 * 4 * 4);
      expect(px[0], 0x11);
      expect(px[1], 0x22);
      expect(px[2], 0x33);
      expect(px[3], 150);
    });
  });
}
