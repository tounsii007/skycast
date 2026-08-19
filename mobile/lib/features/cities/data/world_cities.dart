import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/foundation.dart' show compute;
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

/// Parses the compact `[name, cc, lat, lon, pop]` tuples. Top-level and pure so it can
/// run in a background isolate — 19k entries out of a 700 kB asset is far too much work
/// for the frame that opens the map.
List<City> parseWorldCities(Uint8List bytes) {
  final list = jsonDecode(utf8.decode(bytes)) as List;
  return [
    for (final e in list)
      if (e is List && e.length >= 5)
        City(e[0] as String, e[1] as String, (e[2] as num).toDouble(), (e[3] as num).toDouble(), (e[4] as num).toInt()),
  ];
}

/// Loads the bundled GeoNames cities (population >= 30k) once. ~19k entries, decoded off
/// the UI isolate: the bytes go straight to [compute], so neither the UTF-8 decode nor the
/// JSON parse blocks the frame. (On web `compute` runs inline — there are no isolates —
/// which is the same cost as before, not a regression.)
final worldCitiesProvider = FutureProvider<List<City>>((ref) async {
  final data = await rootBundle.load('assets/world_cities.json');
  return compute(
    parseWorldCities,
    data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes),
  );
});

/// Minimum population shown at a given zoom (mirrors the web cities floor).
int popFloor(double zoom) => switch (zoom) {
      <= 3 => 3000000,
      <= 4 => 1200000,
      <= 5 => 500000,
      <= 6 => 50000,
      _ => 0,
    };
