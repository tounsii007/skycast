import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_client.dart';
import '../../../core/network/upstream.dart';
import '../../../core/providers/app_providers.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/flood_analysis.dart';

/// GloFAS daily variables. The deterministic `river_discharge` spans past+forecast
/// (seamless); the *_mean/_median/_min/_max/_p25/_p75 fields carry the ensemble spread and
/// are only populated over the forecast horizon.
const _dailyVars = 'river_discharge,river_discharge_mean,river_discharge_median,'
    'river_discharge_min,river_discharge_max,river_discharge_p25,river_discharge_p75';

/// Climatological reference window. Coverage depth varies by cell (some start in the
/// mid-1990s despite the documented 1984 reanalysis), so a broad fixed window is requested
/// and the ACTUAL covered years are derived from the non-null data. Fixed dates also keep
/// the (heavy) climatology response cacheable at the backend.
const _climoStart = '1992-01-01';
const _climoEnd = '2024-12-31';

/// Forecast horizon pulled for the outlook. The risk band only reads the first
/// [riskHorizonDays] of it; the rest is context for the chart.
const _forecastDays = 120;

/// Recent past requested, comfortably covering the 90-day trend.
const _pastDays = 100;

/// GloFAS v4 grid spacing (~5 km) and the search radius (±0.10° ≈ ±11 km → a 5×5 probe).
const _snapStep = 0.05;
const _snapRing = 2;

/// A candidate grid cell from the river-snap probe.
class RiverCell {
  final double lat;
  final double lon;
  final double discharge;
  final double distanceKm;
  const RiverCell(this.lat, this.lon, this.discharge, this.distanceKm);
}

/// Pick the main-channel cell out of a snap probe: the highest-discharge candidate.
///
/// A bare place coordinate usually lands on a low-flow land cell (0.3 m³/s) rather than the
/// river running through the town (hundreds of m³/s), so without this every downstream
/// figure would describe a ditch. PURE, so the choice is unit-tested without a socket.
/// Returns the requested point unchanged when nothing usable came back.
RiverCell pickRiverCell(double lat, double lon, List<RiverCell> candidates) {
  var best = RiverCell(lat, lon, 0, 0);
  for (final c in candidates) {
    if (!c.discharge.isFinite || c.discharge <= best.discharge) continue;
    best = RiverCell(c.lat, c.lon, c.discharge, haversineKm(lat, lon, c.lat, c.lon));
  }
  return best;
}

/// Builds the multi-coordinate snap probe — one request covering a (2·ring+1)² grid.
({List<double> lats, List<double> lons}) snapGrid(double lat, double lon) {
  final lats = <double>[];
  final lons = <double>[];
  for (var i = -_snapRing; i <= _snapRing; i++) {
    for (var j = -_snapRing; j <= _snapRing; j++) {
      lats.add(double.parse((lat + i * _snapStep).toStringAsFixed(4)));
      lons.add(double.parse((lon + j * _snapStep).toStringAsFixed(4)));
    }
  }
  return (lats: lats, lons: lons);
}

/// Meteorological drivers behind the discharge, from the ordinary forecast on the SNAPPED
/// river cell — the "why" behind a rising or falling river: rain feeding it, how saturated
/// the ground already is (saturated ground runs straight off), and any snowpack that can add
/// meltwater. GloFAS itself carries only discharge, so this is a separate, best-effort call.
class FloodDrivers {
  /// Current volumetric topsoil moisture, 0–1 cm (m³/m³; ~0.4 ≈ saturated).
  final double? soilMoisture;

  /// Current root-zone moisture, 3–9 cm (m³/m³).
  final double? soilMoistureMid;

  /// Current snow depth (m).
  final double? snowDepth;

  /// Total rain over the next 7 days (mm).
  final double? rain7;

  /// Wettest single day in the next 7 days (mm).
  final double? rainMaxDay;

  /// Peak daily precipitation probability over the next 7 days (%).
  final double? rainProbMax;

  /// Total snowfall over the next 7 days (cm) — potential future melt load.
  final double? snowfall7;

  /// Per-day rain for the small bar strip (up to 7).
  final List<({DateTime date, double? mm, double? prob})> days;

  const FloodDrivers({
    required this.soilMoisture,
    required this.soilMoistureMid,
    required this.snowDepth,
    required this.rain7,
    required this.rainMaxDay,
    required this.rainProbMax,
    required this.snowfall7,
    required this.days,
  });

  /// Nothing usable came back for this cell → the panel hides rather than showing dashes.
  bool get hasSignal => rain7 != null || soilMoisture != null || snowDepth != null;
}

/// Everything the River & Flood screen renders. [data] is null when the cell carries no
/// river; [drivers] is null when the (best-effort) driver call gave nothing.
class FloodBundle {
  final FloodData? data;
  final FloodDrivers? drivers;
  const FloodBundle(this.data, this.drivers);
}

/// ISO yyyy-mm-dd for "today" in UTC — GloFAS daily buckets are UTC-day aligned.
String todayUtcIso() {
  final n = DateTime.now().toUtc();
  return '${n.year.toString().padLeft(4, '0')}-${n.month.toString().padLeft(2, '0')}-'
      '${n.day.toString().padLeft(2, '0')}';
}

double? _num(Object? v) => v is num ? v.toDouble() : null;

/// Snap the place coordinate to the river channel nearby, in ONE multi-coordinate call.
/// Best-effort: the requested point is returned unchanged on any failure.
Future<RiverCell> snapToRiver(DioClient client, double lat, double lon) async {
  try {
    final grid = snapGrid(lat, lon);
    final data = await client.getJson(Upstream.flood, query: {
      'latitude': grid.lats.join(','),
      'longitude': grid.lons.join(','),
      'daily': 'river_discharge',
      'forecast_days': 1,
      'timeformat': 'iso8601',
    }).timeout(const Duration(seconds: 12));
    final cells = data is List ? data : [data];
    final candidates = <RiverCell>[];
    for (final cell in cells) {
      if (cell is! Map) continue;
      final v = _num(((cell['daily'] as Map?)?['river_discharge'] as List?)?.firstOrNull);
      final cLat = _num(cell['latitude']);
      final cLon = _num(cell['longitude']);
      if (v == null || cLat == null || cLon == null) continue;
      candidates.add(RiverCell(cLat, cLon, v, 0));
    }
    return pickRiverCell(lat, lon, candidates);
  } catch (_) {
    return RiverCell(lat, lon, 0, 0);
  }
}

/// The analysed river picture for the selected place. Two GloFAS calls (recent+forecast and
/// the fixed climatology window) plus one best-effort driver call, all through the backend
/// passthrough. `keepAlive` because the climatology is a heavy, essentially static payload —
/// leaving and re-entering the screen must not re-fetch 30 years of daily values.
final floodProvider = FutureProvider<FloodBundle>((ref) async {
  ref.keepAlive();
  final (lat, lon) =
      ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);

  // Snap first — every figure below then describes the actual river, not the low-flow land
  // cell under the town centre.
  final snap = await snapToRiver(client, lat, lon);

  final recentFuture = client.getJson(Upstream.flood, query: {
    'latitude': snap.lat,
    'longitude': snap.lon,
    'daily': _dailyVars,
    'past_days': _pastDays,
    'forecast_days': _forecastDays,
    'timeformat': 'iso8601',
  });
  final climoFuture = client.getJson(Upstream.flood, query: {
    'latitude': snap.lat,
    'longitude': snap.lon,
    'daily': 'river_discharge',
    'start_date': _climoStart,
    'end_date': _climoEnd,
    'timeformat': 'iso8601',
  });

  // The drivers call goes out alongside the two GloFAS calls rather than after them: it
  // depends only on the snapped cell, so awaiting it in sequence would add a whole round
  // trip to the time the screen takes to appear.
  final driversFuture = _drivers(client, snap.lat, snap.lon);

  final responses = await Future.wait([recentFuture, climoFuture]);
  final data = analyseFlood(
    snap.lat,
    snap.lon,
    (responses[0] as Map).cast<String, dynamic>(),
    (responses[1] as Map).cast<String, dynamic>(),
    todayUtcIso(),
    snapDistanceKm: snap.distanceKm,
  );
  final drivers = await driversFuture; // already resolved or nearly so; never throws
  if (data == null || !data.hasSignal) return const FloodBundle(null, null);

  return FloodBundle(data, drivers);
});

/// Best-effort — a dead driver call leaves the hydrology intact and just hides the panel.
Future<FloodDrivers?> _drivers(DioClient client, double lat, double lon) async {
  try {
    final data = await client.getJson(Upstream.forecast, query: {
      'latitude': lat,
      'longitude': lon,
      'daily': 'precipitation_sum,precipitation_probability_max,snowfall_sum',
      'current': 'soil_moisture_0_to_1cm,soil_moisture_3_to_9cm,snow_depth',
      'forecast_days': 7,
      'timezone': 'auto',
    }).timeout(const Duration(seconds: 10));
    final m = (data as Map).cast<String, dynamic>();
    final cur = (m['current'] as Map?) ?? const {};
    final daily = (m['daily'] as Map?) ?? const {};
    List<double?> col(String k) =>
        [for (final v in (daily[k] as List?) ?? const []) _num(v)];
    final time = [for (final t in (daily['time'] as List?) ?? const []) '$t'];
    final rain = col('precipitation_sum');
    final prob = col('precipitation_probability_max');
    final snow = col('snowfall_sum');
    double? sum(List<double?> xs) {
      final v = xs.whereType<double>().toList();
      return v.isEmpty ? null : v.reduce((a, b) => a + b);
    }

    double? maxOf(List<double?> xs) {
      final v = xs.whereType<double>().toList();
      return v.isEmpty ? null : v.reduce((a, b) => a > b ? a : b);
    }

    final drivers = FloodDrivers(
      soilMoisture: _num(cur['soil_moisture_0_to_1cm']),
      soilMoistureMid: _num(cur['soil_moisture_3_to_9cm']),
      snowDepth: _num(cur['snow_depth']),
      rain7: sum(rain),
      rainMaxDay: maxOf(rain),
      rainProbMax: maxOf(prob),
      snowfall7: sum(snow),
      days: [
        for (var i = 0; i < time.length; i++)
          (
            date: DateTime.parse(time[i]),
            mm: i < rain.length ? rain[i] : null,
            prob: i < prob.length ? prob[i] : null,
          ),
      ],
    );
    return drivers.hasSignal ? drivers : null;
  } catch (_) {
    return null;
  }
}
