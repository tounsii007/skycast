import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

class City {
  final String name;
  final String cc;
  final double lat;
  final double lon;
  final int pop;
  const City(this.name, this.cc, this.lat, this.lon, this.pop);
}

/// Loads the bundled GeoNames cities (population >= 30k) once. ~19k entries,
/// parsed from compact `[name, cc, lat, lon, pop]` tuples to keep the asset small.
final worldCitiesProvider = FutureProvider<List<City>>((ref) async {
  final raw = await rootBundle.loadString('assets/world_cities.json');
  final list = jsonDecode(raw) as List;
  return [
    for (final e in list)
      if (e is List && e.length >= 5)
        City(e[0] as String, e[1] as String, (e[2] as num).toDouble(), (e[3] as num).toDouble(), (e[4] as num).toInt()),
  ];
});

/// Minimum population shown at a given zoom (mirrors the web cities floor).
int popFloor(double zoom) {
  if (zoom <= 3) return 3000000;
  if (zoom <= 4) return 1200000;
  if (zoom <= 5) return 500000;
  if (zoom <= 6) return 50000;
  return 0;
}
