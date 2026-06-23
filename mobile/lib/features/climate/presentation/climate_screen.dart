import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/climate_data.dart';

class ClimateScreen extends ConsumerWidget {
  const ClimateScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(climateProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back_rounded, color: AppColors.ink), tooltip: MaterialLocalizations.of(context).backButtonTooltip, onPressed: () => Navigator.of(context).pop()),
        title: Text(l.t('page.climateTitle'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
      ),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('climate', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(climateProvider));
          },
          data: (c) => RefreshIndicator(
            color: AppColors.primary,
            backgroundColor: AppColors.surface,
            onRefresh: () async {
              ref.invalidate(climateProvider);
              await ref.read(climateProvider.future);
            },
            child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
            children: [
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Text(l.t('page.climateDesc'), style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
              ),
              _anomalyHero(l, c, units),
              const SizedBox(height: 12),
              _normals(l, c, units),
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
              const SizedBox(height: 14),
              _source(l, c),
            ].animate(interval: 50.ms).fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic),
          )),
        ),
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
          Text(l.t('clim.anomaly'), style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
          const SizedBox(height: 2),
          Text('${warm ? '+' : '−'}$delta ${units == UnitSystem.imperial ? '°F' : 'K'}',
              style: TextStyle(fontSize: 34, fontWeight: FontWeight.w800, color: color)),
        ]),
        const Spacer(),
        Icon(warm ? Icons.trending_up_rounded : Icons.trending_down_rounded, size: 40, color: color),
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
        SectionLabel(l.t('clim.normals')),
        const SizedBox(height: 12),
        HeatStrip(values: temps, colorFor: tempColor, formatValue: (v) => fmtTemp(v, units), tickEvery: 1, tickLabel: mon, height: 30),
        const SizedBox(height: 14),
        BarSeries(values: c.monthlyPrecipNormal, color: AppColors.accent, formatValue: (v) => '${fmtPrecip(v, units)} ${precipUnit(units)}', tickEvery: 1, tickLabel: mon, height: 50),
      ]),
    );
  }

  Widget _degreeDays(AppLocalizations l, ClimateData c) => Row(children: [
        Expanded(child: _stat(l.t('clim.hdd'), c.hdd.round().toString(), AppColors.danger)),
        const SizedBox(width: 10),
        Expanded(child: _stat(l.t('clim.cdd'), c.cdd.round().toString(), AppColors.accent)),
        const SizedBox(width: 10),
        Expanded(child: _stat(l.t('clim.gdd'), c.gdd.round().toString(), AppColors.success)),
      ]);

  Widget _thresholds(AppLocalizations l, ClimateData c) => Wrap(spacing: 10, runSpacing: 10, children: [
        _stat(l.t('clim.frost'), '${c.frost}', AppColors.cold),
        _stat(l.t('clim.ice'), '${c.ice}', AppColors.primary),
        _stat(l.t('clim.summer'), '${c.summer}', AppColors.warning),
        _stat(l.t('clim.hot'), '${c.hot}', AppColors.hot),
        _stat(l.t('clim.tropicalNights'), '${c.tropical}', AppColors.violet),
      ]);

  Widget _records(AppLocalizations l, ClimateData c, UnitSystem units) {
    String d(DateTime x) => DateFormat.yMMMd().format(x);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SectionLabel(l.t('clim.records')),
      const SizedBox(height: 10),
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
        Row(children: [
          Expanded(child: SectionLabel(l.t('clim.trend'))),
          Text('${per >= 0 ? '+' : ''}$per K · ${l.t('clim.perDecade')}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: per >= 0 ? AppColors.hot : AppColors.cold)),
        ]),
        const SizedBox(height: 12),
        Sparkline(values: [for (final a in t.annual) a.value], color: per >= 0 ? AppColors.hot : AppColors.cold, interactive: true, formatValue: (v) => '${v.toStringAsFixed(1)}°'),
        const SizedBox(height: 4),
        Text('${t.annual.first.year}–${t.annual.last.year} · R² ${t.r2.toStringAsFixed(2)}', style: const TextStyle(fontSize: 11, color: AppColors.inkDim)),
      ]),
    );
  }

  Widget _stat(String label, String value, Color color) => GlassCard(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: color)),
          Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: AppColors.inkDim)),
        ]),
      );

  Widget _rec(String icon, String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: GlassCard(
          padding: const EdgeInsets.all(12),
          child: Row(children: [
            Text(icon, style: const TextStyle(fontSize: 20)),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(label, style: const TextStyle(fontSize: 11, color: AppColors.inkDim)),
              Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            ])),
          ]),
        ),
      );

  Widget _source(AppLocalizations l, ClimateData c) => GlassCard(
        borderColor: AppColors.primary.withValues(alpha: 0.3),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Icon(Icons.info_outline_rounded, size: 18, color: AppColors.primary),
          const SizedBox(width: 10),
          Expanded(child: Text(
            '${l.t('clim.baseline')} ${c.baselineStartYear}–${c.baselineEndYear} · ERA5'
            '${c.refYearDays > 0 && c.refYearDays < 360 ? ' · ${l.t('clim.ytd').replaceAll('{n}', '${c.refYearDays}')}' : ''}',
            style: const TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft),
          )),
        ]),
      );
}
