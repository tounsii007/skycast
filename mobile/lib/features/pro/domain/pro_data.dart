import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/json_cache.dart';
import '../../../core/utils/json.dart';
import '../../../core/network/upstream.dart';
import '../../../core/providers/app_providers.dart';
import '../../weather/presentation/providers/weather_providers.dart';

/// One hour of pro-grade fields (mirrors the web `/api/pro` hourly slice).
class ProHour {
  final DateTime time;
  final double shortwave; // W/m²
  final double wind120; // km/h hub-height
  final double windDir; // deg
  final double visibility; // m
  final double precip; // mm
  final double temp; // °C
  final double rh; // %
  final double dew; // °C
  final double vpd; // kPa
  final double uv;
  final double cape; // J/kg
  final int precipProb; // %
  final double gust; // km/h
  final bool isDay;
  const ProHour({
    required this.time,
    required this.shortwave,
    required this.wind120,
    required this.windDir,
    required this.visibility,
    required this.precip,
    required this.temp,
    required this.rh,
    required this.dew,
    required this.vpd,
    required this.uv,
    required this.cape,
    required this.precipProb,
    required this.gust,
    required this.isDay,
  });
}

class ProData {
  final List<ProHour> hourly;
  final double shortwaveSum; // MJ/m² today
  final double et0; // mm
  final double tMin;
  final double tMax;
  final double precipSum;
  final double uvMax;
  // current
  final double tempNow;
  final double windNow;
  final double windDirNow;
  final double gustNow;
  final int cloudNow;
  final int cloudLowNow;
  // marine (coastal; null inland or when the marine API has no data)
  final double? waveHeight; // m
  final double? wavePeriod; // s
  final double? waveDirection; // deg

  const ProData({
    required this.hourly,
    required this.shortwaveSum,
    required this.et0,
    required this.tMin,
    required this.tMax,
    required this.precipSum,
    required this.uvMax,
    required this.tempNow,
    required this.windNow,
    required this.windDirNow,
    required this.gustNow,
    required this.cloudNow,
    required this.cloudLowNow,
    this.waveHeight,
    this.wavePeriod,
    this.waveDirection,
  });

  static double _d(dynamic v) => jnum(v);
  static int _i(dynamic v) => v == null ? 0 : (v is num ? v.toInt() : int.tryParse('$v') ?? 0);

  factory ProData.parse(Map<String, dynamic> data,
      {double? waveHeight, double? wavePeriod, double? waveDirection}) {
    final c = jmap(data['current']);
    final h = jmap(data['hourly']);
    final dy = jmap(data['daily']);
    final times = jstrs(h['time']);
    List col(String k) => jlist(h[k]);
    final sw = col('shortwave_radiation');
    final w120 = col('wind_speed_120m');
    final wd = col('wind_direction_10m');
    final vis = col('visibility');
    final pr = col('precipitation');
    final tp = col('temperature_2m');
    final rh = col('relative_humidity_2m');
    final dew = col('dew_point_2m');
    final vpd = col('vapour_pressure_deficit');
    final uv = col('uv_index');
    final cape = col('cape');
    final pp = col('precipitation_probability');
    final gu = col('wind_gusts_10m');
    final isday = col('is_day');

    final hours = <ProHour>[];
    for (var i = 0; i < times.length; i++) {
      final when = jdate(times[i]);
      if (when == null) continue;
      double at(List l) => i < l.length ? _d(l[i]) : 0;
      hours.add(ProHour(
        time: when,
        shortwave: at(sw),
        wind120: at(w120),
        windDir: at(wd),
        visibility: at(vis),
        precip: at(pr),
        temp: at(tp),
        rh: at(rh),
        dew: at(dew),
        vpd: at(vpd),
        uv: at(uv),
        cape: at(cape),
        precipProb: i < pp.length ? _i(pp[i]) : 0,
        gust: at(gu),
        isDay: i < isday.length && _i(isday[i]) == 1,
      ));
    }

    double daily0(String k) {
      final l = dy[k] as List?;
      return (l != null && l.isNotEmpty) ? _d(l[0]) : 0;
    }

    return ProData(
      hourly: hours,
      shortwaveSum: daily0('shortwave_radiation_sum'),
      et0: daily0('et0_fao_evapotranspiration'),
      tMin: daily0('temperature_2m_min'),
      tMax: daily0('temperature_2m_max'),
      precipSum: daily0('precipitation_sum'),
      uvMax: daily0('uv_index_max'),
      tempNow: _d(c['temperature_2m']),
      windNow: _d(c['wind_speed_10m']),
      windDirNow: _d(c['wind_direction_10m']),
      gustNow: _d(c['wind_gusts_10m']),
      cloudNow: _i(c['cloud_cover']),
      cloudLowNow: _i(c['cloud_cover_low']),
      waveHeight: waveHeight,
      wavePeriod: wavePeriod,
      waveDirection: waveDirection,
    );
  }
}

/// Pro forecast for the selected place. Requests the extra Open-Meteo fields the
/// standard forecast omits (radiation, 120 m wind, CAPE, VPD, dew point, …).
/// Screen tag under which the pro board reports staleness.
const proTag = 'pro';

final proDataProvider = FutureProvider<ProData>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);
  final scope = ref.read(jsonCacheProvider).scope();
  final data = await scope.get(JsonCache.placeKey('pro', lat, lon), () => client.getJson(
    Upstream.forecast,
    query: {
      'latitude': lat,
      'longitude': lon,
      'current': 'temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,cloud_cover_low',
      'hourly': 'shortwave_radiation,wind_speed_120m,wind_direction_10m,visibility,precipitation,'
          'temperature_2m,relative_humidity_2m,dew_point_2m,vapour_pressure_deficit,uv_index,cape,'
          'precipitation_probability,wind_gusts_10m,is_day',
      'daily': 'shortwave_radiation_sum,et0_fao_evapotranspiration,temperature_2m_min,temperature_2m_max,precipitation_sum,uv_index_max',
      'timezone': 'auto',
      'forecast_days': 2,
    },
  ));
  // Best-effort marine fetch (separate Open-Meteo host; null inland or on error).
  double? wh, wp, wdir;
  try {
    final md = await scope.get(JsonCache.placeKey('pro.marine', lat, lon), () =>
        client.getJson(Upstream.marine, query: {
      'latitude': lat,
      'longitude': lon,
      'current': 'wave_height,wave_period,wave_direction',
      'timezone': 'auto',
    }));
    final mc = jmap(jmap(md)['current']);
    // Null, not zero: inland there is no swell to report, and the board would draw a
    // 0 m wave as a reading rather than as an absence.
    double? wave(String k) {
      final v = jnum(mc[k], or: double.nan);
      return v.isNaN ? null : v;
    }

    wh = wave('wave_height');
    wp = wave('wave_period');
    wdir = wave('wave_direction');
  } catch (_) {}

  ref.read(offlineStatusProvider.notifier).report(proTag, scope.oldest);
  return ProData.parse((data as Map).cast<String, dynamic>(),
      waveHeight: wh, wavePeriod: wp, waveDirection: wdir);
});
