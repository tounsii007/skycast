import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/arc_gauge.dart';
import '../../../core/widgets/saved_data_banner.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/section_heading.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/longrange_data.dart';

class LongrangeScreen extends ConsumerWidget {
  const LongrangeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(longrangeProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('page.longrangeTitle')),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('longrange', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(longrangeProvider));
          },
          data: (d) {
            if (d.days.isEmpty) {
              return ErrorRetry(onRetry: () => ref.invalidate(longrangeProvider));
            }
            final tr = d.trend16;
            final trend = tr > 0.5 ? (l.t('lr.warming'), AppColors.hot) : tr < -0.5 ? (l.t('lr.cooling'), AppColors.cold) : (l.t('lr.steady'), AppColors.inkSoft);
            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(longrangeProvider);
                await ref.read(longrangeProvider.future);
              },
              child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
              children: [
                const SavedDataBanner(tag: longrangeTag),
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l.t('page.longrangeDesc'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ),
                _skillCard(l, d, trend),
                const SizedBox(height: 12),
                _narrativeCard(l, d),
                const SizedBox(height: 12),
                _card(l.t('lr.spine'), _Spine(d.days, units)),
                const SizedBox(height: 12),
                if (d.cone.isNotEmpty)
                  _card(l.t('lr.cone'), Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    SizedBox(height: 120, child: RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _ConePainter(d.cone)))),
                    const SizedBox(height: 6),
                    Text(l.t('lr.coneCaption'), style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
                  ]))
                else
                  _card(l.t('lr.cone'), Text(l.t('lr.noCone'), style: TextStyle(fontSize: 12.5, color: AppColors.inkDim))),
                const SizedBox(height: 12),
                _precipCard(l, d),
                const SizedBox(height: 14),
                _disclaimer(l),
              ].animate(interval: 50.ms).fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic),
            ));
          },
        ),
      ),
    );
  }

  Widget _skillCard(AppLocalizations l, LongrangeData d, (String, Color) trend) {
    final conf = (d.confidence * 100).round();
    final band = d.confidence >= 0.66 ? l.t('lr.confHigh') : d.confidence >= 0.4 ? l.t('lr.confMid') : l.t('lr.confLow');
    final bandColor = d.confidence >= 0.66 ? AppColors.success : d.confidence >= 0.4 ? AppColors.warning : AppColors.danger;
    return GlassCard(
      strong: true,
      child: Row(children: [
        if (d.cone.isNotEmpty)
          ArcGauge(value: conf.toDouble(), max: 100, color: bandColor, label: '$conf', sublabel: band, size: 104, thickness: 9)
        else
          const SizedBox(width: 4),
        const SizedBox(width: 16),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(l.t('lr.deterministic'), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(height: 4),
            Row(children: [
              Icon(Icons.trending_up_rounded, size: 16, color: trend.$2),
              const SizedBox(width: 6),
              Text(trend.$1, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: trend.$2)),
            ]),
          ]),
        ),
      ]),
    );
  }

  /// Compact rule-based 16-day narrative: the trend + the wettest day.
  Widget _narrativeCard(AppLocalizations l, LongrangeData d) {
    final n = longrangeNarrative(d);
    final String wet;
    if (n.wettestDayIndex >= 0 && n.wettestDayIndex < d.days.length) {
      final day = DateFormat.MMMEd().format(d.days[n.wettestDayIndex].date);
      wet = '${l.t('lr.wettestAround').replaceAll('{v}', day)} (~${n.wettestProb.round()}%)';
    } else {
      wet = l.t('lr.noWet');
    }
    return _card(
      l.t('lr.outlook'),
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(Icons.auto_graph_rounded, size: 16, color: AppColors.primary),
            const SizedBox(width: 8),
            Text(l.t(n.trendKey),
                style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.ink)),
          ]),
          const SizedBox(height: 6),
          Text(wet, style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
        ],
      ),
    );
  }

  Widget _card(String title, Widget child) {
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CardHeading(title),
        const SizedBox(height: 12),
        child,
      ]),
    );
  }

  // Precip-probability card with a header chip that surfaces the wettest day —
  // the peak probability + its date — shown only when peak >= 50% so the most
  // opaque (peak) bar is self-documenting.
  Widget _precipCard(AppLocalizations l, LongrangeData d) {
    final probs = [for (final x in d.days) x.precipProb];
    var peakIdx = 0;
    for (var i = 1; i < probs.length; i++) {
      if (probs[i] > probs[peakIdx]) peakIdx = i;
    }
    final peak = probs.isEmpty ? 0.0 : probs[peakIdx].toDouble();
    const teal = Color(0xFF4CC9FF);
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: CardHeading(l.t('lr.precipProb'))),
          if (peak >= 50)
            Row(mainAxisSize: MainAxisSize.min, children: [
              Container(
                width: 7,
                height: 7,
                decoration: BoxDecoration(color: teal, shape: BoxShape.circle, boxShadow: [BoxShadow(color: teal.withValues(alpha: 0.7), blurRadius: 6)]),
              ),
              const SizedBox(width: 6),
              Text('${peak.round()}%', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: teal)),
              const SizedBox(width: 5),
              Text(DateFormat.Md().format(d.days[peakIdx].date), style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
            ]),
        ]),
        const SizedBox(height: 12),
        BarSeries(
          values: probs,
          max: 100,
          colorFor: (v, i) => teal.withValues(alpha: 0.3 + 0.55 * (v.clamp(0, 100)) / 100),
          formatValue: (v) => '${v.round()}%',
          tickEvery: 3,
          tickLabel: (i) => DateFormat.Md().format(d.days[i].date),
          height: 56,
        ),
      ]),
    );
  }

  Widget _disclaimer(AppLocalizations l) => GlassCard(
        borderColor: AppColors.accent.withValues(alpha: 0.35),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(Icons.info_outline_rounded, size: 18, color: AppColors.accent),
          const SizedBox(width: 10),
          Expanded(child: Text(l.t('lr.disclaimer'), style: TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft))),
        ]),
      );
}

/// 16-day deterministic spine: min→max bars by temp, mean dot, skill-horizon marker.
class _Spine extends StatelessWidget {
  final List<LrDay> days;
  final UnitSystem units;
  const _Spine(this.days, this.units);

  @override
  Widget build(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SizedBox(height: 130, child: RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _SpinePainter(days)))),
      const SizedBox(height: 6),
      _Ticks(days),
    ]);
  }
}

class _Ticks extends StatelessWidget {
  final List<LrDay> days;
  const _Ticks(this.days);
  @override
  Widget build(BuildContext context) {
    return Row(children: List.generate(days.length, (i) {
      return Expanded(
        child: i % 3 == 0
            ? Text(DateFormat.Md().format(days[i].date), textAlign: TextAlign.center, style: TextStyle(fontSize: 8.5, color: AppColors.inkDim))
            : const SizedBox.shrink(),
      );
    }));
  }
}

class _SpinePainter extends CustomPainter {
  final List<LrDay> days;
  _SpinePainter(this.days);

  @override
  void paint(Canvas canvas, Size size) {
    if (days.isEmpty) return;
    var lo = double.infinity, hi = -double.infinity;
    for (final d in days) {
      if (d.min < lo) lo = d.min;
      if (d.max > hi) hi = d.max;
    }
    final span = (hi - lo).abs() < 1e-6 ? 1.0 : hi - lo;
    final n = days.length, bw = size.width / n;
    double y(double t) => size.height - ((t - lo) / span) * size.height;
    for (var i = 0; i < n; i++) {
      final d = days[i];
      final cx = (i + 0.5) * bw;
      final past = i >= skillHorizonDay;
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(cx - bw * 0.3, y(d.max), cx + bw * 0.3, y(d.min)), const Radius.circular(3)),
        Paint()..color = tempColor(d.mean).withValues(alpha: past ? 0.4 : 0.9),
      );
      if (!d.mean.isNaN) canvas.drawCircle(Offset(cx, y(d.mean)), 2, Paint()..color = const Color(0xFFFFFFFF));
    }
    // Skill-horizon dashed marker.
    final hx = skillHorizonDay * bw;
    final dash = Paint()
      ..color = const Color(0x80FFFFFF)
      ..strokeWidth = 1;
    for (var yy = 0.0; yy < size.height; yy += 6) {
      canvas.drawLine(Offset(hx, yy), Offset(hx, yy + 3), dash);
    }
  }

  @override
  bool shouldRepaint(_SpinePainter old) => old.days != days;
}

/// Ensemble confidence cone: filled P10–P90 area + median line.
class _ConePainter extends CustomPainter {
  final List<LrConePoint> cone;
  _ConePainter(this.cone);

  @override
  void paint(Canvas canvas, Size size) {
    if (cone.length < 2) return;
    var lo = double.infinity, hi = -double.infinity;
    for (final c in cone) {
      if (c.p10 < lo) lo = c.p10;
      if (c.p90 > hi) hi = c.p90;
    }
    final span = (hi - lo).abs() < 1e-6 ? 1.0 : hi - lo;
    final n = cone.length;
    double x(int i) => n == 1 ? 0 : i / (n - 1) * size.width;
    double y(double t) => size.height - ((t - lo) / span) * size.height;
    final area = Path()..moveTo(x(0), y(cone[0].p90));
    for (var i = 1; i < n; i++) {
      area.lineTo(x(i), y(cone[i].p90));
    }
    for (var i = n - 1; i >= 0; i--) {
      area.lineTo(x(i), y(cone[i].p10));
    }
    area.close();
    canvas.drawPath(area, Paint()..color = AppColors.accent.withValues(alpha: 0.16));
    final median = Path()..moveTo(x(0), y(cone[0].p50));
    for (var i = 1; i < n; i++) {
      median.lineTo(x(i), y(cone[i].p50));
    }
    canvas.drawPath(median, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = AppColors.accent);
  }

  @override
  bool shouldRepaint(_ConePainter old) => old.cone != cone;
}
