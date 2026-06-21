import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/map_weather_fx.dart';
import '../../../core/widgets/weather_glyph.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../../shell/nav_provider.dart';
import '../data/world_cities.dart';

class _CityMark {
  final City city;
  final CurrentBrief brief;
  _CityMark(this.city, this.brief);
}

const _styles = [
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
];
const _styleIcons = [Icons.dark_mode_rounded, Icons.light_mode_rounded, Icons.satellite_alt_rounded];

class CitiesScreen extends ConsumerStatefulWidget {
  const CitiesScreen({super.key});
  @override
  ConsumerState<CitiesScreen> createState() => _CitiesScreenState();
}

class _CitiesScreenState extends ConsumerState<CitiesScreen> {
  final _map = MapController();
  int _style = 0;
  List<_CityMark> _marks = [];
  ({LatLng pt, CurrentBrief brief})? _tap;
  Timer? _debounce;
  int _seq = 0;

  Future<void> _refresh() async {
    final seq = ++_seq;
    final cities = ref.read(worldCitiesProvider).asData?.value;
    if (cities == null) return;
    final cam = _map.camera;
    final z = cam.zoom;
    final b = cam.visibleBounds;
    final floor = popFloor(z);
    final visible = cities
        .where((c) => c.pop >= floor &&
            c.lat <= b.north && c.lat >= b.south && c.lon <= b.east && c.lon >= b.west)
        .toList()
      ..sort((a, b) => b.pop.compareTo(a.pop));
    final cap = z >= 8 ? 48 : 36;
    final sel = visible.take(cap).toList();
    if (sel.isEmpty) {
      if (mounted && seq == _seq) setState(() => _marks = []);
      return;
    }
    try {
      final briefs = await ref.read(weatherRepositoryProvider).getCurrentBriefs(sel.map((c) => [c.lat, c.lon]).toList());
      if (!mounted || seq != _seq) return;
      final marks = <_CityMark>[];
      for (var i = 0; i < sel.length; i++) {
        final br = i < briefs.length ? briefs[i] : null;
        if (br != null) marks.add(_CityMark(sel[i], br));
      }
      setState(() => _marks = marks);
    } catch (_) {}
  }

  void _scheduleRefresh() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 450), _refresh);
  }

  Future<void> _tapPoint(LatLng pt) async {
    try {
      final br = await ref.read(weatherRepositoryProvider).getCurrentBrief(pt.latitude, pt.longitude);
      if (!mounted) return;
      setState(() => _tap = (pt: pt, brief: br));
    } catch (_) {}
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final place = ref.watch(selectedPlaceProvider);
    final citiesAsync = ref.watch(worldCitiesProvider);
    final fc = ref.watch(forecastProvider).asData?.value;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: citiesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (_, _) => Center(child: Text(l.t('lbl.couldntLoad'), style: const TextStyle(color: AppColors.inkDim))),
        data: (_) => Stack(
          children: [
            FlutterMap(
              mapController: _map,
              options: MapOptions(
                initialCenter: LatLng(place.latitude, place.longitude),
                initialZoom: 5,
                minZoom: 2,
                maxZoom: 12,
                backgroundColor: AppColors.background,
                onMapReady: _refresh,
                onTap: (_, pt) => _tapPoint(pt),
                onMapEvent: (e) {
                  if (e is MapEventMoveEnd || e is MapEventFlingAnimationEnd || e is MapEventDoubleTapZoomEnd) {
                    _scheduleRefresh();
                  }
                },
              ),
              children: [
                TileLayer(
                  urlTemplate: _styles[_style],
                  subdomains: _style == 2 ? const [] : const ['a', 'b', 'c', 'd'],
                  retinaMode: _style != 2,
                  userAgentPackageName: 'com.skycast.skycast_mobile',
                ),
                if (fc != null)
                  MapWeatherFx(kind: weatherKind(fc.current.weatherCode), isDay: fc.current.isDay),
                MarkerLayer(markers: [
                  for (final m in _marks)
                    Marker(
                      point: LatLng(m.city.lat, m.city.lon),
                      width: 92,
                      height: 30,
                      child: _pill(m, units),
                    ),
                ]),
              ],
            ),

            // Header
            SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: Row(
                  children: [
                    Text(l.t('title.cities'), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.ink)),
                    const Spacer(),
                    _roundBtn(Icons.my_location_rounded, () {
                      _map.move(LatLng(place.latitude, place.longitude), 7);
                      _scheduleRefresh();
                    }),
                  ],
                ),
              ),
            ),

            // Style selector
            PositionedDirectional(
              top: MediaQuery.of(context).padding.top + 54,
              start: 16,
              child: Container(
                padding: const EdgeInsets.all(5),
                decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.border)),
                child: Column(
                  children: List.generate(_styles.length, (i) {
                    final active = _style == i;
                    return GestureDetector(
                      onTap: () => setState(() => _style = i),
                      child: Container(
                        margin: const EdgeInsets.symmetric(vertical: 2),
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(color: active ? AppColors.primary.withValues(alpha: 0.2) : Colors.transparent, borderRadius: BorderRadius.circular(11)),
                        child: Icon(_styleIcons[i], size: 18, color: active ? AppColors.primary : AppColors.inkSoft),
                      ),
                    );
                  }),
                ),
              ),
            ),

            if (_tap != null) _tapCard(context, _tap!, units),
          ],
        ),
      ),
    );
  }

  Widget _pill(_CityMark m, UnitSystem units) {
    final accent = kindAccent(weatherKind(m.brief.weatherCode), isDay: m.brief.isDay);
    return GestureDetector(
      onTap: () {
        ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
              id: (m.city.lat * 1000 + m.city.lon).round(),
              name: m.city.name,
              latitude: m.city.lat,
              longitude: m.city.lon,
              country: m.city.cc,
              countryCode: m.city.cc,
              timezone: 'auto',
            ));
        ref.read(navIndexProvider.notifier).set(0);
      },
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
        decoration: BoxDecoration(
          color: AppColors.surface.withValues(alpha: 0.9),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: accent.withValues(alpha: 0.7)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            WeatherGlyph(code: m.brief.weatherCode, isDay: m.brief.isDay, size: 16),
            const SizedBox(width: 3),
            Text(fmtTemp(m.brief.temperature, units), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(width: 4),
            Flexible(child: Text(m.city.name, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 10, color: AppColors.inkSoft))),
          ],
        ),
      ),
    );
  }

  Widget _tapCard(BuildContext context, ({LatLng pt, CurrentBrief brief}) t, UnitSystem units) {
    final info = weatherInfo(t.brief.weatherCode);
    return Positioned(
      left: 16,
      right: 16,
      bottom: 24,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.surface.withValues(alpha: 0.95),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: AppColors.border),
        ),
        child: Row(
          children: [
            WeatherGlyph(code: t.brief.weatherCode, isDay: t.brief.isDay, size: 36, glow: true),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${fmtTemp(t.brief.temperature, units)} · ${info.short}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text('${t.pt.latitude.toStringAsFixed(2)}, ${t.pt.longitude.toStringAsFixed(2)} · '
                      '${fmtSpeed(t.brief.windSpeed, units)} ${speedUnit(units)} · ${t.brief.precipProbMax}%',
                      style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
                ],
              ),
            ),
            IconButton(onPressed: () => setState(() => _tap = null), icon: const Icon(Icons.close_rounded, color: AppColors.inkDim)),
          ],
        ),
      ),
    );
  }

  Widget _roundBtn(IconData icon, VoidCallback onTap) => GestureDetector(
        onTap: onTap,
        child: Container(
          width: 42,
          height: 42,
          decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(13), border: Border.all(color: AppColors.border)),
          child: Icon(icon, size: 19, color: AppColors.inkSoft),
        ),
      );
}
