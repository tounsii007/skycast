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
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/section_heading.dart';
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

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('title.airQuality')),
      body: WeatherBackground(
        kind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
        isDay: forecast?.current.isDay ?? true,
        child: airAsync.when(
        loading: () => const SkeletonList(),
        error: (e, st) {
          logError('airQuality', e, st);
          return ErrorRetry(onRetry: () => ref.invalidate(airQualityProvider));
        },
        data: (air) {
          final band = aqiBand(air.aqi);
          final ctx = forecast == null ? null : CopilotContext(place: place, forecast: forecast, air: air, units: units, lang: Localizations.localeOf(context).languageCode);
          final pollutants = <(String, double, String)>[
            ('PM2.5', air.pm25, 'µg/m³'), ('PM10', air.pm10, 'µg/m³'), ('O₃', air.ozone, 'µg/m³'),
            ('NO₂', air.no2, 'µg/m³'), ('SO₂', air.so2, 'µg/m³'), ('CO', air.co, 'µg/m³'),
          ];
          return RefreshIndicator(
            color: AppColors.primary,
            backgroundColor: AppColors.surface,
            onRefresh: () async {
              ref.invalidate(airQualityProvider);
              ref.invalidate(forecastProvider);
              await ref.read(airQualityProvider.future);
            },
            child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
            children: [
              Text(l.t('sub.airQuality'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
              const SizedBox(height: 16),
              GlassCard(
                strong: true,
                child: Column(children: [
                  ArcGauge(value: air.aqi, max: 300, color: band.color, size: 170, thickness: 13, label: air.aqi.round().toString(), sublabel: localizedAqiBand(air.aqi, Localizations.localeOf(context).languageCode)),
                  const SizedBox(height: 8),
                  Text('US AQI', style: TextStyle(fontSize: 12, color: AppColors.inkDim.withValues(alpha: 0.9))),
                ]),
              ),
              const SizedBox(height: 16),
              SectionHeading(l.t('sec.pollutants'), top: 0),
              GridView.count(
                crossAxisCount: 3, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 12, crossAxisSpacing: 12, childAspectRatio: 1.4,
                children: pollutants.map((p) => GlassCard(
                  padding: const EdgeInsets.all(12),
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p.$1, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
                    const SizedBox(height: 4),
                    Text(p.$2.toStringAsFixed(p.$2 < 10 ? 1 : 0), style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.ink)),
                    FittedBox(fit: BoxFit.scaleDown, child: Text(p.$3, style: TextStyle(fontSize: 12, color: AppColors.inkDim))),
                  ]),
                )).toList().animate(interval: 50.ms).fadeIn(duration: 280.ms).slideY(begin: 0.12, end: 0, curve: Curves.easeOutCubic),
              ),
              if (ctx != null) ...[
                const SizedBox(height: 18),
                SectionHeading(
                  l.t('sec.pollen'),
                  top: 0,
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
                const SizedBox(height: 18),
                SectionHeading(l.t('sec.health'), top: 0),
                ...recommendations(ctx).health.map(_recRow).toList().animate(interval: 60.ms).fadeIn(duration: 260.ms).slideX(begin: 0.05, end: 0, curve: Curves.easeOutCubic),
              ],
            ],
          ),
          );
        },
      ),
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
