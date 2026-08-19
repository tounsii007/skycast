/// Hydrological analysis of GloFAS river discharge — the mobile port of the web's
/// `analyseFlood` (web/src/lib/flood-server.ts), kept PURE so the maths is unit-tested
/// without a socket and stays pinned to the web's behaviour.
///
/// GloFAS is a hydrological MODEL: a global 5 km grid carrying a multi-decade reanalysis
/// plus an ensemble forecast. It is simulated guidance, never an official flood warning —
/// the screen says so permanently and keeps official warnings above it.
library;

import 'dart:math' as math;

/// 0 low · 1 elevated · 2 high · 3 very high.
typedef FloodRiskLevel = int;

/// One day of the ensemble forecast (the spread band).
class FloodForecastDay {
  final DateTime date;
  final double? discharge; // deterministic / control member
  final double? mean;
  final double? median;
  final double? min;
  final double? max;
  final double? p25;
  final double? p75;
  const FloodForecastDay({
    required this.date,
    this.discharge,
    this.mean,
    this.median,
    this.min,
    this.max,
    this.p25,
    this.p75,
  });
}

/// One recent observation for the trend sparkline.
class FloodPastDay {
  final DateTime date;
  final double? discharge;
  const FloodPastDay(this.date, this.discharge);
}

/// The analysed picture of one river cell.
class FloodData {
  /// Snapped river-cell coordinate (the GloFAS main-channel cell near the requested place).
  final double lat;
  final double lon;

  /// Distance from the requested place to that cell (km); 0 when it was already on it.
  final double snapDistanceKm;

  final String units; // "m³/s"

  /// Today's value on the seamless past+forecast series.
  final double current;
  final DateTime currentDate;

  /// Percent change over the trailing window ending today (null when the anchor is missing).
  final double? trend7;
  final double? trend30;
  final double? trend90;

  /// Climatology.
  final double? longTermMean;
  final double? seasonalNormal; // mean discharge for the current calendar month
  final double? deviationPct; // (current − seasonalNormal) / seasonalNormal · 100
  final double? percentile; // rank of `current` in the full daily distribution (0–100)
  final double? histMin;
  final double? histMax;
  final double? p10;
  final double? p50;
  final double? p90;
  final int climoStartYear;
  final int climoEndYear;

  /// Per-calendar-month climatological mean + 90th percentile (seasonal high water).
  /// Index 0 = January.
  final List<double?> monthlyNormal;
  final List<double?> monthlyHigh;

  /// Estimated flood return levels (m³/s) from the annual-maxima distribution — the standard
  /// hydrological framing: a "2-year flood" is exceeded on average once every 2 years. With
  /// ~30 annual maxima these are empirical ESTIMATES, never official design values.
  final double? return2;
  final double? return5;
  final double? return20;

  /// Risk band over the near-term horizon, and the ensemble peak driving it.
  final FloodRiskLevel risk;
  final double? forecastPeak;
  final DateTime? forecastPeakDate;
  final double? forecastPeakPercentile;

  final List<FloodForecastDay> forecast;
  final List<FloodPastDay> past;

  const FloodData({
    required this.lat,
    required this.lon,
    required this.snapDistanceKm,
    required this.units,
    required this.current,
    required this.currentDate,
    required this.trend7,
    required this.trend30,
    required this.trend90,
    required this.longTermMean,
    required this.seasonalNormal,
    required this.deviationPct,
    required this.percentile,
    required this.histMin,
    required this.histMax,
    required this.p10,
    required this.p50,
    required this.p90,
    required this.climoStartYear,
    required this.climoEndYear,
    required this.monthlyNormal,
    required this.monthlyHigh,
    required this.return2,
    required this.return5,
    required this.return20,
    required this.risk,
    required this.forecastPeak,
    required this.forecastPeakDate,
    required this.forecastPeakPercentile,
    required this.forecast,
    required this.past,
  });

  /// True when the cell carries enough signal to be worth rendering — mirrors the web's
  /// `hasFloodData` gate, which decides whether a page shows hydrology or a "no major
  /// river here" note.
  bool get hasSignal => current > 0 && (histMax ?? 0) > 0;
}

/// Near-term horizon for the risk assessment (days). Deliberately short: the long ensemble
/// envelope ALWAYS reaches into a high-flow winter tail, so judging "current risk" off the
/// full horizon would flag a summer-low river as extreme. A month is an actionable outlook.
const int riskHorizonDays = 30;

/// How far back the trend sparkline reaches.
const int pastWindowDays = 90;

bool _isNum(double? v) => v != null && v.isFinite;

List<double> _clean(List<double?> xs) =>
    [for (final v in xs) if (_isNum(v)) v!];

/// Quantile of an ASCENDING-sorted list, linearly interpolated. `q` is clamped to [0,1].
double? quantile(List<double> sorted, double q) {
  if (sorted.isEmpty) return null;
  if (sorted.length == 1) return sorted.first;
  final pos = (sorted.length - 1) * q.clamp(0.0, 1.0);
  final lo = pos.floor();
  final hi = pos.ceil();
  if (lo == hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/// Percentile rank (0–100) of [value] within an ascending-sorted distribution, counting
/// strictly-below plus half of the ties — a stable mid-rank.
double? percentileRank(List<double> sorted, double value) {
  if (sorted.isEmpty) return null;
  var below = 0;
  var equal = 0;
  for (final v in sorted) {
    if (v < value) {
      below++;
    } else if (v == value) {
      equal++;
    } else {
      break; // ascending
    }
  }
  return ((below + equal / 2) / sorted.length) * 100;
}

/// Great-circle distance in km.
double haversineKm(double aLat, double aLon, double bLat, double bLon) {
  const r = 6371.0;
  double rad(double d) => d * math.pi / 180;
  final dLat = rad(bLat - aLat);
  final dLon = rad(bLon - aLon);
  final s = math.pow(math.sin(dLat / 2), 2) +
      math.cos(rad(aLat)) * math.cos(rad(bLat)) * math.pow(math.sin(dLon / 2), 2);
  return 2 * r * math.asin(math.min(1, math.sqrt(s)));
}

double? _pctChange(double from, double to) => from == 0 ? null : ((to - from) / from) * 100;

/// A daily GloFAS series keyed by variable — what one coordinate's response carries.
typedef RawFlood = Map<String, dynamic>;

List<String> _times(RawFlood raw) =>
    ((raw['daily'] as Map?)?['time'] as List?)?.map((e) => '$e').toList() ?? const [];

List<double?> _series(RawFlood raw, String key) {
  final list = (raw['daily'] as Map?)?[key] as List?;
  if (list == null) return const [];
  return [for (final v in list) v is num ? v.toDouble() : null];
}

/// Turn the two raw responses (recent+forecast, and the multi-decade climatology) into the
/// analysed [FloodData]. `todayIso` is injected so the "today" anchor is deterministic.
/// Returns null when the cell carries no meaningful river signal.
FloodData? analyseFlood(
  double lat,
  double lon,
  RawFlood recent,
  RawFlood climo,
  String todayIso, {
  double snapDistanceKm = 0,
}) {
  final time = _times(recent);
  final disc = _series(recent, 'river_discharge');
  if (time.isEmpty || disc.isEmpty) return null;

  // Locate "today" on the seamless series; fall back to the last observed value, which
  // also absorbs GloFAS's few-day publication latency.
  var todayIdx = time.indexOf(todayIso);
  if (todayIdx < 0) {
    for (var i = time.length - 1; i >= 0; i--) {
      if (i < disc.length && time[i].compareTo(todayIso) <= 0 && _isNum(disc[i])) {
        todayIdx = i;
        break;
      }
    }
  }
  if (todayIdx < 0) todayIdx = disc.indexWhere(_isNum);
  if (todayIdx < 0) return null;
  final current = todayIdx < disc.length ? disc[todayIdx] : null;
  if (!_isNum(current)) return null;

  double? back(int n) {
    final i = todayIdx - n;
    final v = i >= 0 && i < disc.length ? disc[i] : null;
    return _isNum(v) ? _pctChange(v!, current!) : null;
  }

  final past = <FloodPastDay>[
    for (var i = math.max(0, todayIdx - pastWindowDays); i <= todayIdx && i < time.length; i++)
      FloodPastDay(DateTime.parse(time[i]), i < disc.length && _isNum(disc[i]) ? disc[i] : null),
  ];

  final mean = _series(recent, 'river_discharge_mean');
  final median = _series(recent, 'river_discharge_median');
  final mn = _series(recent, 'river_discharge_min');
  final mx = _series(recent, 'river_discharge_max');
  final p25 = _series(recent, 'river_discharge_p25');
  final p75 = _series(recent, 'river_discharge_p75');
  double? at(List<double?> l, int i) => i < l.length && _isNum(l[i]) ? l[i] : null;

  final forecast = <FloodForecastDay>[
    for (var i = todayIdx; i < time.length; i++)
      FloodForecastDay(
        date: DateTime.parse(time[i]),
        discharge: at(disc, i),
        mean: at(mean, i),
        median: at(median, i),
        min: at(mn, i),
        max: at(mx, i),
        p25: at(p25, i),
        p75: at(p75, i),
      ),
  ];

  // The peak the ensemble UPPER bound reaches over the near-term horizon — the risk driver.
  double? forecastPeak;
  DateTime? forecastPeakDate;
  for (final d in forecast.take(riskHorizonDays + 1)) {
    final hi = d.max ?? d.discharge;
    if (_isNum(hi) && (forecastPeak == null || hi! > forecastPeak)) {
      forecastPeak = hi;
      forecastPeakDate = d.date;
    }
  }

  // ── climatology ────────────────────────────────────────────────────────────
  final cTime = _times(climo);
  final cDisc = _series(climo, 'river_discharge');
  final all = _clean(cDisc);
  final sorted = [...all]..sort();
  final longTermMean = all.isEmpty ? null : all.reduce((a, b) => a + b) / all.length;
  final histMin = sorted.isEmpty ? null : sorted.first;
  final histMax = sorted.isEmpty ? null : sorted.last;

  // No real river at this cell → let the caller show "no major river here" instead of
  // presenting a drainage ditch as a watercourse.
  if (histMax == null || histMax <= 0) return null;

  // Monthly climatology + the ACTUAL populated year range (GloFAS depth varies by cell).
  final monthBuckets = List.generate(12, (_) => <double>[]);
  var firstYear = 0;
  var lastYear = 0;
  for (var i = 0; i < cTime.length && i < cDisc.length; i++) {
    final v = cDisc[i];
    if (!_isNum(v)) continue;
    final y = int.tryParse(cTime[i].substring(0, 4)) ?? 0;
    if (y > 0 && (firstYear == 0 || y < firstYear)) firstYear = y;
    if (y > lastYear) lastYear = y;
    final m = (int.tryParse(cTime[i].substring(5, 7)) ?? 0) - 1;
    if (m >= 0 && m < 12) monthBuckets[m].add(v!);
  }
  final monthlyNormal = [
    for (final b in monthBuckets) b.isEmpty ? null : b.reduce((a, x) => a + x) / b.length,
  ];
  final monthlyHigh = [for (final b in monthBuckets) quantile([...b]..sort(), 0.9)];

  final anchor = todayIdx < time.length ? time[todayIdx] : todayIso;
  final curMonth = (int.tryParse(anchor.substring(5, 7)) ?? 0) - 1;
  final seasonalNormal = curMonth >= 0 && curMonth < 12 ? monthlyNormal[curMonth] : null;
  final deviationPct = seasonalNormal != null && seasonalNormal != 0
      ? ((current! - seasonalNormal) / seasonalNormal) * 100
      : null;
  final percentile = percentileRank(sorted, current!);
  final forecastPeakPercentile =
      forecastPeak == null ? null : percentileRank(sorted, forecastPeak);

  // Return levels from the ANNUAL-MAXIMA distribution: the T-year flood is the (1 − 1/T)
  // quantile of the annual peaks.
  final yearMax = <int, double>{};
  for (var i = 0; i < cTime.length && i < cDisc.length; i++) {
    final v = cDisc[i];
    if (!_isNum(v)) continue;
    final y = int.tryParse(cTime[i].substring(0, 4)) ?? 0;
    yearMax[y] = math.max(yearMax[y] ?? double.negativeInfinity, v!);
  }
  final annualMax = yearMax.values.where((v) => v.isFinite).toList()..sort();
  final return2 = quantile(annualMax, 0.5);
  final return5 = quantile(annualMax, 0.8);
  final return20 = quantile(annualMax, 0.95);

  final risk = math.max(
    _against(forecastPeak, return2, return5, return20),
    _against(current, return2, return5, return20),
  );

  return FloodData(
    lat: lat,
    lon: lon,
    snapDistanceKm: snapDistanceKm,
    units: ((recent['daily_units'] as Map?)?['river_discharge'] as String?) ?? 'm³/s',
    current: current,
    currentDate: DateTime.parse(anchor),
    trend7: back(7),
    trend30: back(30),
    trend90: back(90),
    longTermMean: longTermMean,
    seasonalNormal: seasonalNormal,
    deviationPct: deviationPct,
    percentile: percentile,
    histMin: histMin,
    histMax: histMax,
    p10: quantile(sorted, 0.1),
    p50: quantile(sorted, 0.5),
    p90: quantile(sorted, 0.9),
    climoStartYear: firstYear,
    climoEndYear: lastYear,
    monthlyNormal: monthlyNormal,
    monthlyHigh: monthlyHigh,
    return2: return2,
    return5: return5,
    return20: return20,
    risk: risk,
    forecastPeak: forecastPeak,
    forecastPeakDate: forecastPeakDate,
    forecastPeakPercentile: forecastPeakPercentile,
    forecast: forecast,
    past: past,
  );
}

/// Which flood return level a flow reaches. Model guidance, not a warning.
FloodRiskLevel _against(double? flow, double? return2, double? return5, double? return20) {
  if (flow == null || return2 == null) return 0;
  if (return20 != null && flow >= return20) return 3;
  if (return5 != null && flow >= return5) return 2;
  if (flow >= return2) return 1;
  return 0;
}

/// Where the current flow sits relative to its seasonal normal — the one-word reading the
/// screen shows next to the deviation. Mirrors the web's ±15% bands.
enum FlowStanding { above, near, below }

FlowStanding standingOf(double? deviationPct) {
  if (deviationPct == null) return FlowStanding.near;
  if (deviationPct > 15) return FlowStanding.above;
  if (deviationPct < -15) return FlowStanding.below;
  return FlowStanding.near;
}

/// Direction of the 30-day trend, with a ±5% dead band so noise does not read as movement.
enum TrendDirection { rising, falling, steady }

TrendDirection trendOf(double? pct) {
  if (pct == null) return TrendDirection.steady;
  if (pct > 5) return TrendDirection.rising;
  if (pct < -5) return TrendDirection.falling;
  return TrendDirection.steady;
}
