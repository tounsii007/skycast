import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/saved_data_banner.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/section_heading.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/history_data.dart';

Color _windColor(double kmh) {
  if (kmh >= 50) return AppColors.danger;
  if (kmh >= 28) return const Color(0xFFFF9F43);
  if (kmh >= 12) return AppColors.accent;
  return const Color(0xFF78E6C8);
}

class HistoryScreen extends ConsumerStatefulWidget {
  const HistoryScreen({super.key});
  @override
  ConsumerState<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends ConsumerState<HistoryScreen> {
  int _days = 14;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(historyProvider(_days));

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('page.historyTitle')),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (_, _) => ErrorRetry(onRetry: () => ref.invalidate(historyProvider(_days))),
          data: (h) {
            if (h.days.isEmpty) {
              return ErrorRetry(message: l.t('hist.noData'), icon: Icons.history_rounded);
            }
            final t = h.trends;
            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(historyProvider(_days));
                await ref.read(historyProvider(_days).future);
              },
              child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
              children: [
                const SavedDataBanner(tag: historyTag),
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l.t('page.historyDesc'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ),
                _rangeSelector(),
                const SizedBox(height: 14),
                _overview(l, t, units),
                const SizedBox(height: 14),
                _card(l.t('hist.temperature'), _TempRangeChart(h.days, units)),
                const SizedBox(height: 12),
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Expanded(child: _card(l.t('m.wind'), Center(child: WindRose(rose: h.windRose(), colorFor: _windColor, size: 130)))),
                ]),
                const SizedBox(height: 12),
                _card(l.t('hist.precip'), Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  BarSeries(
                    values: [for (final d in h.days) d.precipitationSum],
                    color: AppColors.accent,
                    formatValue: (v) => '${fmtPrecip(v, units)} ${precipUnit(units)}',
                    tickEvery: (h.days.length / 5).ceil(),
                    tickLabel: (i) => DateFormat.Md().format(h.days[i].date),
                    height: 60,
                  ),
                  _rainSnowSplit(context, h, units),
                ])),
                const SizedBox(height: 12),
                _card(l.t('hist.dailyBreakdown'), Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  HeatStrip(
                    values: [for (final d in h.days) d.tempMean],
                    colorFor: tempColor,
                    formatValue: (v) => fmtTemp(v, units),
                    tickEvery: (h.days.length / 5).ceil(),
                    tickLabel: (i) => DateFormat.Md().format(h.days[i].date),
                    height: 30,
                  ),
                  const SizedBox(height: 12),
                  _conditionMix(context, h),
                ])),
                const SizedBox(height: 14),
                _highlights(l, t, units),
              ],
            ),
            );
          },
        ),
      ),
    );
  }

  Widget _rangeSelector() {
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
      child: Row(children: [14, 21, 30].map((d) {
        final active = _days == d;
        return Expanded(
          child: GestureDetector(
            onTap: () => setState(() => _days = d),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 9),
              alignment: Alignment.center,
              decoration: BoxDecoration(color: active ? AppColors.primary.withValues(alpha: 0.2) : Colors.transparent, borderRadius: BorderRadius.circular(9)),
              child: Text('$d', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: active ? AppColors.primary : AppColors.inkDim)),
            ),
          ),
        );
      }).toList()),
    );
  }

  Widget _overview(AppLocalizations l, HistoryTrends t, UnitSystem units) {
    final tempTrend = t.tempChange > 0.5 ? (l.t('hist.warming'), AppColors.hot) : t.tempChange < -0.5 ? (l.t('hist.cooling'), AppColors.cold) : (l.t('hist.steady'), AppColors.inkSoft);
    final windTrend = t.windChange > 1 ? (l.t('hist.windier'), AppColors.warning) : t.windChange < -1 ? (l.t('hist.calmer'), AppColors.success) : (l.t('hist.steady'), AppColors.inkSoft);
    return Wrap(spacing: 10, runSpacing: 10, children: [
      _stat('${t.count}', l.t('hist.windowDays'), AppColors.ink),
      _stat(fmtTemp(t.meanTemp, units), l.t('hist.avg'), AppColors.accent),
      _stat(tempTrend.$1, l.t('hist.temperature'), tempTrend.$2),
      _stat(windTrend.$1, l.t('m.wind'), windTrend.$2),
      _stat('${fmtPrecip(t.totalPrecip, units)} ${precipUnit(units)}', l.t('hist.precip'), AppColors.primary),
      _stat('${t.totalSunshine.toStringAsFixed(0)} h', l.t('hist.sunshine'), AppColors.warning),
    ]);
  }

  Widget _stat(String value, String label, Color color) {
    return SizedBox(
      width: (MediaQuery.of(context).size.width - 32 - 20) / 3,
      child: GlassCard(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: color))),
          const SizedBox(height: 2),
          Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
        ]),
      ),
    );
  }

  Widget _highlights(AppLocalizations l, HistoryTrends t, UnitSystem units) {
    String d(DateTime x) => DateFormat.MMMd().format(x);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SectionHeading(l.t('hist.highlights'), top: 0),
      Wrap(spacing: 10, runSpacing: 10, children: [
        if (t.warmest != null) _hi('🔥', l.t('hist.warmest'), '${fmtTemp(t.warmest!.tempMax, units)} · ${d(t.warmest!.date)}'),
        if (t.coldest != null) _hi('❄️', l.t('hist.coldest'), '${fmtTemp(t.coldest!.tempMin, units)} · ${d(t.coldest!.date)}'),
        if (t.wettest != null) _hi('🌧️', l.t('hist.wettest'), '${fmtPrecip(t.wettest!.precipitationSum, units)} ${precipUnit(units)} · ${d(t.wettest!.date)}'),
        if (t.windiest != null) _hi('💨', l.t('hist.windiest'), '${fmtSpeed(t.windiest!.windGustMax, units)} ${speedUnit(units)} · ${d(t.windiest!.date)}'),
      ]),
    ]);
  }

  Widget _hi(String icon, String label, String value) {
    return SizedBox(
      width: (MediaQuery.of(context).size.width - 32 - 10) / 2,
      child: GlassCard(
        padding: const EdgeInsets.all(12),
        child: Row(children: [
          GlyphTile(icon, size: IconTileSize.md),
          const SizedBox(width: 10),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
            Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
          ])),
        ]),
      ),
    );
  }

  // Rain↔snow split under the precip bars — the data carries rainSum (mm) +
  // snowfallSum (cm) per day but the bars only show the combined total.
  Widget _rainSnowSplit(BuildContext context, History h, UnitSystem units) {
    final lang = Localizations.localeOf(context).languageCode;
    var rain = 0.0, snow = 0.0;
    for (final d in h.days) {
      if (d.rainSum > 0) rain += d.rainSum;
      if (d.snowfallSum > 0) snow += d.snowfallSum;
    }
    if (rain <= 0 && snow <= 0) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Wrap(spacing: 16, runSpacing: 6, children: [
        Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.water_drop_rounded, size: 15, color: AppColors.accent),
          const SizedBox(width: 5),
          Text('${fmtPrecip(rain, units)} ${precipUnit(units)}', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
          const SizedBox(width: 3),
          Text(localizedCondition(WeatherKind.rain, lang), style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
        ]),
        if (snow > 0)
          Row(mainAxisSize: MainAxisSize.min, children: [
            const Icon(Icons.ac_unit_rounded, size: 15, color: Color(0xFFCFE8FF)),
            const SizedBox(width: 5),
            Text('${snow.toStringAsFixed(1)} cm', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(width: 3),
            Text(localizedCondition(WeatherKind.snow, lang), style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
          ]),
      ]),
    );
  }

  Widget _conditionMix(BuildContext context, History h) {
    final lang = Localizations.localeOf(context).languageCode;
    var sun = 0, cloud = 0, wet = 0, snow = 0;
    for (final d in h.days) {
      switch (weatherKind(d.weatherCode)) {
        case WeatherKind.clear:
        case WeatherKind.partly:
          sun++;
        case WeatherKind.cloudy:
        case WeatherKind.fog:
          cloud++;
        case WeatherKind.rain:
        case WeatherKind.drizzle:
        case WeatherKind.thunder:
          wet++;
        case WeatherKind.snow:
          snow++;
      }
    }
    final chips = <(IconData, int, Color, WeatherKind)>[
      (Icons.wb_sunny_rounded, sun, AppColors.warning, WeatherKind.clear),
      (Icons.cloud_rounded, cloud, AppColors.inkSoft, WeatherKind.cloudy),
      (Icons.water_drop_rounded, wet, AppColors.accent, WeatherKind.rain),
      (Icons.ac_unit_rounded, snow, const Color(0xFFCFE8FF), WeatherKind.snow),
    ].where((c) => c.$2 > 0).toList();
    return Wrap(
      spacing: 14,
      runSpacing: 8,
      children: [
        for (final c in chips)
          Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(c.$1, size: 15, color: c.$3),
            const SizedBox(width: 4),
            Text('${c.$2}', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(width: 3),
            Text(localizedCondition(c.$4, lang), style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
          ]),
      ],
    );
  }

  Widget _card(String title, Widget child) {
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CardHeading(title),
        const SizedBox(height: 12),
        child,
      ]),
    ).animate().fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic);
  }
}

/// Per-day min→max temperature bars, positioned in the window range, mean dot.
class _TempRangeChart extends StatelessWidget {
  final List<HistoryDay> days;
  final UnitSystem units;
  const _TempRangeChart(this.days, this.units);

  @override
  Widget build(BuildContext context) {
    return SizedBox(height: 130, child: RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _RangePainter(days))));
  }
}

class _RangePainter extends CustomPainter {
  final List<HistoryDay> days;
  _RangePainter(this.days);

  @override
  void paint(Canvas canvas, Size size) {
    if (days.isEmpty) return;
    var lo = double.infinity, hi = -double.infinity;
    for (final d in days) {
      lo = lo > d.tempMin ? d.tempMin : lo;
      hi = hi < d.tempMax ? d.tempMax : hi;
    }
    final span = (hi - lo).abs() < 1e-6 ? 1.0 : hi - lo;
    final n = days.length;
    final bw = size.width / n;
    double y(double t) => size.height - ((t - lo) / span) * size.height;
    for (var i = 0; i < n; i++) {
      final d = days[i];
      final cx = (i + 0.5) * bw;
      final top = y(d.tempMax), bot = y(d.tempMin);
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(cx - bw * 0.3, top, cx + bw * 0.3, bot), const Radius.circular(3)),
        Paint()..color = tempColor(d.tempMean).withValues(alpha: 0.85),
      );
      if (!d.tempMean.isNaN) {
        canvas.drawCircle(Offset(cx, y(d.tempMean)), 2, Paint()..color = const Color(0xFFFFFFFF));
      }
    }
  }

  @override
  bool shouldRepaint(_RangePainter old) => old.days != days;
}
