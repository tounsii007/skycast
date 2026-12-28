import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/config/app_config.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/saved_data_banner.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../ai/domain/copilot_engine.dart';
import '../../severe/domain/alerts.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../weather/presentation/widgets/city_search_sheet.dart';
import '../../weather/presentation/widgets/controlled_forecast_panel.dart';
import '../../weather/presentation/providers/controlled_weather_provider.dart';
import '../../../core/utils/geo.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/select_chip.dart';
import '../../cities/data/world_cities.dart';
import 'widgets/current_hero.dart';
import 'widgets/forecast_sections.dart';
import 'widgets/insight_cards.dart';
import 'widgets/metric_tiles.dart';
import 'widgets/nowcast_card.dart';
import 'widgets/next_hours_card.dart';
import '../../ai/presentation/widgets/recommendations_panel.dart';
import '../../feedback/presentation/forecast_feedback_card.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    if (AppConfig.controlledWeather) {
      return Scaffold(
        body: SafeArea(
          bottom: false,
          child: Column(children: [
            _TopBar(place: place, units: units),
            Expanded(child: RefreshIndicator(
              onRefresh: () async { await ref.refresh(controlledWeatherProvider.future); },
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
                children: const [ControlledForecastPanel(), SizedBox(height: 14), _Favorites(), _NearbyCities()],
              ),
            )),
          ]),
        ),
      );
    }
    final forecastAsync = ref.watch(forecastProvider);
    final airAsync = ref.watch(airQualityProvider);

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
                  error: (e, _) => ErrorRetry(
                    subtitle: context.l10n.t('lbl.checkConnection'),
                    onRetry: () => ref.invalidate(forecastProvider),
                  ),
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
                          const SavedDataBanner(tag: forecastTag),
                          CurrentHero(forecast: f, place: place, units: units),
                          const SizedBox(height: 14),
                          HourlyStrip(forecast: f, units: units),
                          const SizedBox(height: 14),
                          if (f.nowcast.isNotEmpty) ...[
                            NowcastCard(forecast: f, units: units),
                            const SizedBox(height: 14),
                          ],
                          AiSummaryCard(ctx: ctx),
                          const SizedBox(height: 14),
                          // Outdoor suitability score /100 + hourly strip + best window
                          // (mirrors the web dashboard's CopilotRecommendations).
                          CopilotRecommendations(ctx: ctx),
                          const SizedBox(height: 14),
                          AlertsPreview(alerts: alerts),
                          const SizedBox(height: 14),
                          AqiUvRow(forecast: f, air: air),
                          const SizedBox(height: 14),
                          if (air != null && air.pollen.values.any((v) => v.isFinite && v > 0)) ...[
                            PollenMiniCard(air: air),
                            const SizedBox(height: 14),
                          ],
                          MetricTiles(forecast: f, units: units),
                          const SizedBox(height: 14),
                          NextHoursCard(forecast: f, units: units),
                          const SizedBox(height: 14),
                          SunriseCard(forecast: f),
                          const SizedBox(height: 14),
                          DailyForecast(forecast: f, units: units),
                          const SizedBox(height: 14),
                          ForecastFeedbackCard(
                            lat: place.latitude,
                            lon: place.longitude,
                            countryCode: place.countryCode,
                            placeName: place.name,
                          ),
                          const SizedBox(height: 14),
                          const _Favorites(),
                          const _NearbyCities(),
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
    final fc = AppConfig.controlledWeather ? null : ref.watch(forecastProvider).asData?.value;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
      child: Row(
        children: [
          // The most-tapped control in the app, and it had no button role and no
          // minimum height: a screen reader read the place name as a caption.
          // Flexible on the OUTSIDE: the inner Row shrink-wraps, and a flex child in
          // an unbounded Row cannot be laid out — so the width has to come from here.
          Flexible(
            child: Semantics(
            button: true,
            label: '${context.l10n.t('act.search')}: ${place.name}',
            excludeSemantics: true,
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => showCitySearch(context),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 11),
                  child: Row(children: [
                    Icon(Icons.location_on_rounded, size: 18, color: AppColors.primary),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(place.name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                    ),
                    Icon(Icons.expand_more_rounded, size: 18, color: AppColors.inkSoft),
                  ]),
                ),
              ),
            ),
          ),
          ),
          const Spacer(),
          if (fc != null) ...[
            IconAction(Icons.ios_share_rounded,
                outlined: true, label: context.l10n.t('act.share'), onTap: () => _share(context, fc)),
          ],
          IconAction(Icons.search_rounded,
              outlined: true, label: context.l10n.t('act.search'), onTap: () => showCitySearch(context)),
          // A button with no button role and a 38 px target. The label says which
          // unit is active; the role and the size were missing.
          Semantics(
            button: true,
            label: context.l10n.t('set.units'),
            value: units == UnitSystem.metric ? '°C' : '°F',
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => ref.read(unitsProvider.notifier).toggle(),
                child: Container(
                  height: 44,
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
                  alignment: Alignment.center,
                  child: Text.rich(TextSpan(children: [
                    TextSpan(text: '°C', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: units == UnitSystem.metric ? AppColors.primary : AppColors.inkDim)),
                    TextSpan(text: ' / ', style: TextStyle(color: AppColors.inkDim)),
                    TextSpan(text: '°F', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: units == UnitSystem.imperial ? AppColors.primary : AppColors.inkDim)),
                  ])),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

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
        '\nWEATHERVIO';
    SharePlus.instance.share(ShareParams(text: text));
  }
}

class _Favorites extends ConsumerWidget {
  const _Favorites();
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // The heading said "Favourite locations" and the row underneath was the search
    // HISTORY — two stores the app keeps apart on purpose (weather_providers.dart:122
    // "persisted separately from the auto-populated search history"). A hand-starred
    // place is worth showing on its own, so the favourites row starts at one; the
    // history needs a second entry before it is a list rather than a repeat of the
    // place already on screen, and it is labelled as what it is.
    final favorites = ref.watch(favoritesProvider);
    final recents = ref.watch(recentsProvider);
    final starred = favorites.isNotEmpty;
    final places = starred ? favorites : recents;
    if (places.isEmpty || (!starred && places.length < 2)) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SectionHeading(
          context.l10n.t(starred ? 'sec.favorites' : 'set.savedLocations'),
          top: 0,
        ),
        SizedBox(
          height: 70,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: places.length,
            separatorBuilder: (_, _) => const SizedBox(width: 10),
            itemBuilder: (_, i) {
              final p = places[i];
              return GlassCard(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                onTap: () => ref.read(selectedPlaceProvider.notifier).select(p),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Text(flagEmoji(p.countryCode), style: const TextStyle(fontSize: 22)),
                  const SizedBox(width: 10),
                  Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p.name, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.ink)),
                    FittedBox(fit: BoxFit.scaleDown, child: Text(p.country, style: TextStyle(fontSize: 12, color: AppColors.inkDim))),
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

/// "Cities nearby" strip — tappable chips for cities within [_radiusKm] that
/// switch the live location (mirrors the web dashboard). Reads the shared
/// world-cities asset lazily via [worldCitiesProvider]; renders nothing until
/// it's loaded, so it never blocks the home first paint.
class _NearbyCities extends ConsumerWidget {
  const _NearbyCities();

  static const _radiusKm = 70.0;
  static const _max = 12;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final place = ref.watch(selectedPlaceProvider);
    final cities = ref.watch(worldCitiesProvider).asData?.value;
    if (cities == null) return const SizedBox.shrink();

    final near = _nearby(cities, place.latitude, place.longitude);
    if (near.isEmpty) return const SizedBox.shrink();

    return Padding(
      padding: const EdgeInsets.only(top: 14),
      child: GlassCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CardHeading(context.l10n.t('sec.nearbyCities')),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final c in near)
                  _NearbyChip(
                    label: c.name,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
                            id: (c.lat * 1000 + c.lon).round(),
                            name: c.name,
                            latitude: c.lat,
                            longitude: c.lon,
                            country: '',
                            countryCode: c.cc,
                            timezone: 'auto',
                          ));
                    },
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  /// Closest [_max] cities within [_radiusKm] (excluding the current spot).
  List<City> _nearby(List<City> all, double lat, double lon) {
    final hits = <({City city, double km})>[];
    for (final c in all) {
      final km = haversineKm(lat, lon, c.lat, c.lon);
      if (km > 0.5 && km <= _radiusKm) hits.add((city: c, km: km));
    }
    hits.sort((a, b) => a.km.compareTo(b.km));
    return [for (final h in hits.take(_max)) h.city];
  }
}

class _NearbyChip extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  const _NearbyChip({required this.label, required this.onTap});

  @override
  // Was the same chip written a third way: radius 20 against 10 and 14, padding
  // 12/7 against 11/8 and 14/11, and a ~30 px target under the app's own 40-px floor.
  Widget build(BuildContext context) => SelectChip.action(
        label: label,
        icon: Icons.place_outlined,
        onTap: onTap,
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

