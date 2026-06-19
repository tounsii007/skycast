import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Country boundary rings: a list of rings, each a list of [lon, lat] points.
typedef CountryRings = List<List<List<double>>>;

/// Loads the bundled world-atlas (110m) country silhouettes once, keyed by ISO
/// alpha-2. Generated from the same dataset the web uses (tool/gen_country_outlines.mjs).
final countryOutlinesProvider = FutureProvider<Map<String, CountryRings>>((ref) async {
  final raw = await rootBundle.loadString('assets/country_outlines.json');
  final map = jsonDecode(raw) as Map<String, dynamic>;
  final out = <String, CountryRings>{};
  map.forEach((cc, rings) {
    out[cc] = [
      for (final r in rings as List)
        [
          for (final p in r as List)
            [((p as List)[0] as num).toDouble(), (p[1] as num).toDouble()],
        ],
    ];
  });
  return out;
});
