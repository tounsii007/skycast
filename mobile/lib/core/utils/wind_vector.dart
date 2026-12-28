import 'dart:math' as math;

/// Meteorological bearings point FROM the source; particles travel the opposite way.
({double east, double north}) windVector(double speed, double direction) {
  if (!speed.isFinite || !direction.isFinite || speed <= 0) return (east: 0, north: 0);
  final radians = direction * math.pi / 180;
  return (east: -math.sin(radians) * speed, north: -math.cos(radians) * speed);
}

double? parseWindDirection(Object? value) {
  if (value is! num || !value.isFinite || value < 0 || value > 360) return null;
  return value.toDouble() % 360;
}
