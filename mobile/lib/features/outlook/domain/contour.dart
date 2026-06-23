import 'dart:ui';

/// Contour thresholds spaced [step] apart covering the value range [lo, hi],
/// capped at [max] levels (e.g. 4-degree isotherm bands for the temp overlay).
List<double> contourLevels(double lo, double hi, {double step = 4, int max = 8}) {
  final out = <double>[];
  for (var th = (lo / step).ceil() * step; th < hi && out.length < max; th += step) {
    out.add(th);
  }
  return out;
}

/// Marching-squares isolines for a [gn] x [gn] lattice [grid] (row-major) at each
/// threshold in [thresholds]. Returns line segments in LATTICE coordinates
/// (x, y in 0..gn-1) so the caller scales them to pixels. Pure + unit-testable —
/// the painter only draws the result.
List<(Offset, Offset)> marchingSquares(List<double> grid, int gn, List<double> thresholds) {
  double v(int gx, int gy) => grid[gy * gn + gx];
  double t(double a, double b, double th) => (b - a).abs() < 1e-9 ? 0.5 : (th - a) / (b - a);
  final segs = <(Offset, Offset)>[];
  for (final th in thresholds) {
    for (var gy = 0; gy < gn - 1; gy++) {
      for (var gx = 0; gx < gn - 1; gx++) {
        final tl = v(gx, gy), tr = v(gx + 1, gy), br = v(gx + 1, gy + 1), bl = v(gx, gy + 1);
        var idx = 0;
        if (tl > th) idx |= 8;
        if (tr > th) idx |= 4;
        if (br > th) idx |= 2;
        if (bl > th) idx |= 1;
        if (idx == 0 || idx == 15) continue;
        Offset top() => Offset(gx + t(tl, tr, th), gy.toDouble());
        Offset right() => Offset((gx + 1).toDouble(), gy + t(tr, br, th));
        Offset bottom() => Offset(gx + t(bl, br, th), (gy + 1).toDouble());
        Offset left() => Offset(gx.toDouble(), gy + t(tl, bl, th));
        switch (idx) {
          case 1:
          case 14:
            segs.add((left(), bottom()));
          case 2:
          case 13:
            segs.add((bottom(), right()));
          case 3:
          case 12:
            segs.add((left(), right()));
          case 4:
          case 11:
            segs.add((top(), right()));
          case 6:
          case 9:
            segs.add((top(), bottom()));
          case 7:
          case 8:
            segs.add((left(), top()));
          case 5:
            segs.add((left(), top()));
            segs.add((bottom(), right()));
          case 10:
            segs.add((left(), bottom()));
            segs.add((top(), right()));
        }
      }
    }
  }
  return segs;
}
