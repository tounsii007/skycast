// A place coordinate almost never sits on the river running through it — it lands on a
// low-flow land cell. Snapping to the main channel is what makes every figure on the screen
// describe the river rather than a drainage ditch, so the choice is pinned here.

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/flood/data/flood_data.dart';

void main() {
  group('snapGrid', () {
    test('probes a 5×5 grid around the place in one request', () {
      final g = snapGrid(52.52, 13.41);
      expect(g.lats.length, 25);
      expect(g.lons.length, 25);
      // ±0.10° ≈ ±11 km, which covers the channel for any town centre.
      expect(g.lats.reduce((a, b) => a < b ? a : b), closeTo(52.42, 1e-6));
      expect(g.lats.reduce((a, b) => a > b ? a : b), closeTo(52.62, 1e-6));
      expect(g.lons.reduce((a, b) => a < b ? a : b), closeTo(13.31, 1e-6));
      expect(g.lons.reduce((a, b) => a > b ? a : b), closeTo(13.51, 1e-6));
    });

    test('rounds coordinates to 4 dp so the request URL stays cacheable', () {
      // Full float precision would make every nearby request a distinct cache key at the
      // backend, for cells that are identical at the model's 5 km resolution.
      for (final v in [...snapGrid(52.523456789, 13.412345678).lats, ...snapGrid(52.523456789, 13.412345678).lons]) {
        expect(v, double.parse(v.toStringAsFixed(4)));
      }
    });
  });

  group('pickRiverCell', () {
    test('takes the highest-discharge cell and reports how far it moved', () {
      final best = pickRiverCell(52.52, 13.41, const [
        RiverCell(52.52, 13.41, 0.3, 0), // the land cell under the town centre
        RiverCell(52.57, 13.41, 240, 0), // the river
        RiverCell(52.47, 13.36, 12, 0),
      ]);
      expect(best.discharge, 240);
      expect(best.lat, 52.57);
      expect(best.distanceKm, greaterThan(4));
      expect(best.distanceKm, lessThan(7));
    });

    test('stays put when nothing beats the requested point', () {
      final best = pickRiverCell(52.52, 13.41, const []);
      expect(best.lat, 52.52);
      expect(best.lon, 13.41);
      expect(best.discharge, 0);
      expect(best.distanceKm, 0);
    });

    test('ignores non-finite candidates rather than snapping to them', () {
      final best = pickRiverCell(52.52, 13.41, const [
        RiverCell(52.60, 13.41, double.nan, 0),
        RiverCell(52.55, 13.41, double.infinity, 0),
        RiverCell(52.53, 13.41, 5, 0),
      ]);
      expect(best.discharge, 5);
      expect(best.lat, 52.53);
    });
  });

  test('todayUtcIso is a zero-padded calendar day', () {
    expect(todayUtcIso(), matches(RegExp(r'^\d{4}-\d{2}-\d{2}$')));
  });
}
