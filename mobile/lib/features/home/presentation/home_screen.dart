import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../ai/domain/copilot_engine.dart';
import '../../severe/domain/alerts.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../weather/presentation/widgets/city_search_sheet.dart';
import 'widgets/current_hero.dart';
import 'widgets/forecast_sections.dart';
import 'widgets/insight_cards.dart';
import 'widgets/metric_tiles.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    final forecastAsync = ref.watch(forecastProvider);
    final airAsync = ref.watch(airQualityProvider);
    final offline = ref.watch(offlineProvider);

    final kind = forecastAsync.maybeWhen(
      data: (f) => weatherKind(f.current.weatherCode),
      orElse: () => WeatherKind.partly,
    );
    final isDay = forecastAsync.maybeWhen(data: (f) => f.current.isDay, orElse: () => true);

    return WeatherBackground(
      kind: kind,
      isDay: isDay,
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SafeArea(
          bottom: false,
          child: Column(
            children: [
              _TopBar(place: place, units: units),
              Expanded(
                child: forecastAsync.when(
                  loading: () => const _Loading(),
                  error: (e, _) => _ErrorView(onRetry: () => ref.invalidate(forecastProvider)),
                  data: (f) {
                    final air = airAsync.asData?.value;
                    final ctx = CopilotContext(place: place, forecast: f, air: air, units: units, lang: Localizations.localeOf(context).languageCode);
                    final alerts = deriveAlerts(f, air);
                    return RefreshIndicator(
                      color: AppColors.primary,
                      backgroundColor: AppColors.surface,
                      onRefresh: () async {
                        ref.invalidate(forecastProvider);
                        ref.invalidate(airQualityProvider);
                        await ref.read(forecastProvider.future);
                      },
                      child: ListView(
                        padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
                        children: [
                          if (offline) ...[
                            const _OfflineBanner(),
                            const SizedBox(height: 14),
                          ],
                          CurrentHero(forecast: f, place: place, units: units),
                          const SizedBox(height: 14),
                          HourlyStrip(forecast: f, units: units),
                          const SizedBox(height: 14),
                          AiSummaryCard(ctx: ctx),
                          const SizedBox(height: 14),
                          AlertsPreview(alerts: alerts),
                          const SizedBox(height: 14),
                          AqiUvRow(forecast: f, air: air),
                          const SizedBox(height: 14),
                          MetricTiles(forecast: f, units: units),
                          const SizedBox(height: 14),
                          SunriseCard(forecast: f),
                          const SizedBox(height: 14),
                          DailyForecast(forecast: f, units: units),
                          const SizedBox(height: 14),
                          const _Favorites(),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _TopBar extends ConsumerWidget {
  final GeoPlace place;
  final UnitSystem units;
  const _TopBar({required this.place, required this.units});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final fc = ref.watch(forecastProvider).asData?.value;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
      child: Row(
        children: [
          GestureDetector(
            onTap: () => showCitySearch(context),
            child: Row(children: [
              const Icon(Icons.location_on_rounded, size: 18, color: AppColors.primary),
              const SizedBox(width: 6),
              Text(place.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
              const Icon(Icons.expand_more_rounded, size: 18, color: AppColors.inkSoft),
            ]),
          ),
          const Spacer(),
          if (fc != null) ...[
            _circleButton(Icons.ios_share_rounded, () => _share(context, fc)),
            const SizedBox(width: 8),
          ],
          _circleButton(Icons.search_rounded, () => showCitySearch(context)),
          const SizedBox(width: 8),
          GestureDetector(
            onTap: () => ref.read(unitsProvider.notifier).toggle(),
            child: Container(
              height: 38,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
              alignment: Alignment.center,
              child: Text.rich(TextSpan(children: [
                TextSpan(text: '°C', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: units == UnitSystem.metric ? AppColors.primary : AppColors.inkDim)),
                const TextSpan(text: ' / ', style: TextStyle(color: AppColors.inkDim)),
                TextSpan(text: '°F', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: units == UnitSystem.imperial ? AppColors.primary : AppColors.inkDim)),
              ])),
            ),
          ),
        ],
      ),
    );
  }

  Widget _circleButton(IconData icon, VoidCallback onTap) => GestureDetector(
        onTap: onTap,
        child: Container(
          width: 38,
          height: 38,
          decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
          child: Icon(icon, size: 18, color: AppColors.inkSoft),
        ),
      );

  // Share the current conditions as plain text (native share sheet / Web Share).
  void _share(BuildContext context, Forecast fc) {
    final l = context.l10n;
    final lang = Localizations.localeOf(context).languageCode;
    final c = fc.current;
    final cond = localizedCondition(weatherKind(c.weatherCode), lang);
    final today = fc.daily.isNotEmpty ? fc.daily.first : null;
    final hl = today != null ? ' · ${fmtTemp(today.tempMax, units)} / ${fmtTemp(today.tempMin, units)}' : '';
    final text = '${place.name}: ${fmtTemp(c.temperature, units)} $cond$hl'
        ' · ${l.t('m.wind')} ${fmtSpeed(c.windSpeed, units)} ${speedUnit(units)}'
        '\nSKYCAST';
    SharePlus.instance.share(ShareParams(text: text));
  }
}

class _Favorites extends ConsumerWidget {
  const _Favorites();
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final recents = ref.watch(recentsProvider);
    if (recents.length < 2) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(padding: const EdgeInsetsDirectional.only(start: 4, bottom: 10), child: SectionLabel(context.l10n.t('sec.favorites'))),
        SizedBox(
          height: 70,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: recents.length,
            separatorBuilder: (_, _) => const SizedBox(width: 10),
            itemBuilder: (_, i) {
              final p = recents[i];
              return GlassCard(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                onTap: () => ref.read(selectedPlaceProvider.notifier).select(p),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Text(flagEmoji(p.countryCode), style: const TextStyle(fontSize: 22)),
                  const SizedBox(width: 10),
                  Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p.name, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.ink)),
                    FittedBox(fit: BoxFit.scaleDown, child: Text(p.country, style: const TextStyle(fontSize: 12, color: AppColors.inkDim))),
                  ]),
                ]),
              );
            },
          ),
        ),
      ],
    );
  }
}

class _OfflineBanner extends StatelessWidget {
  const _OfflineBanner();
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: AppColors.warning.withValues(alpha: 0.14),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.warning.withValues(alpha: 0.4)),
        ),
        child: Row(children: [
          const Icon(Icons.cloud_off_rounded, size: 16, color: AppColors.warning),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              context.l10n.t('lbl.offlineCached'),
              style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.warning),
            ),
          ),
        ]),
      );
}

class _Loading extends StatelessWidget {
  const _Loading();
  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
        children: const [
          Skeleton(height: 230),
          SizedBox(height: 14),
          Skeleton(height: 120),
          SizedBox(height: 14),
          Skeleton(height: 150),
          SizedBox(height: 14),
          Row(children: [Expanded(child: Skeleton(height: 190)), SizedBox(width: 14), Expanded(child: Skeleton(height: 190))]),
        ],
      );
}

class _ErrorView extends StatelessWidget {
  final VoidCallback onRetry;
  const _ErrorView({required this.onRetry});
  @override
  Widget build(BuildContext context) => Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.cloud_off_rounded, size: 44, color: AppColors.inkDim),
            const SizedBox(height: 12),
            Text(context.l10n.t('lbl.couldntLoad'), style: const TextStyle(color: AppColors.ink, fontSize: 16)),
            const SizedBox(height: 4),
            Text(context.l10n.t('lbl.checkConnection'), style: const TextStyle(color: AppColors.inkDim, fontSize: 13)),
            const SizedBox(height: 16),
            FilledButton(onPressed: onRetry, child: Text(context.l10n.t('lbl.retry'))),
          ],
        ),
      );
}
