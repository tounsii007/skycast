import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/cities/domain/isotherms.dart';

void main() {
  group('buildIsotherms', () {
    // A simple west→east warm gradient: 0 °C in the west, 20 °C in the east.
    final grad = [
      (lat: 10.0, lon: 0.0, t: 0.0),
      (lat: 0.0, lon: 0.0, t: 0.0),
      (lat: 10.0, lon: 20.0, t: 20.0),
      (lat: 0.0, lon: 20.0, t: 20.0),
    ];

    List<IsothermSeg> build() => buildIsotherms(
          grad,
          north: 10,
          south: 0,
          west: 0,
          east: 20,
          gn: 24,
        );

    test('returns nothing with fewer than three samples', () {
      expect(
        buildIsotherms(
          [(lat: 0.0, lon: 0.0, t: 5.0), (lat: 1.0, lon: 1.0, t: 6.0)],
          north: 1, south: 0, west: 0, east: 1,
        ),
        isEmpty,
      );
    });

    test('traces 4-degree isotherms across a 0..20 gradient', () {
      final segs = build();
      expect(segs, isNotEmpty);
      // 4-degree bands within [0, 20) — the field grazes 0 at the west edge.
      final levels = {for (final s in segs) s.level}.toList()..sort();
      expect(levels, [0.0, 4.0, 8.0, 12.0, 16.0]);
    });

    test('every endpoint stays inside the geographic window', () {
      for (final s in build()) {
        for (final lat in [s.aLat, s.bLat]) {
          expect(lat, inInclusiveRange(0, 10));
        }
        for (final lon in [s.aLon, s.bLon]) {
          expect(lon, inInclusiveRange(0, 20));
        }
      }
    });

    test('a west→east gradient produces near-vertical (constant-lon) isolines', () {
      // For a pure longitudinal gradient each isotherm sits at a fixed longitude,
      // so both endpoints of a segment share ~the same lon and differ in lat.
      for (final s in build()) {
        expect((s.aLon - s.bLon).abs(), lessThan(1.0));
      }
    });
  });
}
