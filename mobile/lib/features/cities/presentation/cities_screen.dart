import 'dart:async';
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/map_weather_fx.dart';
import '../../../core/widgets/weather_glyph.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../../shell/nav_provider.dart';
import '../data/world_cities.dart';

/// Below this zoom the map labels switch from cities to countries (web COUNTRY_ZOOM).
const _countryZoom = 5.2;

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
  ui.Image? _field;
  LatLngBounds? _fieldBounds;
  double _zoom = 5;
  ({LatLng pt, CurrentBrief brief})? _tap;
  Timer? _debounce;
  int _seq = 0;

  @override
  void initState() {
    super.initState();
    final s = ref.read(sharedPreferencesProvider).getInt('skycast.cities.style');
    if (s != null && s >= 0 && s < _styles.length) _style = s;
  }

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
      if (mounted && seq == _seq) setState(() { _marks = []; _field = null; _zoom = z; });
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
      final field = await _buildField(marks, b);
      if (!mounted || seq != _seq) return;
      setState(() {
        _marks = marks;
        _field = field;
        _fieldBounds = b;
        _zoom = z;
      });
    } catch (_) {}
  }

  // Smooth IDW temperature raster (low-res image, upscaled by the GPU) over the
  // visible bounds — the "modern temperature field" the web cities map renders.
  Future<ui.Image?> _buildField(List<_CityMark> marks, LatLngBounds b) async {
    if (marks.length < 3) return null;
    final pts = [for (final m in marks) (lat: m.city.lat, lon: m.city.lon, t: m.brief.temperature)];
    const gw = 72, gh = 72;
    final px = Uint8List(gw * gh * 4);
    for (var y = 0; y < gh; y++) {
      final lat = b.north + (b.south - b.north) * (y / (gh - 1));
      for (var x = 0; x < gw; x++) {
        final lon = b.west + (b.east - b.west) * (x / (gw - 1));
        final col = broadcastTempColor(_idwField(pts, lat, lon));
        final i = (y * gw + x) * 4;
        px[i] = (col.r * 255).round();
        px[i + 1] = (col.g * 255).round();
        px[i + 2] = (col.b * 255).round();
        px[i + 3] = 150; // ~0.59 alpha — see-through over the basemap
      }
    }
    final c = Completer<ui.Image>();
    ui.decodeImageFromPixels(px, gw, gh, ui.PixelFormat.rgba8888, c.complete);
    return c.future;
  }

  static double _idwField(List<({double lat, double lon, double t})> pts, double lat, double lon) {
    var ws = 0.0, ts = 0.0;
    for (final p in pts) {
      final dla = p.lat - lat, dlo = p.lon - lon;
      final d2 = dla * dla + dlo * dlo;
      if (d2 < 1e-6) return p.t;
      final w = 1 / d2;
      ws += w;
      ts += w * p.t;
    }
    return ws > 0 ? ts / ws : 0;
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

  void _select(City c) {
    ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
          id: (c.lat * 1000 + c.lon).round(),
          name: c.name,
          latitude: c.lat,
          longitude: c.lon,
          country: c.cc,
          countryCode: c.cc,
          timezone: 'auto',
        ));
    ref.read(navIndexProvider.notifier).set(0);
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
    final showCountries = _zoom < _countryZoom;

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
                if (_field != null && _fieldBounds != null)
                  _FieldLayer(_field!, _fieldBounds!),
                if (fc != null)
                  MapWeatherFx(kind: weatherKind(fc.current.weatherCode), isDay: fc.current.isDay),
                MarkerLayer(markers: showCountries ? _countryMarkers(units) : _cityMarkers(units)),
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
                      onTap: () {
                        setState(() => _style = i);
                        ref.read(sharedPreferencesProvider).setInt('skycast.cities.style', i);
                      },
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

  List<Marker> _cityMarkers(UnitSystem units) => [
        for (final m in _marks)
          Marker(point: LatLng(m.city.lat, m.city.lon), width: 92, height: 30, child: _pill(m, units)),
      ];

  // Zoomed out: one label per country (its largest visible city), flag + temp.
  List<Marker> _countryMarkers(UnitSystem units) {
    final byCc = <String, _CityMark>{};
    for (final m in _marks) {
      final ex = byCc[m.city.cc];
      if (ex == null || m.city.pop > ex.city.pop) byCc[m.city.cc] = m;
    }
    return [
      for (final m in byCc.values)
        Marker(point: LatLng(m.city.lat, m.city.lon), width: 78, height: 30, child: _countryPill(m, units)),
    ];
  }

  Widget _pill(_CityMark m, UnitSystem units) {
    final accent = kindAccent(weatherKind(m.brief.weatherCode), isDay: m.brief.isDay);
    return GestureDetector(
      onTap: () => _select(m.city),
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

  Widget _countryPill(_CityMark m, UnitSystem units) {
    return GestureDetector(
      onTap: () => _select(m.city),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
        decoration: BoxDecoration(
          color: AppColors.surface.withValues(alpha: 0.92),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: AppColors.borderStrong),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(flagEmoji(m.city.cc), style: const TextStyle(fontSize: 15)),
            const SizedBox(width: 4),
            Text(fmtTemp(m.brief.temperature, units), style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.ink)),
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

/// Draws the cached temperature-field image, reprojected to the live map camera.
/// Web Mercator maps longitude linearly but latitude non-linearly, so the image
/// is drawn in horizontal strips — each strip's source band mapped to its own
/// projected screen band — to keep the field aligned at any zoom/latitude.
class _FieldLayer extends StatelessWidget {
  final ui.Image image;
  final LatLngBounds bounds;
  const _FieldLayer(this.image, this.bounds);

  @override
  Widget build(BuildContext context) {
    final cam = MapCamera.of(context);
    const strips = 24;
    final left = cam.latLngToScreenOffset(LatLng(bounds.north, bounds.west)).dx;
    final right = cam.latLngToScreenOffset(LatLng(bounds.north, bounds.east)).dx;
    final imgH = image.height.toDouble(), imgW = image.width.toDouble();
    final segs = <(Rect, Rect)>[];
    for (var i = 0; i < strips; i++) {
      final latT = bounds.north + (bounds.south - bounds.north) * (i / strips);
      final latB = bounds.north + (bounds.south - bounds.north) * ((i + 1) / strips);
      final yT = cam.latLngToScreenOffset(LatLng(latT, bounds.west)).dy;
      final yB = cam.latLngToScreenOffset(LatLng(latB, bounds.west)).dy;
      segs.add((
        Rect.fromLTRB(0, imgH * (i / strips), imgW, imgH * ((i + 1) / strips)),
        Rect.fromLTRB(left, yT, right, yB),
      ));
    }
    return IgnorePointer(child: CustomPaint(size: Size.infinite, painter: _FieldPainter(image, segs)));
  }
}

class _FieldPainter extends CustomPainter {
  final ui.Image image;
  final List<(Rect, Rect)> segs;
  _FieldPainter(this.image, this.segs);

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..filterQuality = FilterQuality.high;
    for (final (src, dst) in segs) {
      canvas.drawImageRect(image, src, dst, paint);
    }
  }

  @override
  bool shouldRepaint(_FieldPainter old) => old.image != image || old.segs != segs;
}
