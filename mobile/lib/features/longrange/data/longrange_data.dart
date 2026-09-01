import 'dart:math' as math;
import '../../../core/network/json_cache.dart';
import '../../../core/network/upstream.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/providers/app_providers.dart';
import '../../weather/presentation/providers/weather_providers.dart';

const skillHorizonDay = 10;

class LrDay {
  final DateTime date;
  final double max, min, mean, precipSum, precipProb, windMax;
  final int weatherCode;
  const LrDay(this.date, this.max, this.min, this.mean, this.precipSum, this.precipProb, this.windMax, this.weatherCode);
}

class LrConePoint {
  final DateTime date;
  final double p10, p50, p90;
  const LrConePoint(this.date, this.p10, this.p50, this.p90);
}

class LongrangeData {
  final List<LrDay> days;
  final List<LrConePoint> cone; // empty when the ensemble is unavailable
  const LongrangeData(this.days, this.cone);

  /// 16-day trend: mean(last 8) − mean(first 8) of daily mean temp.
  double get trend16 {
    if (days.length < 4) return 0;
    final half = days.length ~/ 2;
    double mean(Iterable<double> xs) {
      final l = xs.where((x) => !x.isNaN).toList();
      return l.isEmpty ? 0 : l.reduce((a, b) => a + b) / l.length;
    }
    return mean(days.skip(half).map((d) => d.mean)) - mean(days.take(half).map((d) => d.mean));
  }

  /// Confidence 0..1 from the mean cone spread (12 K reference width).
  double get confidence {
    if (cone.isEmpty) return 0;
    final spreads = cone.map((c) => c.p90 - c.p10).toList();
    final avg = spreads.reduce((a, b) => a + b) / spreads.length;
    return math.max(0, 1 - (avg / 12).clamp(0, 1));
  }

  static double _d(dynamic v) => v == null ? double.nan : (v as num).toDouble();
}

/// A compact rule-based summary of the 16-day outlook (the mobile counterpart of the web
/// Longrange narrative — the AI-refinement step is deliberately left out; this is the
/// deterministic default both platforms fall back to).
class LrNarrative {
  final String trendKey; // 'lr.warming' | 'lr.cooling' | 'lr.steady'
  final int wettestDayIndex; // -1 when no precip signal
  final double wettestProb; // %
  const LrNarrative(this.trendKey, this.wettestDayIndex, this.wettestProb);
}

/// Classify the trend (±1 K threshold, matching the screen bands) and find the wettest day.
LrNarrative longrangeNarrative(LongrangeData d) {
  final t = d.trend16;
  final trendKey = t > 1 ? 'lr.warming' : (t < -1 ? 'lr.cooling' : 'lr.steady');
  var wi = -1;
  var wp = 0.0;
  for (var i = 0; i < d.days.length; i++) {
    final p = d.days[i].precipProb;
    if (!p.isNaN && p > wp) {
      wp = p;
      wi = i;
    }
  }
  // Only surface a "wettest day" when it's actually meaningful.
  if (wp < 30) return LrNarrative(trendKey, -1, wp);
  return LrNarrative(trendKey, wi, wp);
}

double _quantile(List<double> sorted, double q) {
  if (sorted.isEmpty) return 0;
  final pos = (sorted.length - 1) * q.clamp(0, 1);
  final lo = pos.floor(), hi = pos.ceil();
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/// Screen tag under which the long-range view reports staleness.
const longrangeTag = 'longrange';

final longrangeProvider = FutureProvider<LongrangeData>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final client = ref.read(dioClientProvider);
  final scope = ref.read(jsonCacheProvider).scope();

  // Deterministic 16-day spine (required).
  final data = await scope.get(JsonCache.placeKey('longrange.days', lat, lon), () =>
      client.getJson(Upstream.forecast, query: {
    'latitude': lat,
    'longitude': lon,
    'daily': 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,'
        'precipitation_probability_max,weather_code,wind_speed_10m_max',
    'timezone': 'auto',
    'forecast_days': 16,
  }));
  final dy = (((data as Map)['daily']) as Map?)?.cast<String, dynamic>() ?? {};
  final times = ((dy['time'] as List?) ?? []).cast<String>();
  List col(String k) => (dy[k] as List?) ?? const [];
  double at(List l, int i) => i < l.length ? LongrangeData._d(l[i]) : double.nan;
  final mx = col('temperature_2m_max'), mn = col('temperature_2m_min'), mean = col('temperature_2m_mean'),
      ps = col('precipitation_sum'), pp = col('precipitation_probability_max'), wc = col('weather_code'),
      wm = col('wind_speed_10m_max');
  final days = <LrDay>[];
  for (var i = 0; i < times.length; i++) {
    days.add(LrDay(
      DateTime.parse(times[i]),
      at(mx, i), at(mn, i), at(mean, i),
      at(ps, i).isNaN ? 0 : at(ps, i),
      at(pp, i).isNaN ? 0 : at(pp, i),
      at(wm, i).isNaN ? 0 : at(wm, i),
      i < wc.length && wc[i] != null ? (wc[i] as num).toInt() : 0,
    ));
  }

  // Ensemble confidence cone (best-effort; hidden on any failure).
  final cone = <LrConePoint>[];
  try {
    final ed = await scope.get(JsonCache.placeKey('longrange.cone', lat, lon), () =>
        client.getJson(Upstream.ensemble, query: {
      'latitude': lat,
      'longitude': lon,
      'daily': 'temperature_2m_max',
      'models': 'gfs025',
      'timezone': 'auto',
      'forecast_days': 35,
    }));
    final ey = (((ed as Map)['daily']) as Map?)?.cast<String, dynamic>() ?? {};
    final etimes = ((ey['time'] as List?) ?? []).cast<String>();
    final memberCols = ey.keys.where((k) => k.startsWith('temperature_2m_max')).map((k) => (ey[k] as List?) ?? const []).toList();
    for (var i = 0; i < etimes.length; i++) {
      final vals = <double>[];
      for (final c in memberCols) {
        if (i < c.length && c[i] != null) vals.add((c[i] as num).toDouble());
      }
      if (vals.length < 3) continue;
      vals.sort();
      cone.add(LrConePoint(DateTime.parse(etimes[i]), _quantile(vals, 0.1), _quantile(vals, 0.5), _quantile(vals, 0.9)));
    }
  } catch (_) {}

  ref.read(offlineStatusProvider.notifier).report(longrangeTag, scope.oldest);
  return LongrangeData(days, cone);
});
