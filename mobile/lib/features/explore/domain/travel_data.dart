import 'dart:convert';
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/foundation.dart' show compute;
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

class Destination {
  final String name;
  final String country;
  final String countryCode;
  final double lat;
  final double lon;
  final String? blurb;
  const Destination(this.name, this.country, this.countryCode, this.lat, this.lon, [this.blurb]);

  factory Destination.fromJson(Map<String, dynamic> j) => Destination(
        j['name'] as String,
        j['country'] as String,
        j['countryCode'] as String,
        (j['lat'] as num).toDouble(),
        (j['lon'] as num).toDouble(),
        j['blurb'] as String?,
      );
}

/// Every Explore category (matches the web TravelExplorer segmented filter).
enum TravelCat {
  nearby, cities, middleEast, africa, asia, hottest, coldest, warnings,
  party, beaches, islands, ski, mountains, historic, lake, worldcup, industrial,
}

/// Region filter (continent overlays).
enum TravelRegion { worldwide, europe, americas, asia, africa, oceania, arab }

/// Loaded curated destination lists, keyed by the web data-file names.
class TravelData {
  final Map<String, List<Destination>> byKey;
  const TravelData(this.byKey);

  List<Destination> list(String key) => byKey[key] ?? const [];

  /// The pool used by the dynamic "Nearby" tab — curated lists merged + deduped.
  List<Destination> get nearbyPool {
    final seen = <String>{};
    final pool = <Destination>[];
    for (final k in ['CITIES', 'TOWNS', 'MOUNTAINS', 'HISTORIC', 'LAKE', 'BEACHES', 'ISLANDS']) {
      for (final d in list(k)) {
        final key = d.name.toLowerCase();
        if (seen.add(key)) pool.add(d);
      }
    }
    return pool;
  }
}

/// Parses the curated destination lists. Top-level and pure so it can run in a background
/// isolate rather than in the frame that opens Explore.
TravelData parseTravelData(Uint8List bytes) {
  final map = jsonDecode(utf8.decode(bytes)) as Map<String, dynamic>;
  final byKey = <String, List<Destination>>{};
  map.forEach((k, v) {
    byKey[k] = (v as List).map((e) => Destination.fromJson(e as Map<String, dynamic>)).toList();
  });
  return TravelData(byKey);
}

/// Loads `assets/travel_data.json` once, decoded off the UI isolate — see [parseTravelData].
final travelDataProvider = FutureProvider<TravelData>((ref) async {
  final data = await rootBundle.load('assets/travel_data.json');
  return compute(
    parseTravelData,
    data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes),
  );
});

/// JSON key for the curated list backing a category (null = dynamic/derived).
String? categoryKey(TravelCat c) {
  switch (c) {
    case TravelCat.cities: return 'CITIES';
    case TravelCat.middleEast: return 'MIDDLE_EAST';
    case TravelCat.africa: return 'AFRICA';
    case TravelCat.asia: return 'ASIA';
    case TravelCat.hottest: return 'HOTTEST';
    case TravelCat.coldest: return 'COLDEST';
    case TravelCat.party: return 'PARTY';
    case TravelCat.beaches: return 'BEACHES';
    case TravelCat.islands: return 'ISLANDS';
    case TravelCat.ski: return 'SKI';
    case TravelCat.mountains: return 'MOUNTAINS';
    case TravelCat.historic: return 'HISTORIC';
    case TravelCat.lake: return 'LAKE';
    case TravelCat.worldcup: return 'WORLDCUP';
    case TravelCat.industrial: return 'INDUSTRIAL';
    case TravelCat.warnings: return 'CITIES'; // ranked by warning severity
    case TravelCat.nearby: return null;
  }
}

// --------------------------------------------------------------------------
// Haversine + Nearby
// --------------------------------------------------------------------------
double distanceKm(double lat1, double lon1, double lat2, double lon2) {
  const r = 6371.0;
  double rad(double d) => d * math.pi / 180;
  final dLat = rad(lat2 - lat1);
  final dLon = rad(lon2 - lon1);
  final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
      math.cos(rad(lat1)) * math.cos(rad(lat2)) * math.sin(dLon / 2) * math.sin(dLon / 2);
  return 2 * r * math.asin(math.min(1, math.sqrt(a)));
}

/// Candidate places near (lat,lon): distance-sorted, deduped, self dropped.
List<({Destination dest, double km})> nearbyCandidates(
  List<Destination> pool,
  double lat,
  double lon, {
  int keep = 120,
}) {
  final scored = pool
      .map((d) => (dest: d, km: distanceKm(lat, lon, d.lat, d.lon)))
      .where((e) => e.km >= 1.5)
      .toList()
    ..sort((a, b) => a.km.compareTo(b.km));
  final seen = <String>{};
  final out = <({Destination dest, double km})>[];
  for (final e in scored) {
    final cell = '${e.dest.lat.toStringAsFixed(2)},${e.dest.lon.toStringAsFixed(2)}';
    if (seen.add(e.dest.name.toLowerCase()) && seen.add(cell)) {
      out.add(e);
      if (out.length >= keep) break;
    }
  }
  return out;
}

/// Slice candidates to a distance ring (minKm, radiusKm].
List<({Destination dest, double km})> sliceNearby(
  List<({Destination dest, double km})> candidates,
  double radiusKm, {
  double minKm = 0,
  int max = 24,
}) {
  var inRing = candidates.where((e) => e.km > minKm && e.km <= radiusKm).toList();
  if (inRing.isEmpty) inRing = candidates.where((e) => e.km <= radiusKm).toList();
  if (inRing.isEmpty) inRing = candidates.take(6).toList();
  return inRing.take(max).toList();
}

// --------------------------------------------------------------------------
// World Cup editions (year picker)
// --------------------------------------------------------------------------
const worldCupYears = {
  1930, 1934, 1938, 1950, 1954, 1958, 1962, 1966, 1970, 1974, 1978, 1982,
  1986, 1990, 1994, 1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026, 2030, 2034,
};

List<int> yearsInBlurb(String? blurb) {
  if (blurb == null) return const [];
  return RegExp(r'\d{4}')
      .allMatches(blurb)
      .map((m) => int.parse(m.group(0)!))
      .where(worldCupYears.contains)
      .toSet()
      .toList()
    ..sort();
}

/// All edition years present across a WORLDCUP list, newest first.
List<int> worldCupEditions(List<Destination> list) {
  final years = <int>{};
  for (final d in list) {
    years.addAll(yearsInBlurb(d.blurb));
  }
  final out = years.toList()..sort((a, b) => b.compareTo(a));
  return out.isEmpty ? [2026] : out;
}

// --------------------------------------------------------------------------
// Continent membership for the region filter.
// --------------------------------------------------------------------------
const _europe = {
  'AD','AL','AT','BA','BE','BG','BY','CH','CY','CZ','DE','DK','EE','ES','FI','FO','FR','GB','GG','GI','GR','HR','HU','IE','IM','IS','IT','JE','LI','LT','LU','LV','MC','MD','ME','MK','MT','NL','NO','PL','PT','RO','RS','RU','SE','SI','SK','SM','TR','UA','VA','XK',
};
const _asia = {
  'AE','AF','AM','AZ','BD','BH','BN','BT','CN','GE','HK','ID','IL','IN','IQ','IR','JO','JP','KG','KH','KP','KR','KW','KZ','LA','LB','LK','MM','MN','MO','MV','MY','NP','OM','PH','PK','PS','QA','SA','SG','SY','TH','TJ','TL','TM','TW','UZ','VN','YE',
};
const _africa = {
  'AO','BF','BI','BJ','BW','CD','CF','CG','CI','CM','CV','DJ','DZ','EG','EH','ER','ET','GA','GH','GM','GN','GQ','GW','KE','KM','LR','LS','LY','MA','MG','ML','MR','MU','MW','MZ','NA','NE','NG','RW','SC','SD','SL','SN','SO','SS','ST','SZ','TD','TG','TN','TZ','UG','ZA','ZM','ZW',
};
const _americas = {
  'AG','AI','AR','AW','BB','BL','BM','BO','BQ','BR','BS','BZ','CA','CL','CO','CR','CU','CW','DM','DO','EC','FK','GD','GF','GL','GP','GT','GY','HN','HT','JM','KN','KY','LC','MF','MQ','MS','MX','NI','PA','PE','PM','PR','PY','SR','SV','SX','TC','TT','US','UY','VC','VE','VG','VI',
};
const _oceania = {
  'AS','AU','CK','FJ','FM','GU','KI','MH','MP','NC','NF','NR','NU','NZ','PF','PG','PW','SB','TK','TO','TV','VU','WF','WS',
};
const _arab = {
  'AE','BH','DJ','DZ','EG','IQ','JO','KM','KW','LB','LY','MA','MR','OM','PS','QA','SA','SD','SO','SY','TN','YE',
};

bool inRegion(String cc, TravelRegion region) {
  final c = cc.toUpperCase();
  switch (region) {
    case TravelRegion.worldwide: return true;
    case TravelRegion.europe: return _europe.contains(c);
    case TravelRegion.asia: return _asia.contains(c);
    case TravelRegion.africa: return _africa.contains(c);
    case TravelRegion.americas: return _americas.contains(c);
    case TravelRegion.oceania: return _oceania.contains(c);
    case TravelRegion.arab: return _arab.contains(c);
  }
}
