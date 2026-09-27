import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/arc_gauge.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/section_heading.dart';
import '../../ai/domain/copilot_engine.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/pollen.dart';

/// Multi-day pollen outlook for the selected location (one cheap hourly request).
final pollenForecastProvider = FutureProvider<PollenForecast>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  return ref.read(weatherRepositoryProvider).getPollenDaily(lat, lon);
});

/// Dedicated Pollen view (web `/pollen` parity): the six Open-Meteo allergens
/// distilled into the three groups a person reacts to — trees / grasses / weeds —
/// each with a severity band, a gradient meter and its contributing species,
/// plus a dominant-allergen hero and localized allergy tips.
class PollenScreen extends ConsumerWidget {
  const PollenScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    final airAsync = ref.watch(airQualityProvider);
    final forecast = ref.watch(forecastProvider).asData?.value;
    final lang = Localizations.localeOf(context).languageCode;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('sec.pollen')),
      body: WeatherBackground(
        kind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
        isDay: forecast?.current.isDay ?? true,
        child: airAsync.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('pollen', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(airQualityProvider));
          },
          data: (air) {
            final pollen = air.pollen;
            final overall = overallLevel(pollen);
            final dominant = dominantAllergen(pollen);
            final ctx = forecast == null
                ? null
                : CopilotContext(place: place, forecast: forecast, air: air, units: units, lang: lang);

            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(airQualityProvider);
                ref.invalidate(forecastProvider);
                ref.invalidate(pollenForecastProvider);
                await ref.read(airQualityProvider.future);
              },
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
                children: [
                  Text(l.t('sub.pollen'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                  const SizedBox(height: 16),
                  _hero(l, overall, dominant),
                  const SizedBox(height: 18),
                  ...PollenGroup.values.map((g) {
                    final v = groupValue(pollen, g);
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _GroupCard(group: g, value: v, pollen: pollen, l: l),
                    );
                  }).toList().animate(interval: 80.ms).fadeIn(duration: 320.ms).slideY(begin: 0.1, end: 0, curve: Curves.easeOutCubic),
                  ...() {
                    final fc = ref.watch(pollenForecastProvider).asData?.value;
                    if (fc == null || fc.days.length < 2) return const <Widget>[];
                    return [
                      const SizedBox(height: 2),
                      SectionHeading(l.t('pollen.forecast'), top: 0),
                      _ForecastStrip(forecast: fc),
                      const SizedBox(height: 14),
                    ];
                  }(),
                  const SizedBox(height: 2),
                  SectionHeading(l.t('pollen.season'), top: 0),
                  _SeasonCalendar(southern: place.latitude < 0, month: forecast?.current.time.month ?? 0),
                  const SizedBox(height: 14),
                  if (ctx != null) ...[
                    const SizedBox(height: 6),
                    SectionHeading(l.t('pollen.tips'), top: 0),
                    ...recommendations(ctx).allergy.map(_recRow).toList()
                        .animate(interval: 60.ms).fadeIn(duration: 260.ms).slideX(begin: 0.05, end: 0, curve: Curves.easeOutCubic),
                  ],
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _hero(AppLocalizations l, int overall, MapEntry<String, double>? dominant) {
    final color = pollenColors[overall];
    final bandLabel = l.t(pollenLevelKeys[overall]);
    final hasPollen = dominant != null;
    final value = dominant?.value ?? 0;
    final name = hasPollen ? (allergenNames[dominant.key] ?? dominant.key) : null;
    return GlassCard(
      strong: true,
      child: Column(children: [
        RepaintBoundary(
          child: ArcGauge(
            value: value,
            max: 150,
            color: color,
            size: 174,
            thickness: 14,
            label: hasPollen ? value.round().toString() : '0',
            sublabel: bandLabel,
            semanticLabel: '${l.t('sec.pollen')} $bandLabel',
          ),
        ),
        const SizedBox(height: 10),
        if (hasPollen)
          Text.rich(TextSpan(children: [
            TextSpan(text: '$name · ', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            TextSpan(text: 'grains/m³', style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
          ]))
        else
          Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(Icons.spa_rounded, size: 16, color: AppColors.primary),
            const SizedBox(width: 6),
            Flexible(child: Text(l.t('pollen.none'), textAlign: TextAlign.center, style: TextStyle(fontSize: 13, color: AppColors.inkSoft))),
          ]),
      ]),
    );
  }

  Widget _recRow(Recommendation r) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: GlassCard(
          padding: const EdgeInsets.all(12),
          child: Row(children: [
            GlyphTile(r.icon, size: IconTileSize.md),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(r.title, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.ink)),
              Text(r.detail, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
            ])),
          ]),
        ),
      );
}

/// One botanical group: icon, name, severity pill, a gradient meter and chips
/// for the contributing species (only those with a non-zero reading).
class _GroupCard extends StatelessWidget {
  final PollenGroup group;
  final double value;
  final Map<String, double> pollen;
  final AppLocalizations l;
  const _GroupCard({required this.group, required this.value, required this.pollen, required this.l});

  @override
  Widget build(BuildContext context) {
    final level = pollenLevel(value);
    final color = pollenColors[level];
    final frac = (value / 100).clamp(0.0, 1.0);
    final species = [
      for (final k in pollenGroupKeys[group]!)
        if ((pollen[k] ?? 0) > 0) (allergenNames[k] ?? k, pollen[k]!),
    ];
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Container(
            width: 38, height: 38,
            decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(11)),
            child: Icon(pollenGroupIcon(group), color: color, size: 21),
          ),
          const SizedBox(width: 12),
          Expanded(child: Text(l.t(pollenGroupKey(group)), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.ink))),
          _pill(l.t(pollenLevelKeys[level]), color),
        ]),
        const SizedBox(height: 12),
        // Gradient severity meter.
        ClipRRect(
          borderRadius: BorderRadius.circular(99),
          child: Stack(children: [
            Container(height: 8, color: AppColors.border.withValues(alpha: 0.5)),
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: frac),
              duration: const Duration(milliseconds: 800),
              curve: Curves.easeOutCubic,
              builder: (_, f, _) => FractionallySizedBox(
                widthFactor: f == 0 ? 0.02 : f,
                child: Container(
                  height: 8,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(colors: [color.withValues(alpha: 0.55), color]),
                    borderRadius: BorderRadius.circular(99),
                  ),
                ),
              ),
            ),
          ]),
        ),
        const SizedBox(height: 8),
        Row(children: [
          Text('${value.round()}', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: color)),
          const SizedBox(width: 4),
          Padding(padding: const EdgeInsets.only(bottom: 2), child: Text('grains/m³', style: TextStyle(fontSize: 11, color: AppColors.inkDim))),
          const Spacer(),
          if (species.isNotEmpty)
            Flexible(
              child: Wrap(
                alignment: WrapAlignment.end,
                spacing: 6, runSpacing: 6,
                children: [for (final s in species) _chip('${s.$1} ${s.$2.round()}')],
              ),
            ),
        ]),
      ]),
    );
  }

  Widget _pill(String text, Color color) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
        decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(99)),
        child: Text(text, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: color)),
      );

  Widget _chip(String text) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
        decoration: BoxDecoration(
          color: AppColors.surfaceHi.withValues(alpha: 0.6),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppColors.border),
        ),
        child: Text(text, style: TextStyle(fontSize: 10.5, color: AppColors.inkSoft, fontWeight: FontWeight.w600)),
      );
}

/// Multi-day pollen outlook: one band-coloured bar per day (overall worst pollen
/// that day), with the peak day marked. A compact, offline-after-fetch forecast.
class _ForecastStrip extends StatelessWidget {
  final PollenForecast forecast;
  const _ForecastStrip({required this.forecast});

  @override
  Widget build(BuildContext context) {
    final series = overallDailySeries(forecast);
    final peak = peakDayIndex(series);
    final maxV = series.fold<double>(1, (m, v) => v > m ? v : m);
    return GlassCard(
      child: SizedBox(
        height: 116,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            for (var i = 0; i < forecast.days.length; i++)
              Expanded(child: _bar(context, i, series[i], maxV, i == peak)),
          ],
        ),
      ),
    );
  }

  Widget _bar(BuildContext context, int i, double value, double maxV, bool isPeak) {
    final level = pollenLevel(value);
    final color = pollenColors[level];
    final frac = (value / maxV).clamp(0.0, 1.0);
    return Column(
      mainAxisAlignment: MainAxisAlignment.end,
      children: [
        Text(value.round().toString(), style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: color)),
        const SizedBox(height: 3),
        Expanded(
          child: Align(
            alignment: Alignment.bottomCenter,
            child: TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: frac),
              duration: Duration(milliseconds: 600 + i * 90),
              curve: Curves.easeOutCubic,
              builder: (_, f, _) => FractionallySizedBox(
                heightFactor: f == 0 ? 0.02 : f,
                child: Container(
                  width: 12,
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(begin: Alignment.bottomCenter, end: Alignment.topCenter, colors: [color, color.withValues(alpha: 0.55)]),
                    borderRadius: BorderRadius.circular(6),
                  ),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 5),
        Icon(isPeak ? Icons.keyboard_arrow_up_rounded : Icons.circle, size: isPeak ? 14 : 4, color: isPeak ? color : AppColors.inkDim.withValues(alpha: 0.4)),
        const SizedBox(height: 2),
        Text(DateFormat('E').format(forecast.days[i]),
            style: TextStyle(fontSize: 10.5, fontWeight: isPeak ? FontWeight.w800 : FontWeight.w500, color: isPeak ? AppColors.ink : AppColors.inkDim)),
      ],
    );
  }
}

/// Typical pollen season: a 12-month intensity strip per group, hemisphere-aware,
/// with the current month outlined. A guide to when each allergen usually peaks.
class _SeasonCalendar extends StatelessWidget {
  final bool southern;
  final int month; // 1..12, or 0 when unknown
  const _SeasonCalendar({required this.southern, required this.month});

  @override
  Widget build(BuildContext context) {
    final initials = [for (var m = 1; m <= 12; m++) DateFormat('MMM').format(DateTime(2024, m)).characters.first];
    return GlassCard(
      child: Column(children: [
        Row(children: [
          const SizedBox(width: 26),
          for (var m = 1; m <= 12; m++)
            Expanded(
              child: Center(
                child: Text(initials[m - 1],
                    style: TextStyle(fontSize: 9, fontWeight: m == month ? FontWeight.w800 : FontWeight.w500, color: m == month ? AppColors.ink : AppColors.inkDim)),
              ),
            ),
        ]),
        const SizedBox(height: 6),
        for (final g in PollenGroup.values) ...[
          _row(context, g),
          if (g != PollenGroup.weeds) const SizedBox(height: 6),
        ],
      ]),
    );
  }

  Widget _row(BuildContext context, PollenGroup g) {
    final season = pollenSeason(g, southern: southern);
    final base = switch (g) {
      PollenGroup.trees => pollenColors[1],
      PollenGroup.grasses => pollenColors[2],
      PollenGroup.weeds => pollenColors[3],
    };
    return Row(children: [
      SizedBox(width: 26, child: Icon(pollenGroupIcon(g), size: 16, color: base)),
      for (var m = 1; m <= 12; m++)
        Expanded(
          child: Container(
            height: 16,
            margin: const EdgeInsets.symmetric(horizontal: 1.5),
            decoration: BoxDecoration(
              color: base.withValues(alpha: season[m - 1] <= 0 ? 0.06 : 0.2 + season[m - 1] * 0.65),
              borderRadius: BorderRadius.circular(4),
              border: m == month ? Border.all(color: AppColors.ink, width: 1.4) : null,
            ),
          ),
        ),
    ]);
  }
}
