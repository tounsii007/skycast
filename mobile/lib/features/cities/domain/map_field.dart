import 'dart:typed_data';
import 'dart:ui';

/// Inverse-distance-weighted interpolation of scattered samples [pts] at
/// ([lat],[lon]). Returns the exact sample value at a coincident point.
double idw(List<({double lat, double lon, double t})> pts, double lat, double lon) {
  var ws = 0.0, ts = 0.0;
  for (final p in pts) {
    final dla = p.lat - lat, dlo = p.lon - lon;
    final d2 = dla * dla + dlo * dlo;
    if (d2 < 1e-6) return p.t;
    final w = 1 / d2;
    ws += w;
    ts += w * p.t;
  }
  return ws > 0 ? ts / ws : 0;
}

/// Wind-speed colour ramp (km/h), clamped at 60 — mirrors the web wind legend.
Color windColor(double kmh) {
  const stops = [
    (0.0, Color(0xFF78BEFF)),
    (20.0, Color(0xFF78E6C8)),
    (40.0, Color(0xFFFFD24C)),
    (60.0, Color(0xFFFF5D6C)),
  ];
  final v = kmh.clamp(0.0, 60.0);
  for (var i = 0; i < stops.length - 1; i++) {
    final a = stops[i], b = stops[i + 1];
    if (v <= b.$1) return Color.lerp(a.$2, b.$2, (v - a.$1) / (b.$1 - a.$1))!;
  }
  return stops.last.$2;
}

/// Cloud-cover colour ramp (%) — mirrors the web clouds legend (#0b1020 → #e2ecff).
Color cloudColor(double pct) {
  const stops = [
    (0.0, Color(0xFF0B1020)),
    (33.0, Color(0xFF3A4A6A)),
    (67.0, Color(0xFF8AA0C0)),
    (100.0, Color(0xFFE2ECFF)),
  ];
  final v = pct.clamp(0.0, 100.0);
  for (var i = 0; i < stops.length - 1; i++) {
    final a = stops[i], b = stops[i + 1];
    if (v <= b.$1) return Color.lerp(a.$2, b.$2, (v - a.$1) / (b.$1 - a.$1))!;
  }
  return stops.last.$2;
}

/// Builds the RGBA pixel buffer (length gw*gh*4) for an IDW field over the
/// lat/lon bounds, colouring each cell via [colorFor]. Pure + GPU-free, so it
/// is unit-testable; the screen decodes the buffer into a `ui.Image` separately.
Uint8List buildFieldPixels({
  required List<({double lat, double lon, double t})> pts,
  required double north,
  required double south,
  required double west,
  required double east,
  required Color Function(double) colorFor,
  int gw = 72,
  int gh = 72,
  int alpha = 150,
}) {
  final px = Uint8List(gw * gh * 4);
  for (var y = 0; y < gh; y++) {
    final lat = north + (south - north) * (y / (gh - 1));
    for (var x = 0; x < gw; x++) {
      final lon = west + (east - west) * (x / (gw - 1));
      final col = colorFor(idw(pts, lat, lon));
      final i = (y * gw + x) * 4;
      px[i] = (col.r * 255).round();
      px[i + 1] = (col.g * 255).round();
      px[i + 2] = (col.b * 255).round();
      px[i + 3] = alpha;
    }
  }
  return px;
}
