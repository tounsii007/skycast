import 'dart:math' as math;
import '../../../core/utils/json.dart';
import '../../../core/network/json_cache.dart';
import '../../../core/network/upstream.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/app_providers.dart';
import '../../weather/presentation/providers/weather_providers.dart';

class ClimateRecord {
  final DateTime date;
  final double value;
  const ClimateRecord(this.date, this.value);
}

class ClimateTrend {
  final List<({int year, double value})> annual;
  final double slopePerDecade, r2;
  const ClimateTrend(this.annual, this.slopePerDecade, this.r2);
}

class ClimateData {
  final List<double?> monthlyTempNormal; // 12, °C
  final List<double> monthlyPrecipNormal; // 12, mm total
  final double anomaly; // ref-year vs baseline (same period), K
  final double refMean, baselineMean;
  // reference-year degree days + threshold days
  final double hdd, cdd, gdd;
  final int frost, ice, summer, hot, tropical;
  final ClimateRecord? warmest, coldest, wettest, warmestNight, coldestDay, biggestSwing;
  final int baselineStartYear, baselineEndYear;
  final int refYearDays;
  final ClimateTrend? trend;
  const ClimateData({
    required this.monthlyTempNormal,
    required this.monthlyPrecipNormal,
    required this.anomaly,
    required this.refMean,
    required this.baselineMean,
    required this.hdd,
    required this.cdd,
    required this.gdd,
    required this.frost,
    required this.ice,
    required this.summer,
    required this.hot,
    required this.tropical,
    required this.warmest,
    required this.coldest,
    required this.wettest,
    required this.warmestNight,
    required this.coldestDay,
    required this.biggestSwing,
    required this.baselineStartYear,
    required this.baselineEndYear,
    required this.refYearDays,
    required this.trend,
  });
}

class _Archive {
  final List<DateTime> dates;
  final List<double> mean, max, min, precip;
  _Archive(this.dates, this.mean, this.max, this.min, this.precip);

  /// NaN, not zero: a day the archive has no reading for must leave a GAP in the
  /// series. Zero would be read as "it was 0 °C that day" by every mean below.
  static double _d(dynamic v) => jnum(v, or: double.nan);
  factory _Archive.parse(Map<String, dynamic> data) {
    final dy = jmap(data['daily']);
    final times = jstrs(dy['time']);
    List col(String k) => jlist(dy[k]);
    final me = col('temperature_2m_mean'), mx = col('temperature_2m_max'), mn = col('temperature_2m_min'), pr = col('precipitation_sum');
    // Dates and value columns are indexed against each other everywhere below, so a
    // row with an unreadable timestamp is dropped from ALL of them, never just one.
    final keep = <int>[];
    final dates = <DateTime>[];
    for (var i = 0; i < times.length; i++) {
      final d = jdate(times[i]);
      if (d == null) continue;
      keep.add(i);
      dates.add(d);
    }
    double at(List l, int i) => i < l.length ? _d(l[i]) : double.nan;
    return _Archive(
      dates,
      [for (final i in keep) at(me, i)],
      [for (final i in keep) at(mx, i)],
      [for (final i in keep) at(mn, i)],
      [for (var i = 0; i < dates.length; i++) at(pr, i)],
    );
  }
}

List<double?> _monthlyMeans(List<DateTime> d, List<double> v) {
  final sum = List<double>.filled(12, 0), cnt = List<int>.filled(12, 0);
  for (var i = 0; i < d.length; i++) {
    if (v[i].isNaN) continue;
    sum[d[i].month - 1] += v[i];
    cnt[d[i].month - 1]++;
  }
  return [for (var m = 0; m < 12; m++) cnt[m] == 0 ? null : (sum[m] / cnt[m] * 10).round() / 10];
}

List<double> _monthlyPrecipNormal(List<DateTime> d, List<double> p) {
  final sum = List<double>.filled(12, 0);
  final years = <int>{};
  for (var i = 0; i < d.length; i++) {
    if (p[i].isNaN) continue;
    sum[d[i].month - 1] += p[i];
    years.add(d[i].year);
  }
  final n = years.isEmpty ? 1 : years.length;
  return [for (var m = 0; m < 12; m++) (sum[m] / n * 10).round() / 10];
}

double _mean(Iterable<double> xs) {
  final l = xs.where((x) => !x.isNaN).toList();
  return l.isEmpty ? 0 : l.reduce((a, b) => a + b) / l.length;
}

ClimateTrend? _olsTrend(_Archive a) {
  // annual means, years with >=330 valid days
  final sum = <int, double>{}, cnt = <int, int>{};
  for (var i = 0; i < a.dates.length; i++) {
    if (a.mean[i].isNaN) continue;
    final y = a.dates[i].year;
    sum[y] = (sum[y] ?? 0) + a.mean[i];
    cnt[y] = (cnt[y] ?? 0) + 1;
  }
  final annual = <({int year, double value})>[];
  for (final y in sum.keys.toList()..sort()) {
    if (cnt[y]! >= 330) annual.add((year: y, value: sum[y]! / cnt[y]!));
  }
  if (annual.length < 5) return null;
  final n = annual.length;
  final xbar = annual.map((e) => e.year).reduce((x, y) => x + y) / n;
  final ybar = annual.map((e) => e.value).reduce((x, y) => x + y) / n;
  var sxy = 0.0, sxx = 0.0, syy = 0.0;
  for (final e in annual) {
    final dx = e.year - xbar, dy = e.value - ybar;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  if (sxx == 0) return null;
  final b = sxy / sxx;
  final r2 = (sxx == 0 || syy == 0) ? 0.0 : (sxy * sxy) / (sxx * syy);
  return ClimateTrend(annual, b * 10, r2);
}

/// Screen tag under which the climate view reports staleness.
const climateTag = 'climate';

final climateProvider = FutureProvider<ClimateData>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);
  final scope = ref.read(jsonCacheProvider).scope();
  final now = DateTime.now();
  // The cache key deliberately omits the date window. The window moves with the
  // calendar, so keying on it would miss the copy stored yesterday — exactly the day
  // the phone is offline. Normals shift by a day; that is the point of a fallback.
  Future<_Archive> pull(String start, String end, String slot) async {
    final data = await scope.get(JsonCache.placeKey('climate.$slot', lat, lon), () =>
        client.getJson(Upstream.archive, query: {
      'latitude': lat,
      'longitude': lon,
      'start_date': start,
      'end_date': end,
      'daily': 'temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum',
      'timezone': 'auto',
    }));
    return _Archive.parse((data as Map).cast<String, dynamic>());
  }

  // Baseline = the last 10 complete calendar years (web changed from 1991–2020).
  final baseEndYear = now.year - 1;
  final baseStartYear = baseEndYear - 9;
  final baseline = await pull('$baseStartYear-01-01', '$baseEndYear-12-31', 'baseline');
  final refEnd = now.subtract(const Duration(days: 6)); // ERA5 latency
  final refYear = await pull('${now.year}-01-01', '${refEnd.year}-${refEnd.month.toString().padLeft(2, '0')}-${refEnd.day.toString().padLeft(2, '0')}', 'ref');

  // Anomaly: compare ref-year mean to baseline restricted to the same months present.
  final refMonths = refYear.dates.map((d) => d.month).toSet();
  final refMean = _mean(refYear.mean);
  final baseSame = <double>[];
  for (var i = 0; i < baseline.dates.length; i++) {
    if (refMonths.contains(baseline.dates[i].month) && !baseline.mean[i].isNaN) baseSame.add(baseline.mean[i]);
  }
  final baselineMean = _mean(baseSame);

  // Degree days + threshold days over the reference year.
  var hdd = 0.0, cdd = 0.0, gdd = 0.0;
  var frost = 0, ice = 0, summer = 0, hot = 0, tropical = 0;
  for (var i = 0; i < refYear.dates.length; i++) {
    final me = refYear.mean[i], mx = refYear.max[i], mn = refYear.min[i];
    if (!me.isNaN) {
      hdd += math.max(0, 18 - me);
      cdd += math.max(0, me - 18);
    }
    if (!mx.isNaN && !mn.isNaN) gdd += math.max(0, (mx + mn) / 2 - 10);
    if (!mn.isNaN && mn < 0) frost++;
    if (!mx.isNaN && mx < 0) ice++;
    if (!mx.isNaN && mx >= 25) summer++;
    if (!mx.isNaN && mx >= 30) hot++;
    if (!mn.isNaN && mn >= 20) tropical++;
  }

  // Records over the baseline.
  ClimateRecord? warmest, coldest, wettest, warmestNight, coldestDay, biggestSwing;
  for (var i = 0; i < baseline.dates.length; i++) {
    final mx = baseline.max[i], mn = baseline.min[i], pr = baseline.precip[i];
    final date = baseline.dates[i];
    if (!mx.isNaN && (warmest == null || mx > warmest.value)) warmest = ClimateRecord(date, mx);
    if (!mn.isNaN && (coldest == null || mn < coldest.value)) coldest = ClimateRecord(date, mn);
    if (!pr.isNaN && (wettest == null || pr > wettest.value)) wettest = ClimateRecord(date, pr);
    if (!mn.isNaN && (warmestNight == null || mn > warmestNight.value)) warmestNight = ClimateRecord(date, mn);
    if (!mx.isNaN && (coldestDay == null || mx < coldestDay.value)) coldestDay = ClimateRecord(date, mx);
    if (!mx.isNaN && !mn.isNaN && (biggestSwing == null || (mx - mn) > biggestSwing.value)) {
      biggestSwing = ClimateRecord(date, mx - mn);
    }
  }

  // Optional long trend (best-effort).
  ClimateTrend? trend;
  try {
    final t = await pull('1970-01-01', '${now.year - 1}-12-31', 'trend');
    trend = _olsTrend(t);
  } on DioException catch (_) {
  } catch (_) {}

  ref.read(offlineStatusProvider.notifier).report(climateTag, scope.oldest);
  return ClimateData(
    monthlyTempNormal: _monthlyMeans(baseline.dates, baseline.mean),
    monthlyPrecipNormal: _monthlyPrecipNormal(baseline.dates, baseline.precip),
    anomaly: ((refMean - baselineMean) * 10).round() / 10,
    refMean: refMean,
    baselineMean: baselineMean,
    hdd: hdd,
    cdd: cdd,
    gdd: gdd,
    frost: frost,
    ice: ice,
    summer: summer,
    hot: hot,
    tropical: tropical,
    warmest: warmest,
    coldest: coldest,
    wettest: wettest,
    warmestNight: warmestNight,
    coldestDay: coldestDay,
    biggestSwing: biggestSwing,
    baselineStartYear: baseStartYear,
    baselineEndYear: baseEndYear,
    refYearDays: refYear.mean.where((x) => !x.isNaN).length,
    trend: trend,
  );
});
