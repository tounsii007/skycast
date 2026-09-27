import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/section_heading.dart';
import '../../severe/presentation/severe_screen.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/flood_data.dart';
import '../domain/flood_analysis.dart';

/// River & flood — the mobile counterpart of the web's /flood-risk and /river-weather
/// views, reading the same GloFAS discharge through the backend passthrough.
///
/// The framing matters as much as the numbers: this is a hydrological MODEL, and the screen
/// must never read as a warning. The disclaimer sits directly under the risk band (not at
/// the bottom where it can be scrolled past) and links straight to the official warnings.
class FloodScreen extends ConsumerWidget {
  const FloodScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(floodProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('common.floodRisk')),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('flood', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(floodProvider));
          },
          data: (bundle) {
            final d = bundle.data;
            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(floodProvider);
                await ref.read(floodProvider.future);
              },
              child: d == null
                  ? _noRiver(context, l)
                  : ListView(
                      padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
                      children: [
                        _RiskCard(data: d),
                        const SizedBox(height: 12),
                        _Disclaimer(),
                        const SizedBox(height: 12),
                        _CurrentCard(data: d),
                        const SizedBox(height: 12),
                        _TrendCard(data: d),
                        const SizedBox(height: 12),
                        _OutlookCard(data: d),
                        const SizedBox(height: 12),
                        _SeasonCard(data: d),
                        const SizedBox(height: 12),
                        _ReturnCard(data: d),
                        if (bundle.drivers != null) ...[
                          const SizedBox(height: 12),
                          _DriversCard(drivers: bundle.drivers!),
                        ],
                        const SizedBox(height: 14),
                        Text(
                          l.t('hydro.source'),
                          style: TextStyle(fontSize: 11, height: 1.45, color: AppColors.inkDim),
                        ),
                      ]
                          .animate(interval: 50.ms)
                          .fadeIn(duration: 260.ms)
                          .slideY(begin: 0.05, curve: Curves.easeOutCubic),
                    ),
            );
          },
        ),
      ),
    );
  }

  /// A place away from any modelled channel is a legitimate answer, not an error — say so
  /// rather than showing a retry the user can never satisfy.
  Widget _noRiver(BuildContext context, AppLocalizations l) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 24, 16, 120),
        children: [
          GlassCard(
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Icon(Icons.water_drop_outlined, size: 20, color: AppColors.inkDim),
              const SizedBox(width: 10),
              Expanded(
                child: Text(l.t('hydro.noRiver'),
                    style: TextStyle(fontSize: 13.5, height: 1.45, color: AppColors.inkSoft)),
              ),
            ]),
          ),
        ],
      );
}

/// Risk band colours, matching the web's good → moderate → warn → bad ramp.
Color _riskColor(FloodRiskLevel risk) => switch (risk) {
      0 => AppColors.success,
      1 => AppColors.warning,
      2 => AppColors.hot,
      _ => AppColors.danger,
    };

/// Discharge reads across many orders of magnitude (a brook at 0.4 m³/s, the Rhine at
/// 2,000), so the precision follows the value the way the web's `dnum` does.
String _flow(double? v) {
  if (v == null || !v.isFinite) return '—';
  if (v >= 100) return NumberFormat.decimalPattern().format(v.round());
  if (v >= 10) return NumberFormat('#,##0.0').format(v);
  return NumberFormat('#,##0.00').format(v);
}

String _signedPct(double? v) {
  if (v == null || !v.isFinite) return '—';
  final r = v.round();
  return '${r > 0 ? '+' : ''}$r%';
}

class _RiskCard extends StatelessWidget {
  final FloodData data;
  const _RiskCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final color = _riskColor(data.risk);
    return GlassCard(
      strong: true,
      borderColor: color.withValues(alpha: 0.45),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Container(
            width: 46,
            height: 46,
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(15),
            ),
            child: Icon(Icons.water_rounded, color: color, size: 24),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(l.t('common.floodRisk'),
                  style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
              const SizedBox(height: 2),
              Text(l.t('hydro.risk.${data.risk}'),
                  style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800, color: color)),
            ]),
          ),
        ]),
        const SizedBox(height: 10),
        Text(l.t('hydro.riskLead.${data.risk}'),
            style: TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft)),
        const SizedBox(height: 10),
        Text(
          data.snapDistanceKm > 0.5
              ? l.t('hydro.snapNote').replaceAll('{km}', data.snapDistanceKm.toStringAsFixed(1))
              : l.t('hydro.snapOnSite'),
          style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim),
        ),
      ]),
    );
  }
}

/// Deliberately directly under the risk band, not at the foot of the screen: a model number
/// that looks like a warning is the one real hazard this feature can create.
class _Disclaimer extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return GlassCard(
      borderColor: AppColors.accent.withValues(alpha: 0.35),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Icon(Icons.info_outline_rounded, size: 18, color: AppColors.accent),
          const SizedBox(width: 10),
          Expanded(
            child: Text(l.t('hydro.disclaimerTitle'),
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
          ),
        ]),
        const SizedBox(height: 8),
        Text(l.t('hydro.disclaimer'),
            style: TextStyle(fontSize: 12, height: 1.45, color: AppColors.inkSoft)),
        const SizedBox(height: 6),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: TextButton.icon(
            onPressed: () => Navigator.of(context)
                .push(MaterialPageRoute(builder: (_) => const SevereScreen())),
            icon: const Icon(Icons.warning_amber_rounded, size: 18),
            label: Text(l.t('hydro.officialCta')),
          ),
        ),
      ]),
    );
  }
}

class _CurrentCard extends StatelessWidget {
  final FloodData data;
  const _CurrentCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final standing = standingOf(data.deviationPct);
    final deviationText = switch (standing) {
      FlowStanding.above => l
          .t('hydro.aboveNormal')
          .replaceAll('{pct}', '${data.deviationPct!.abs().round()}'),
      FlowStanding.below => l
          .t('hydro.belowNormal')
          .replaceAll('{pct}', '${data.deviationPct!.abs().round()}'),
      FlowStanding.near => l.t('hydro.nearNormal'),
    };
    final standingColor = switch (standing) {
      FlowStanding.above => AppColors.warning,
      FlowStanding.below => AppColors.cold,
      FlowStanding.near => AppColors.success,
    };
    final reference = l
        .t('hydro.reference')
        .replaceAll('{start}', '${data.climoStartYear}')
        .replaceAll('{end}', '${data.climoEndYear}');

    return _Card(
      l.t('hydro.currentSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Text(_flow(data.current),
              style: TextStyle(fontSize: 34, fontWeight: FontWeight.w800, color: AppColors.ink)),
          const SizedBox(width: 6),
          Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Text(data.units, style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
          ),
        ]),
        const SizedBox(height: 2),
        Text(deviationText,
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: standingColor)),
        const SizedBox(height: 14),
        _StatRow(label: l.t('hydro.seasonalNormal'), value: '${_flow(data.seasonalNormal)} ${data.units}'),
        _StatRow(
          label: l.t('hydro.percentile'),
          value: data.percentile == null ? '—' : '${data.percentile!.round()}%',
        ),
        _StatRow(
          label: l.t('hydro.range'),
          value: '${_flow(data.histMin)} – ${_flow(data.histMax)} ${data.units}',
        ),
        const SizedBox(height: 6),
        if (data.percentile != null) ...[
          _PercentileScale(percentile: data.percentile!),
          const SizedBox(height: 8),
          Text(
            l
                .t('hydro.percentileNote')
                .replaceAll('{start}', '${data.climoStartYear}')
                .replaceAll('{end}', '${data.climoEndYear}'),
            style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim),
          ),
        ],
        const SizedBox(height: 4),
        Text(reference, style: TextStyle(fontSize: 10.5, color: AppColors.inkDim)),
      ]),
    );
  }
}

/// Where today's flow sits in the historical distribution, on a 0–100 track.
class _PercentileScale extends StatelessWidget {
  final double percentile;
  const _PercentileScale({required this.percentile});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      final x = (percentile.clamp(0, 100) / 100) * c.maxWidth;
      return SizedBox(
        height: 22,
        child: Stack(children: [
          Positioned(
            top: 8,
            left: 0,
            right: 0,
            child: Container(
              height: 6,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(3),
                gradient: LinearGradient(colors: [
                  AppColors.cold.withValues(alpha: 0.65),
                  AppColors.success.withValues(alpha: 0.65),
                  AppColors.warning.withValues(alpha: 0.8),
                  AppColors.danger,
                ]),
              ),
            ),
          ),
          PositionedDirectional(
            start: (x - 6).clamp(0.0, c.maxWidth - 12),
            top: 2,
            child: Container(
              width: 12,
              height: 18,
              decoration: BoxDecoration(
                color: AppColors.ink,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: AppColors.background, width: 2),
              ),
            ),
          ),
        ]),
      );
    });
  }
}

class _TrendCard extends StatelessWidget {
  final FloodData data;
  const _TrendCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final dir = trendOf(data.trend30);
    final (dirText, dirColor, dirIcon) = switch (dir) {
      TrendDirection.rising => (l.t('hydro.trendRising'), AppColors.warning, Icons.trending_up_rounded),
      TrendDirection.falling => (l.t('hydro.trendFalling'), AppColors.cold, Icons.trending_down_rounded),
      TrendDirection.steady => (l.t('hydro.trendSteady'), AppColors.inkSoft, Icons.trending_flat_rounded),
    };
    final series = [for (final p in data.past) if (p.discharge != null) p.discharge!];

    return _Card(
      l.t('hydro.trendSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Icon(dirIcon, size: 18, color: dirColor),
          const SizedBox(width: 8),
          Text(dirText,
              style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: dirColor)),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: _Delta(label: l.t('hydro.trend7'), pct: data.trend7)),
          Expanded(child: _Delta(label: l.t('hydro.trend30'), pct: data.trend30)),
          Expanded(child: _Delta(label: l.t('hydro.trend90'), pct: data.trend90)),
        ]),
        if (series.length > 2) ...[
          const SizedBox(height: 14),
          Text(l.t('hydro.past90'), style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
          const SizedBox(height: 6),
          RepaintBoundary(
            child: Sparkline(
              values: series,
              color: AppColors.primary,
              height: 64,
              interactive: true,
              formatValue: (v) => '${_flow(v)} ${data.units}',
            ),
          ),
        ],
      ]),
    );
  }
}

class _Delta extends StatelessWidget {
  final String label;
  final double? pct;
  const _Delta({required this.label, required this.pct});

  @override
  Widget build(BuildContext context) {
    final color = pct == null
        ? AppColors.inkDim
        : pct! > 5
            ? AppColors.warning
            : pct! < -5
                ? AppColors.cold
                : AppColors.inkSoft;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
      const SizedBox(height: 2),
      Text(_signedPct(pct),
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color)),
    ]);
  }
}

class _OutlookCard extends StatelessWidget {
  final FloodData data;
  const _OutlookCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    // The chart shows the horizon the risk band is judged on, not the full 120 days — a
    // band that keeps widening for four months tells the reader nothing actionable.
    final window = data.forecast.take(riskHorizonDays + 1).toList();
    return _Card(
      l.t('hydro.ensembleSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (data.forecastPeak != null)
          _StatRow(
            label: l.t('hydro.forecastPeak'),
            value: '${_flow(data.forecastPeak)} ${data.units}',
            valueColor: _riskColor(data.risk),
          ),
        if (window.length > 2) ...[
          const SizedBox(height: 10),
          SizedBox(
            height: 140,
            child: RepaintBoundary(
              child: CustomPaint(size: Size.infinite, painter: _SpreadPainter(window)),
            ),
          ),
          const SizedBox(height: 6),
          Row(children: [
            Text(DateFormat.MMMd().format(window.first.date),
                style: TextStyle(fontSize: 10.5, color: AppColors.inkDim)),
            const Spacer(),
            Text(DateFormat.MMMd().format(window.last.date),
                style: TextStyle(fontSize: 10.5, color: AppColors.inkDim)),
          ]),
        ],
        const SizedBox(height: 8),
        Text(l.t('hydro.ensembleNote'),
            style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim)),
      ]),
    );
  }
}

/// Ensemble spread: the min–max envelope, the 25th–75th band inside it, and the median line.
class _SpreadPainter extends CustomPainter {
  final List<FloodForecastDay> days;
  _SpreadPainter(this.days);

  @override
  void paint(Canvas canvas, Size size) {
    if (days.length < 2) return;
    var lo = double.infinity;
    var hi = double.negativeInfinity;
    for (final d in days) {
      for (final v in [d.min, d.max, d.median, d.discharge]) {
        if (v == null || !v.isFinite) continue;
        lo = v < lo ? v : lo;
        hi = v > hi ? v : hi;
      }
    }
    if (!lo.isFinite || !hi.isFinite) return;
    if (hi - lo < 1e-9) {
      hi += 1;
      lo -= 1;
    }
    final pad = (hi - lo) * 0.08;
    lo -= pad;
    hi += pad;

    double x(int i) => size.width * (i / (days.length - 1));
    double y(double v) => size.height * (1 - (v - lo) / (hi - lo));

    void band(double? Function(FloodForecastDay) low, double? Function(FloodForecastDay) high,
        double alpha) {
      final top = <Offset>[];
      final bottom = <Offset>[];
      for (var i = 0; i < days.length; i++) {
        final a = low(days[i]);
        final b = high(days[i]);
        if (a == null || b == null || !a.isFinite || !b.isFinite) continue;
        top.add(Offset(x(i), y(b)));
        bottom.add(Offset(x(i), y(a)));
      }
      if (top.length < 2) return;
      final path = Path()..moveTo(top.first.dx, top.first.dy);
      for (final p in top.skip(1)) {
        path.lineTo(p.dx, p.dy);
      }
      for (final p in bottom.reversed) {
        path.lineTo(p.dx, p.dy);
      }
      path.close();
      canvas.drawPath(path, Paint()..color = AppColors.primary.withValues(alpha: alpha));
    }

    band((d) => d.min, (d) => d.max, 0.16);
    band((d) => d.p25, (d) => d.p75, 0.28);

    final line = Path();
    var started = false;
    for (var i = 0; i < days.length; i++) {
      final v = days[i].median ?? days[i].discharge;
      if (v == null || !v.isFinite) continue;
      final p = Offset(x(i), y(v));
      if (started) {
        line.lineTo(p.dx, p.dy);
      } else {
        line.moveTo(p.dx, p.dy);
        started = true;
      }
    }
    canvas.drawPath(
      line,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round
        ..color = AppColors.primary,
    );
  }

  @override
  bool shouldRepaint(_SpreadPainter old) => old.days != days;
}

class _SeasonCard extends StatelessWidget {
  final FloodData data;
  const _SeasonCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final months = DateFormat().dateSymbols.STANDALONENARROWMONTHS;
    final normals = [for (final v in data.monthlyNormal) v ?? 0.0];
    final highs = [for (final v in data.monthlyHigh) v ?? 0.0];
    if (normals.every((v) => v == 0)) return const SizedBox.shrink();
    final peak = highs.reduce((a, b) => a > b ? a : b);

    return _Card(
      l.t('hydro.seasonSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _Legend(color: AppColors.primary.withValues(alpha: 0.35), label: l.t('hydro.monthlyHigh')),
        const SizedBox(height: 4),
        _Legend(color: AppColors.primary, label: l.t('hydro.monthlyMean')),
        const SizedBox(height: 10),
        SizedBox(
          height: 110,
          child: RepaintBoundary(
            child: CustomPaint(
              size: Size.infinite,
              painter: _MonthlyPainter(normals: normals, highs: highs, max: peak),
            ),
          ),
        ),
        const SizedBox(height: 4),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            for (var i = 0; i < 12; i++)
              Expanded(
                child: Text(
                  i < months.length ? months[i] : '',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 9.5, color: AppColors.inkDim),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        Text(
          l
              .t('hydro.seasonNote')
              .replaceAll('{start}', '${data.climoStartYear}')
              .replaceAll('{end}', '${data.climoEndYear}'),
          style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim),
        ),
      ]),
    );
  }
}

class _MonthlyPainter extends CustomPainter {
  final List<double> normals;
  final List<double> highs;
  final double max;
  _MonthlyPainter({required this.normals, required this.highs, required this.max});

  @override
  void paint(Canvas canvas, Size size) {
    if (max <= 0) return;
    final slot = size.width / 12;
    final w = slot * 0.62;
    for (var i = 0; i < 12; i++) {
      final cx = slot * i + slot / 2;
      for (final (value, alpha) in [(highs[i], 0.35), (normals[i], 1.0)]) {
        if (value <= 0) continue;
        final h = size.height * (value / max);
        final barW = alpha == 1.0 ? w * 0.55 : w;
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromLTWH(cx - barW / 2, size.height - h, barW, h),
            const Radius.circular(3),
          ),
          Paint()..color = AppColors.primary.withValues(alpha: alpha),
        );
      }
    }
  }

  @override
  bool shouldRepaint(_MonthlyPainter old) =>
      old.normals != normals || old.highs != highs || old.max != max;
}

class _ReturnCard extends StatelessWidget {
  final FloodData data;
  const _ReturnCard({required this.data});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    if (data.return2 == null) return const SizedBox.shrink();
    return _Card(
      l.t('hydro.returnSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _StatRow(label: l.t('hydro.return2'), value: '${_flow(data.return2)} ${data.units}'),
        _StatRow(label: l.t('hydro.return5'), value: '${_flow(data.return5)} ${data.units}'),
        _StatRow(label: l.t('hydro.return20'), value: '${_flow(data.return20)} ${data.units}'),
        const SizedBox(height: 8),
        Text(
          l
              .t('hydro.returnNote')
              .replaceAll('{start}', '${data.climoStartYear}')
              .replaceAll('{end}', '${data.climoEndYear}'),
          style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim),
        ),
      ]),
    );
  }
}

class _DriversCard extends StatelessWidget {
  final FloodDrivers drivers;
  const _DriversCard({required this.drivers});

  /// Same bands as the web: ≥0.35 saturated, ≥0.2 moist, below that dry.
  static String? _soilKey(double? m) => m == null
      ? null
      : m >= 0.35
          ? 'soilSaturated'
          : m >= 0.2
              ? 'soilMoist'
              : 'soilDry';

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final soil = _soilKey(drivers.soilMoisture);
    final lead = <String>[
      if (drivers.rain7 != null)
        l.t('hydro.driverRainLead').replaceAll('{rain}', drivers.rain7!.round().toString()),
      if (soil != null) l.t('hydro.soilLead${soil.substring(4)}'),
      if (drivers.snowDepth != null && drivers.snowDepth! > 0.02)
        l
            .t('hydro.driverSnowLead')
            .replaceAll('{depth}', '${(drivers.snowDepth! * 100).round()} cm'),
    ].join(' ');

    return _Card(
      l.t('hydro.driverSection'),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(
            child: _Metric(
              label: l.t('hydro.driverRain'),
              value: drivers.rain7 == null ? '—' : '${drivers.rain7!.round()} mm',
            ),
          ),
          Expanded(
            child: _Metric(
              label: l.t('hydro.driverRainProb'),
              value: drivers.rainProbMax == null ? '—' : '${drivers.rainProbMax!.round()}%',
            ),
          ),
        ]),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(
            child: _Metric(
              label: l.t('hydro.driverSoil'),
              value: drivers.soilMoisture == null
                  ? '—'
                  : '${(drivers.soilMoisture! * 100).round()}%',
              sub: soil == null ? null : l.t('hydro.$soil'),
            ),
          ),
          Expanded(
            child: _Metric(
              label: l.t('hydro.driverSnow'),
              value: drivers.snowDepth == null
                  ? '—'
                  : '${(drivers.snowDepth! * 100).round()} cm',
            ),
          ),
        ]),
        if (drivers.days.length > 1) ...[
          const SizedBox(height: 14),
          RepaintBoundary(
            child: BarSeries(
              values: [for (final d in drivers.days) d.mm ?? 0],
              color: AppColors.primary,
              height: 46,
              formatValue: (v) => '${v.toStringAsFixed(1)} mm',
              times: [for (final d in drivers.days) DateFormat.MMMd().format(d.date)],
            ),
          ),
        ],
        if (lead.isNotEmpty) ...[
          const SizedBox(height: 10),
          Text(lead, style: TextStyle(fontSize: 12, height: 1.45, color: AppColors.inkSoft)),
        ],
        const SizedBox(height: 6),
        Text(l.t('hydro.driverNote'),
            style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim)),
      ]),
    );
  }
}

// ── small shared pieces ──────────────────────────────────────────────────────

class _Card extends StatelessWidget {
  final String title;
  final Widget child;
  const _Card(this.title, this.child);

  @override
  Widget build(BuildContext context) => GlassCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          CardHeading(title),
          const SizedBox(height: 12),
          child,
        ]),
      );
}

class _StatRow extends StatelessWidget {
  final String label;
  final String value;
  final Color? valueColor;
  const _StatRow({required this.label, required this.value, this.valueColor});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(children: [
          Expanded(
            child: Text(label, style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
          ),
          Text(value,
              style: TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w700,
                color: valueColor ?? AppColors.ink,
              )),
        ]),
      );
}

class _Metric extends StatelessWidget {
  final String label;
  final String value;
  final String? sub;
  const _Metric({required this.label, required this.value, this.sub});

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
          const SizedBox(height: 2),
          Text(value,
              style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: AppColors.ink)),
          if (sub != null)
            Text(sub!, style: TextStyle(fontSize: 11, color: AppColors.accent)),
        ],
      );
}

class _Legend extends StatelessWidget {
  final Color color;
  final String label;
  const _Legend({required this.color, required this.label});

  @override
  Widget build(BuildContext context) => Row(children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(3)),
        ),
        const SizedBox(width: 6),
        Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
      ]);
}
