import 'dart:math' as math;
import '../../../core/network/json_cache.dart';
import '../../../core/network/upstream.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/app_providers.dart';
import '../../weather/presentation/providers/weather_providers.dart';

const aviationLevels = [925, 850, 700, 500, 300];

// --- unit + aviation formulas (port of web flugwetter.ts) ---
double kmhToKt(double kmh) => kmh * 0.539957;
double mToFt(double m) => m * 3.280840;
double mToSm(double m) => m / 1609.344;

double estimateCeilingFt(double t, double dew, double lowCloudPct) {
  if (lowCloudPct < 50) return double.infinity;
  return 410 * math.max(0, t - dew);
}

/// Flight category rank: 0=VFR, 1=MVFR, 2=IFR, 3=LIFR (higher = worse).
int _ceilCat(double ft) => ft < 500 ? 3 : ft < 1000 ? 2 : ft <= 3000 ? 1 : 0;
int _visCat(double sm) => sm < 1 ? 3 : sm < 3 ? 2 : sm <= 5 ? 1 : 0;
int flightCategory(double ceilingFt, double visSm) => math.max(_ceilCat(ceilingFt), _visCat(visSm));
const flightCatNames = ['VFR', 'MVFR', 'IFR', 'LIFR'];

double crosswindKt(double windKt, double windDir, double runway) =>
    (windKt * math.sin((windDir - runway) * math.pi / 180)).abs();
double headwindKt(double windKt, double windDir, double runway) =>
    windKt * math.cos((windDir - runway) * math.pi / 180);

double pressureAltitudeFt(double qnh) => (1013.25 - qnh) * 30;
double _isaTemp(double altFt) => 15 - 1.98 * (altFt / 1000);
double densityAltitudeFt(double qnh, double oat) {
  final pa = pressureAltitudeFt(qnh);
  return pa + 120 * (oat - _isaTemp(pa));
}

/// 0 none, 1 possible, 2 likely.
int icingRisk(double t, double rh) {
  if (rh >= 80 && t >= -15 && t <= 0) return 2;
  if (rh >= 70 && t >= -20 && t <= 2) return 1;
  return 0;
}

String oktaLabel(double coverPct) {
  final ok = (coverPct.clamp(0, 100) / 12.5).round();
  if (ok == 0) return 'SKC';
  if (ok <= 2) return 'FEW';
  if (ok <= 4) return 'SCT';
  if (ok <= 7) return 'BKN';
  return 'OVC';
}

class AviationLevel {
  final int hpa;
  final double speed, dir, temp, rh;
  const AviationLevel(this.hpa, this.speed, this.dir, this.temp, this.rh);
}

class AviationHour {
  final DateTime time;
  final double visibility, ceilingFt;
  final bool isDay;
  const AviationHour(this.time, this.visibility, this.ceilingFt, this.isDay);
}

class AviationData {
  final double temp, dew, qnh, wind, windDir, gust, visibility;
  final double cloudLow, cloudMid, cloudHigh, freezingLevel;
  final List<AviationLevel> aloft;
  final List<AviationHour> hours;
  const AviationData({
    required this.temp,
    required this.dew,
    required this.qnh,
    required this.wind,
    required this.windDir,
    required this.gust,
    required this.visibility,
    required this.cloudLow,
    required this.cloudMid,
    required this.cloudHigh,
    required this.freezingLevel,
    required this.aloft,
    required this.hours,
  });

  double get ceilingFt => estimateCeilingFt(temp, dew, cloudLow);
  int get category => flightCategory(ceilingFt, mToSm(visibility));

  static double _d(dynamic v) => v == null ? 0 : (v as num).toDouble();
}

/// Screen tag under which the aviation view reports staleness.
const aviationTag = 'aviation';

final aviationProvider = FutureProvider<AviationData>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);
  final scope = ref.read(jsonCacheProvider).scope();
  final hourly = <String>[
    'temperature_2m', 'dew_point_2m', 'visibility', 'cloud_cover_low', 'freezing_level_height', 'is_day',
    for (final p in aviationLevels) ...['wind_speed_${p}hPa', 'wind_direction_${p}hPa', 'temperature_${p}hPa'],
    for (final p in [925, 850, 700, 500]) 'relative_humidity_${p}hPa',
  ];
  final data = await scope.get(JsonCache.placeKey('aviation', lat, lon), () =>
      client.getJson(Upstream.forecast, query: {
    'latitude': lat,
    'longitude': lon,
    'current': 'temperature_2m,dew_point_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,'
        'cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility',
    'hourly': hourly.join(','),
    'timezone': 'auto',
    'forecast_days': 2,
  }));
  ref.read(offlineStatusProvider.notifier).report(aviationTag, scope.oldest);
  final m = (data as Map).cast<String, dynamic>();
  final c = (m['current'] as Map<String, dynamic>?) ?? {};
  final h = (m['hourly'] as Map<String, dynamic>?) ?? {};
  final times = ((h['time'] as List?) ?? []).cast<String>();
  List col(String k) => (h[k] as List?) ?? const [];
  double at(List l, int i) => i < l.length ? AviationData._d(l[i]) : 0;

  // Nearest hour index to the current time.
  final nowStr = (c['time'] as String?) ?? (times.isNotEmpty ? times.first : '');
  var idx = times.indexWhere((t) => t.length >= 13 && nowStr.length >= 13 && t.substring(0, 13) == nowStr.substring(0, 13));
  if (idx < 0) idx = 0;

  final aloft = <AviationLevel>[];
  for (final p in aviationLevels) {
    aloft.add(AviationLevel(
      p,
      at(col('wind_speed_${p}hPa'), idx),
      at(col('wind_direction_${p}hPa'), idx),
      at(col('temperature_${p}hPa'), idx),
      at(col('relative_humidity_${p}hPa'), idx),
    ));
  }

  final tp = col('temperature_2m'), dp = col('dew_point_2m'), vis = col('visibility'),
      cl = col('cloud_cover_low'), isd = col('is_day');
  final hours = <AviationHour>[];
  for (var i = idx; i < times.length && hours.length < 24; i++) {
    final ceil = estimateCeilingFt(at(tp, i), at(dp, i), at(cl, i));
    hours.add(AviationHour(DateTime.parse(times[i]), at(vis, i), ceil, at(isd, i) == 1));
  }

  return AviationData(
    temp: AviationData._d(c['temperature_2m']),
    dew: AviationData._d(c['dew_point_2m']),
    qnh: AviationData._d(c['pressure_msl']),
    wind: AviationData._d(c['wind_speed_10m']),
    windDir: AviationData._d(c['wind_direction_10m']),
    gust: AviationData._d(c['wind_gusts_10m']),
    visibility: AviationData._d(c['visibility']),
    cloudLow: AviationData._d(c['cloud_cover_low']),
    cloudMid: AviationData._d(c['cloud_cover_mid']),
    cloudHigh: AviationData._d(c['cloud_cover_high']),
    freezingLevel: at(col('freezing_level_height'), idx),
    aloft: aloft,
    hours: hours,
  );
});
