import 'dart:math' as math;
import '../../../core/utils/json.dart';
import '../../../core/network/json_cache.dart';
import '../../../core/network/upstream.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/widgets/charts.dart' show RoseSector;
import '../../weather/presentation/providers/weather_providers.dart';

class HistoryDay {
  final DateTime date;
  final int weatherCode;
  final double tempMax, tempMin, tempMean;
  final double precipitationSum, rainSum, snowfallSum, precipitationHours;
  final double windMax, windGustMax, windDirection;
  final double sunshineHours;
  const HistoryDay({
    required this.date,
    required this.weatherCode,
    required this.tempMax,
    required this.tempMin,
    required this.tempMean,
    required this.precipitationSum,
    required this.rainSum,
    required this.snowfallSum,
    required this.precipitationHours,
    required this.windMax,
    required this.windGustMax,
    required this.windDirection,
    required this.sunshineHours,
  });
}

class HistoryTrends {
  final int count;
  final double meanTemp, tempChange, windChange, totalPrecip, totalSunshine;
  final HistoryDay? warmest, coldest, wettest, windiest;
  const HistoryTrends({
    required this.count,
    required this.meanTemp,
    required this.tempChange,
    required this.windChange,
    required this.totalPrecip,
    required this.totalSunshine,
    required this.warmest,
    required this.coldest,
    required this.wettest,
    required this.windiest,
  });
}

class History {
  final List<HistoryDay> days;
  final HistoryTrends trends;
  const History(this.days, this.trends);

  List<RoseSector> windRose() {
    final freq = List<double>.filled(16, 0), spd = List<double>.filled(16, 0);
    for (final d in days) {
      if (d.windMax <= 0 || d.windDirection.isNaN) continue;
      final s = ((d.windDirection / 22.5).round()) % 16;
      freq[s] += 1;
      spd[s] += d.windMax;
    }
    return [for (var i = 0; i < 16; i++) RoseSector(freq[i], freq[i] > 0 ? spd[i] / freq[i] : 0)];
  }

  /// NaN, not zero — see the note on the climate archive: a missing observation is a
  /// gap, and a gap drawn as 0 is a lie the wind rose and the totals would repeat.
  static double _d(dynamic v) => jnum(v, or: double.nan);

  factory History.parse(Map<String, dynamic> data, DateTime today) {
    final dy = jmap(data['daily']);
    final times = jstrs(dy['time']);
    List col(String k) => jlist(dy[k]);
    final wc = col('weather_code'), tmax = col('temperature_2m_max'), tmin = col('temperature_2m_min'),
        tmean = col('temperature_2m_mean'), psum = col('precipitation_sum'), rsum = col('rain_sum'),
        ssum = col('snowfall_sum'), phours = col('precipitation_hours'), wmax = col('wind_speed_10m_max'),
        wg = col('wind_gusts_10m_max'), wdir = col('wind_direction_10m_dominant'), sun = col('sunshine_duration');
    final out = <HistoryDay>[];
    for (var i = 0; i < times.length; i++) {
      // A row whose timestamp cannot be read is one row, not the whole table.
      final date = jdate(times[i]);
      if (date == null) continue;
      if (date.isAfter(today)) continue; // drop the trailing forecast day
      final mx = i < tmax.length ? _d(tmax[i]) : double.nan;
      if (mx.isNaN) continue;
      double at(List l) => i < l.length ? _d(l[i]) : double.nan;
      out.add(HistoryDay(
        date: date,
        weatherCode: jint(jat(wc, i)),
        tempMax: mx,
        tempMin: at(tmin),
        tempMean: at(tmean),
        precipitationSum: _safe(at(psum)),
        rainSum: _safe(at(rsum)),
        snowfallSum: _safe(at(ssum)),
        precipitationHours: _safe(at(phours)),
        windMax: _safe(at(wmax)),
        windGustMax: _safe(at(wg)),
        windDirection: at(wdir),
        sunshineHours: _safe(at(sun)) / 3600,
      ));
    }
    return History(out, _trends(out));
  }

  static double _safe(double v) => v.isNaN ? 0 : v;

  static HistoryTrends _trends(List<HistoryDay> d) {
    if (d.isEmpty) {
      return const HistoryTrends(count: 0, meanTemp: 0, tempChange: 0, windChange: 0, totalPrecip: 0, totalSunshine: 0, warmest: null, coldest: null, wettest: null, windiest: null);
    }
    double meanOf(Iterable<double> xs) {
      final l = xs.toList();
      return l.isEmpty ? 0 : l.reduce((a, b) => a + b) / l.length;
    }
    final half = d.length ~/ 2;
    final earlierT = meanOf(d.take(half).map((e) => e.tempMean).where((x) => !x.isNaN));
    final recentT = meanOf(d.skip(half).map((e) => e.tempMean).where((x) => !x.isNaN));
    final earlierW = meanOf(d.take(half).map((e) => e.windMax));
    final recentW = meanOf(d.skip(half).map((e) => e.windMax));
    HistoryDay arg(double Function(HistoryDay) f, bool max) {
      var best = d.first;
      for (final x in d) {
        if (max ? f(x) > f(best) : f(x) < f(best)) best = x;
      }
      return best;
    }
    return HistoryTrends(
      count: d.length,
      meanTemp: meanOf(d.map((e) => e.tempMean).where((x) => !x.isNaN)),
      tempChange: recentT - earlierT,
      windChange: recentW - earlierW,
      totalPrecip: d.fold(0.0, (s, e) => s + e.precipitationSum),
      totalSunshine: d.fold(0.0, (s, e) => s + e.sunshineHours),
      warmest: arg((e) => e.tempMax, true),
      coldest: arg((e) => e.tempMin, false),
      wettest: arg((e) => e.precipitationSum, true),
      windiest: arg((e) => e.windGustMax, true),
    );
  }
}

/// Past-N-days observed weather for the selected place (Open-Meteo `past_days`).
/// Screen tag under which the history view reports staleness.
const historyTag = 'history';

final historyProvider = FutureProvider.family<History, int>((ref, days) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);
  final scope = ref.read(jsonCacheProvider).scope();
  final data = await scope.get(JsonCache.placeKey('history.$days', lat, lon), () =>
      client.getJson(Upstream.forecast, query: {
    'latitude': lat,
    'longitude': lon,
    'daily': 'weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,'
        'precipitation_sum,rain_sum,snowfall_sum,precipitation_hours,'
        'wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,sunshine_duration',
    'timezone': 'auto',
    'past_days': days.clamp(1, 92),
    'forecast_days': 1,
  }));
  ref.read(offlineStatusProvider.notifier).report(historyTag, scope.oldest);
  final now = DateTime.now();
  return History.parse(
      (data as Map).cast<String, dynamic>(), DateTime(now.year, now.month, now.day, 23, 59));
});

double maxOf(Iterable<double> xs) => xs.isEmpty ? 0 : xs.reduce(math.max);
