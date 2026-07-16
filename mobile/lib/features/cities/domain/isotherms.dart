import 'map_field.dart';
import '../../outlook/domain/contour.dart';

/// One isotherm line segment in geographic coordinates, tagged with the
/// temperature [level] (°C) it traces so the map can label the contour.
typedef IsothermSeg = ({double aLat, double aLon, double bLat, double bLon, double level});

/// Builds isotherm (equal-temperature) contour lines over the IDW temperature
/// field defined by scattered [pts], across the lat/lon window.
///
/// Pure + GPU-free so it is unit-testable: it samples a [gn]×[gn] lattice, then
/// runs marching-squares per threshold (one level at a time, so each returned
/// segment keeps its temperature label) and maps lattice cells back to lat/lon.
/// The map layer only reprojects and paints the result.
List<IsothermSeg> buildIsotherms(
  List<({double lat, double lon, double t})> pts, {
  required double north,
  required double south,
  required double west,
  required double east,
  int gn = 48,
  double step = 4,
  int maxLevels = 8,
}) {
  if (pts.length < 3 || gn < 2) return const [];

  // Sample the field on a regular lattice; gy=0 is the north (top) edge.
  final grid = List<double>.filled(gn * gn, 0);
  var lo = double.infinity, hi = -double.infinity;
  for (var gy = 0; gy < gn; gy++) {
    final lat = north + (south - north) * (gy / (gn - 1));
    for (var gx = 0; gx < gn; gx++) {
      final lon = west + (east - west) * (gx / (gn - 1));
      final v = idw(pts, lat, lon);
      grid[gy * gn + gx] = v;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }

  final levels = contourLevels(lo, hi, step: step, max: maxLevels);
  if (levels.isEmpty) return const [];

  double latOf(double gy) => north + (south - north) * (gy / (gn - 1));
  double lonOf(double gx) => west + (east - west) * (gx / (gn - 1));

  final out = <IsothermSeg>[];
  for (final level in levels) {
    for (final (a, b) in marchingSquares(grid, gn, [level])) {
      out.add((
        aLat: latOf(a.dy),
        aLon: lonOf(a.dx),
        bLat: latOf(b.dy),
        bLon: lonOf(b.dx),
        level: level,
      ));
    }
  }
  return out;
}
