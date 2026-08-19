import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/foundation.dart' show compute;
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Country boundary rings: a list of rings, each a list of [lon, lat] points.
typedef CountryRings = List<List<List<double>>>;

/// Parses the ISO-keyed ring lists. Top-level and pure so it can run in a background
/// isolate — the nested per-point rebuild allocates tens of thousands of lists, which is
/// well past what a frame can absorb.
Map<String, CountryRings> parseCountryOutlines(Uint8List bytes) {
  final map = jsonDecode(utf8.decode(bytes)) as Map<String, dynamic>;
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
}

/// Loads the bundled world-atlas (110m) country silhouettes once, keyed by ISO
/// alpha-2. Generated from the same dataset the web uses (tool/gen_country_outlines.mjs).
/// Decoded off the UI isolate — see [parseCountryOutlines].
final countryOutlinesProvider = FutureProvider<Map<String, CountryRings>>((ref) async {
  final data = await rootBundle.load('assets/country_outlines.json');
  return compute(
    parseCountryOutlines,
    data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes),
  );
});
