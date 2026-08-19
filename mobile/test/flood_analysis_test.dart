// Pure hydrological maths for the River & Flood screen — the mobile counterpart of the web's
// flood-server.test.ts, built on the same synthetic GloFAS payloads (a seasonal river with a
// summer freshet plus a multi-year climatology) so both implementations answer to the same
// invariants. `analyseFlood` takes an injected `todayIso`, so "today" is deterministic.

import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/flood/domain/flood_analysis.dart';

String _iso(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

/// Recent+forecast daily payload centred on [today]: [past] runs up to yesterday, [fc] runs
/// tomorrow→forward. The ensemble spread is ±[spread] around each forecast value, and null
/// over the past — exactly as GloFAS returns it.
RawFlood recentPayload({
  required String today,
  required List<double> past,
  required double todayVal,
  required List<double> fc,
  double spread = 0.3,
}) {
  final disc = <double>[...past, todayVal, ...fc];
  final start = DateTime.utc(
    int.parse(today.substring(0, 4)),
    int.parse(today.substring(5, 7)),
    int.parse(today.substring(8, 10)),
  ).subtract(Duration(days: past.length));
  final time = [for (var i = 0; i < disc.length; i++) _iso(start.add(Duration(days: i)))];
  List<double?> fcOf(double Function(double) f) =>
      [...past.map((_) => null), f(todayVal), ...fc.map(f)];
  return {
    'daily_units': {'river_discharge': 'm³/s'},
    'daily': {
      'time': time,
      'river_discharge': disc,
      'river_discharge_mean': disc,
      'river_discharge_median': disc,
      'river_discharge_min': fcOf((v) => v * (1 - spread)),
      'river_discharge_max': fcOf((v) => v * (1 + spread)),
      'river_discharge_p25': fcOf((v) => v * (1 - spread / 2)),
      'river_discharge_p75': fcOf((v) => v * (1 + spread / 2)),
    },
  };
}

/// A sinusoidal seasonal river: mean 100, July high ~170, January low ~30.
RawFlood climoPayload({int years = 3}) {
  final time = <String>[];
  final discharge = <double>[];
  for (var y = 2000; y < 2000 + years; y++) {
    for (var m = 1; m <= 12; m++) {
      for (var d = 1; d <= 28; d++) {
        time.add('$y-${m.toString().padLeft(2, '0')}-${d.toString().padLeft(2, '0')}');
        discharge.add(100 + 70 * math.cos(((m - 7) / 12) * 2 * math.pi));
      }
    }
  }
  return {
    'daily_units': {'river_discharge': 'm³/s'},
    'daily': {'time': time, 'river_discharge': discharge},
  };
}

void main() {
  group('quantile / percentileRank', () {
    final sorted = [for (var i = 0; i <= 10; i++) i.toDouble()];

    test('interpolates quantiles', () {
      expect(quantile(sorted, 0), 0);
      expect(quantile(sorted, 1), 10);
      expect(quantile(sorted, 0.5), 5);
      expect(quantile(sorted, 0.25), closeTo(2.5, 1e-9));
    });

    test('returns null on an empty distribution', () {
      expect(quantile(const [], 0.5), isNull);
      expect(percentileRank(const [], 3), isNull);
    });

    test('ranks a value mid-distribution, and clamps at the ends', () {
      expect(percentileRank(sorted, 5), closeTo((5 + 0.5) / 11 * 100, 1e-9));
      expect(percentileRank(sorted, -1), closeTo(0, 1e-9));
      expect(percentileRank(sorted, 100), closeTo(100, 1e-9));
    });
  });

  group('haversineKm', () {
    test('is ~0 for identical points and positive otherwise', () {
      expect(haversineKm(50, 6, 50, 6), closeTo(0, 1e-6));
      expect(haversineKm(50.9, 6.9, 51.0, 6.9), greaterThan(5));
    });
  });

  group('analyseFlood', () {
    const today = '2001-07-15'; // mid-summer freshet
    final climo = climoPayload();

    test('derives current, trends, percentile, seasonality and a risk band', () {
      final recent = recentPayload(
        today: today,
        past: [for (var i = 0; i < 91; i++) 120 + i * 0.5], // rising toward today
        todayVal: 170,
        fc: [for (var i = 0; i < 60; i++) 170 - i.toDouble()], // receding after today
      );
      final r = analyseFlood(52, 8, recent, climo, today, snapDistanceKm: 3.2)!;

      expect(r.current, 170);
      expect(_iso(r.currentDate), today);
      expect(r.snapDistanceKm, 3.2);
      expect(r.units, 'm³/s');

      // Rose over the past window → positive trends.
      expect(r.trend7, greaterThan(0));
      expect(r.trend90, greaterThan(0));

      // July is the climatological high (~170) and the current flow sits near it.
      expect(r.seasonalNormal, greaterThan(150));
      expect(r.monthlyNormal[6]!, greaterThan(r.monthlyNormal[0]!)); // Jul > Jan
      expect(r.percentile, greaterThan(50));
      expect(r.climoStartYear, 2000);
      expect(r.climoEndYear, 2002);
      expect(r.risk, inInclusiveRange(0, 3));

      // Return levels are monotonic (2-yr ≤ 5-yr ≤ 20-yr).
      expect(r.return2, isNotNull);
      expect(r.return5!, greaterThanOrEqualTo(r.return2!));
      expect(r.return20!, greaterThanOrEqualTo(r.return5!));

      expect(r.forecast.length, greaterThan(30));
      expect(r.past.last.discharge, 170);
      // The sparkline window is bounded, not the whole past series.
      expect(r.past.length, lessThanOrEqualTo(pastWindowDays + 1));
      expect(r.hasSignal, isTrue);
    });

    test('flags the top band when the ensemble peak is an extreme outlier', () {
      final recent = recentPayload(
        today: today,
        past: [for (var i = 0; i < 91; i++) 150.0],
        todayVal: 200,
        fc: [for (var i = 0; i < 30; i++) i == 10 ? 900.0 : 200.0], // a huge forecast spike
        spread: 0.5,
      );
      final r = analyseFlood(52, 8, recent, climo, today)!;
      expect(r.forecastPeak!, greaterThan(500));
      expect(r.forecastPeakPercentile!, greaterThan(99));
      expect(r.risk, 3);
      // fc[0] is tomorrow, so the fc[10] spike lands on today + 11 days.
      expect(_iso(r.forecastPeakDate!), '2001-07-26');
    });

    test('a spike BEYOND the 30-day horizon does not drive the risk band', () {
      // The full ensemble envelope always reaches a winter tail; judging risk off it would
      // flag every summer-low river as extreme, which is exactly what the horizon prevents.
      final recent = recentPayload(
        today: today,
        past: [for (var i = 0; i < 91; i++) 150.0],
        todayVal: 150,
        fc: [for (var i = 0; i < 90; i++) i == 70 ? 900.0 : 150.0],
        spread: 0.1,
      );
      final r = analyseFlood(52, 8, recent, climo, today)!;
      expect(r.forecastPeak!, lessThan(500));
      expect(r.risk, lessThan(3));
    });

    test('returns null when the cell has no river (all-zero climatology)', () {
      final flatTime = ((climo['daily'] as Map)['time'] as List).cast<String>();
      final flat = <String, dynamic>{
        'daily_units': {'river_discharge': 'm³/s'},
        'daily': {'time': flatTime, 'river_discharge': flatTime.map((_) => 0.0).toList()},
      };
      final recent = recentPayload(
        today: today,
        past: List.filled(91, 0),
        todayVal: 0,
        fc: List.filled(30, 0),
      );
      expect(analyseFlood(52, 8, recent, flat, today), isNull);
    });

    test('returns null on an empty recent payload', () {
      final empty = <String, dynamic>{
        'daily': {'time': <String>[], 'river_discharge': <double>[]},
      };
      expect(analyseFlood(52, 8, empty, climo, today), isNull);
    });

    test('anchors on the latest published day when today is not in the series', () {
      // GloFAS publishes with a few days of latency, so the requested "today" is regularly
      // absent; anchoring on the newest value keeps the reading current instead of null.
      final recent = recentPayload(
        today: '2001-07-12',
        past: [for (var i = 0; i < 30; i++) 100.0],
        todayVal: 160,
        fc: const [],
      );
      final r = analyseFlood(52, 8, recent, climo, today)!;
      expect(r.current, 160);
      expect(_iso(r.currentDate), '2001-07-12');
    });
  });

  group('readings', () {
    test('standingOf uses a ±15% dead band around the seasonal normal', () {
      expect(standingOf(40), FlowStanding.above);
      expect(standingOf(16), FlowStanding.above);
      expect(standingOf(10), FlowStanding.near);
      expect(standingOf(-10), FlowStanding.near);
      expect(standingOf(-30), FlowStanding.below);
      expect(standingOf(null), FlowStanding.near);
    });

    test('trendOf uses a ±5% dead band so noise does not read as movement', () {
      expect(trendOf(20), TrendDirection.rising);
      expect(trendOf(3), TrendDirection.steady);
      expect(trendOf(-3), TrendDirection.steady);
      expect(trendOf(-20), TrendDirection.falling);
      expect(trendOf(null), TrendDirection.steady);
    });
  });
}
