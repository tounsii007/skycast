import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'dart:ui' as ui show TextDirection;

import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/saved_data_banner.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/view_scaffold.dart';
import '../../../core/design/notice.dart';
import '../../../core/design/metric_tile.dart';
import '../../../core/design/explore_more.dart';
import '../../../shell/view_links.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/climate_data.dart';
import '../domain/best_time.dart';

class ClimateScreen extends ConsumerWidget {
  const ClimateScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(climateProvider);

    return ViewScaffold(
      icon: Icons.eco_outlined,
      title: l.t('page.climateTitle'),
      description: l.t('page.climateDesc'),
      tint: AppColors.success,
      backgroundKind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
      backgroundIsDay: fc?.current.isDay ?? true,
      onRefresh: () async {
        ref.invalidate(climateProvider);
        await ref.read(climateProvider.future);
      },
      note: async.asData?.value == null ? null : _source(l, async.asData!.value),
      footer: ExploreMore(
        title: exploreMoreTitle(context),
        links: relatedTo(context, AppView.climate),
      ),
      children: async.when(
        loading: () => const [SkeletonBlocks()],
        error: (e, st) {
          logError('climate', e, st);
          return [ErrorRetry(onRetry: () => ref.invalidate(climateProvider))];
        },
        data: (c) => <Widget>[
          const SavedDataBanner(tag: climateTag),
          _anomalyHero(l, c, units),
          const SizedBox(height: 12),
          _normals(l, c, units),
          const SizedBox(height: 12),
          _bestTime(l, c),
          const SizedBox(height: 12),
          _degreeDays(l, c),
          const SizedBox(height: 12),
          _thresholds(l, c),
          const SizedBox(height: 12),
          _records(l, c, units),
          if (c.trend != null) ...[
            const SizedBox(height: 12),
            _trend(l, c.trend!),
          ],
        ].animate(interval: 50.ms).fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic),
      ),
    );
  }

  Widget _anomalyHero(AppLocalizations l, ClimateData c, UnitSystem units) {
    final warm = c.anomaly >= 0;
    final color = warm ? AppColors.hot : AppColors.cold;
    final delta = (c.anomaly.abs() * (units == UnitSystem.imperial ? 1.8 : 1)).toStringAsFixed(1);
    return GlassCard(
      strong: true,
      borderColor: color.withValues(alpha: 0.45),
      child: Row(children: [
        Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(l.t('clim.anomaly'), style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
          const SizedBox(height: 2),
          Text('${warm ? '+' : '−'}$delta ${units == UnitSystem.imperial ? '°F' : 'K'}',
              style: TextStyle(fontSize: 34, fontWeight: FontWeight.w800, color: color)),
        ]),
        const Spacer(),
        // Pinned: the arrow states a direction in the DATA, not in the script.
        Icon(warm ? Icons.trending_up_rounded : Icons.trending_down_rounded,
            size: 40, color: color, textDirection: ui.TextDirection.ltr),
      ]),
    );
  }

  Widget _normals(AppLocalizations l, ClimateData c, UnitSystem units) {
    final nonNull = c.monthlyTempNormal.whereType<double>().toList();
    final fallback = nonNull.isEmpty ? 0.0 : nonNull.reduce((a, b) => a + b) / nonNull.length;
    final temps = [for (final v in c.monthlyTempNormal) v ?? fallback];
    String mon(int i) => DateFormat.MMM().format(DateTime(2024, i + 1)).substring(0, 1);
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CardHeading(l.t('clim.normals')),
        const SizedBox(height: 12),
        HeatStrip(values: temps, colorFor: tempColor, formatValue: (v) => fmtTemp(v, units), tickEvery: 1, tickLabel: mon, height: 30),
        const SizedBox(height: 14),
        BarSeries(values: c.monthlyPrecipNormal, color: AppColors.accent, formatValue: (v) => '${fmtPrecip(v, units)} ${precipUnit(units)}', tickEvery: 1, tickLabel: mon, height: 50),
      ]),
    );
  }

  // "Best time to visit" — per-month travel-comfort bands from the climate
  // normals (mirrors the web BestTimeView), with the best month(s) starred.
  Widget _bestTime(AppLocalizations l, ClimateData c) {
    final evals = evalMonths(c.monthlyTempNormal, c.monthlyPrecipNormal);
    final best = bestMonths(evals).toSet();
    if (best.isEmpty) return const SizedBox.shrink();
    Color bandColor(VisitBand b) => switch (b) {
          VisitBand.ideal => AppColors.success,
          VisitBand.good => AppColors.accent,
          VisitBand.fair => AppColors.warning,
          VisitBand.avoid => AppColors.inkDim,
        };
    String monShort(int m) => DateFormat.MMM().format(DateTime(2024, m + 1));
    final bestNames = [for (final m in best) monShort(m)].join(', ');
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CardHeading(l.t('bt.heading')),
        const SizedBox(height: 12),
        Row(
          children: [
            for (final e in evals)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 1.5),
                  child: Column(
                    children: [
                      Container(
                        height: 26,
                        decoration: BoxDecoration(
                          color: bandColor(e.band).withValues(alpha: e.temp == null ? 0.15 : 0.9),
                          borderRadius: BorderRadius.circular(5),
                          border: best.contains(e.month)
                              ? Border.all(color: AppColors.ink, width: 1.4)
                              : null,
                        ),
                        alignment: Alignment.center,
                        child: best.contains(e.month)
                            ? const Icon(Icons.star_rounded, size: 13, color: Colors.white)
                            : null,
                      ),
                      const SizedBox(height: 3),
                      Text(monShort(e.month).substring(0, 1),
                          style: TextStyle(fontSize: 10, color: AppColors.inkDim)),
                    ],
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 12),
        Row(children: [
          Icon(Icons.star_rounded, size: 16, color: AppColors.success),
          const SizedBox(width: 6),
          Expanded(
            child: Text(bestNames,
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
          ),
          _bandDot(l.t('bt.ideal'), AppColors.success),
          _bandDot(l.t('bt.avoid'), AppColors.inkDim),
        ]),
      ]),
    );
  }

  Widget _bandDot(String label, Color color) => Padding(
        padding: const EdgeInsetsDirectional.only(start: 10),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 4),
          Text(label, style: TextStyle(fontSize: 10, color: AppColors.inkDim)),
        ]),
      );

  // Three degree-day tiles across a phone left each label ~105 px; "Heating degree
  // days" does not fit that in any language, so two to a row.
  Widget _degreeDays(AppLocalizations l, ClimateData c) => MetricGrid([
        _stat(l.t('clim.hdd'), c.hdd.round().toString(), AppColors.danger),
        _stat(l.t('clim.cdd'), c.cdd.round().toString(), AppColors.accent),
        _stat(l.t('clim.gdd'), c.gdd.round().toString(), AppColors.success),
      ]);

  // These five sat in a bare Wrap with no width: a GlassCard sizing to its own
  // content gave five different widths and a ragged, unpredictable break.
  Widget _thresholds(AppLocalizations l, ClimateData c) => MetricGrid([
        _stat(l.t('clim.frost'), '${c.frost}', AppColors.cold),
        _stat(l.t('clim.ice'), '${c.ice}', AppColors.primary),
        _stat(l.t('clim.summer'), '${c.summer}', AppColors.warning),
        _stat(l.t('clim.hot'), '${c.hot}', AppColors.hot),
        _stat(l.t('clim.tropical'), '${c.tropical}', AppColors.violet),
      ]);

  Widget _records(AppLocalizations l, ClimateData c, UnitSystem units) {
    String d(DateTime x) => DateFormat.yMMMd().format(x);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SectionHeading(l.t('clim.records'), top: 0),
      if (c.warmest != null) _rec('🔥', l.t('clim.warmest'), '${fmtTemp(c.warmest!.value, units)} · ${d(c.warmest!.date)}'),
      if (c.coldest != null) _rec('❄️', l.t('clim.coldest'), '${fmtTemp(c.coldest!.value, units)} · ${d(c.coldest!.date)}'),
      if (c.wettest != null) _rec('🌧️', l.t('clim.wettest'), '${fmtPrecip(c.wettest!.value, units)} ${precipUnit(units)} · ${d(c.wettest!.date)}'),
      if (c.warmestNight != null) _rec('🌙', l.t('clim.warmestNight'), '${fmtTemp(c.warmestNight!.value, units)} · ${d(c.warmestNight!.date)}'),
      if (c.coldestDay != null) _rec('🥶', l.t('clim.coldestDay'), '${fmtTemp(c.coldestDay!.value, units)} · ${d(c.coldestDay!.date)}'),
      if (c.biggestSwing != null)
        _rec('🌡️', l.t('clim.biggestSwing'),
            '${(c.biggestSwing!.value * (units == UnitSystem.imperial ? 1.8 : 1)).toStringAsFixed(1)} ${units == UnitSystem.imperial ? '°F' : 'K'} · ${d(c.biggestSwing!.date)}'),
    ]);
  }

  Widget _trend(AppLocalizations l, ClimateTrend t) {
    final per = (t.slopePerDecade * 10).round() / 10;
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CardHeading(
          l.t('clim.trend'),
          trailing: Text('${per >= 0 ? '+' : ''}$per K · ${l.t('clim.perDecade')}',
              style: TextStyle(
                  fontSize: 12, fontWeight: FontWeight.w600, color: per >= 0 ? AppColors.hot : AppColors.cold)),
        ),
        const SizedBox(height: 12),
        Sparkline(values: [for (final a in t.annual) a.value], color: per >= 0 ? AppColors.hot : AppColors.cold, interactive: true, formatValue: (v) => '${v.toStringAsFixed(1)}°'),
        const SizedBox(height: 4),
        Text('${t.annual.first.year}–${t.annual.last.year} · R² ${t.r2.toStringAsFixed(2)}', style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
      ]),
    );
  }

  Widget _stat(String label, String value, Color color) =>
      MetricTile(label: label, value: value, tint: color);

  Widget _rec(String icon, String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: GlassCard(
          padding: const EdgeInsets.all(12),
          child: Row(children: [
            GlyphTile(icon, size: IconTileSize.md),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
              Text(value, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            ])),
          ]),
        ),
      );

  // Where the numbers come from closes the view, the way the web app ends a page
  // with its data note.
  Widget _source(AppLocalizations l, ClimateData c) => FreshnessNote(
        '${l.t('clim.baseline')} ${c.baselineStartYear}–${c.baselineEndYear} · ERA5'
        '${c.refYearDays > 0 && c.refYearDays < 360 ? ' · ${l.t('clim.ytd').replaceAll('{n}', '${c.refYearDays}')}' : ''}',
      );
}
