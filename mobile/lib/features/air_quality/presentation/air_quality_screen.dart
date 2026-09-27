import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/arc_gauge.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/metric_tile.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/view_scaffold.dart';
import '../../../core/design/explore_more.dart';
import '../../../shell/view_links.dart';
import '../../ai/domain/copilot_engine.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import 'pollen_screen.dart';

class AirQualityScreen extends ConsumerWidget {
  const AirQualityScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    final airAsync = ref.watch(airQualityProvider);
    final forecast = ref.watch(forecastProvider).asData?.value;

    return ViewScaffold(
      icon: Icons.eco_rounded,
      title: l.t('title.airQuality'),
      description: l.t('sub.airQuality'),
      tint: AppColors.success,
      backgroundKind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
      backgroundIsDay: forecast?.current.isDay ?? true,
      onRefresh: () async {
        ref.invalidate(airQualityProvider);
        ref.invalidate(forecastProvider);
        await ref.read(airQualityProvider.future);
      },
      children: airAsync.when(
        loading: () => const [SkeletonBlocks()],
        error: (e, st) {
          logError('airQuality', e, st);
          return [ErrorRetry(onRetry: () => ref.invalidate(airQualityProvider))];
        },
        data: (air) {
          final band = aqiBand(air.aqi);
          final ctx = forecast == null ? null : CopilotContext(place: place, forecast: forecast, air: air, units: units, lang: Localizations.localeOf(context).languageCode);
          // Two columns, not three. At 390 px a third column left each tile about
          // 100 px — room for the number and not for "µg/m³", which is why the unit
          // needed a FittedBox to squeeze itself flat.
          final pollutants = <(String, double, String)>[
            ('PM2.5', air.pm25, 'µg/m³'), ('PM10', air.pm10, 'µg/m³'), ('O₃', air.ozone, 'µg/m³'),
            ('NO₂', air.no2, 'µg/m³'), ('SO₂', air.so2, 'µg/m³'), ('CO', air.co, 'µg/m³'),
          ];
          return <Widget>[
            GlassCard(
              strong: true,
              child: Column(children: [
                ArcGauge(value: air.aqi, max: 300, color: band.color, size: 170, thickness: 13, label: air.aqi.round().toString(), sublabel: localizedAqiBand(air.aqi, Localizations.localeOf(context).languageCode)),
                const SizedBox(height: 8),
                Text('US AQI', style: TextStyle(fontSize: 12, color: AppColors.inkDim.withValues(alpha: 0.9))),
              ]),
            ),
            SectionHeading(l.t('sec.pollutants')),
            MetricGrid([
              for (final p in pollutants)
                MetricTile(
                  label: p.$1,
                  value: p.$2.toStringAsFixed(p.$2 < 10 ? 1 : 0),
                  unit: p.$3,
                ),
            ]).animate().fadeIn(duration: 280.ms).slideY(begin: 0.12, end: 0, curve: Curves.easeOutCubic),
            if (ctx != null) ...[
              SectionHeading(
                l.t('sec.pollen'),
                trailing: TextButton.icon(
                  onPressed: () =>
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const PollenScreen())),
                  icon: const Icon(Icons.local_florist_rounded, size: 16),
                  label: Text(l.t('act.details')),
                  style:
                      TextButton.styleFrom(foregroundColor: AppColors.primary, visualDensity: VisualDensity.compact),
                ),
              ),
              ...recommendations(ctx).allergy.map(_recRow).toList().animate(interval: 60.ms).fadeIn(duration: 260.ms).slideX(begin: 0.05, end: 0, curve: Curves.easeOutCubic),
              SectionHeading(l.t('sec.health')),
              ...recommendations(ctx).health.map(_recRow).toList().animate(interval: 60.ms).fadeIn(duration: 260.ms).slideX(begin: 0.05, end: 0, curve: Curves.easeOutCubic),
            ],
            ExploreMore(
              title: exploreMoreTitle(context),
              links: relatedTo(context, AppView.airQuality),
            ),
          ];
        },
      ),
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
