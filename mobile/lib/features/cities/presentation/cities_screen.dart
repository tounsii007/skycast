import 'dart:async';
import 'dart:ui' as ui;
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:latlong2/latlong.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/map_weather_fx.dart';
import '../../../core/widgets/weather_glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../../shell/nav_provider.dart';
import '../../radar/data/radar_api.dart';
import '../../radar/data/radar_coverage.dart';
import '../../radar/data/radar_providers.dart';
import '../data/world_cities.dart';
import '../domain/map_field.dart';
import '../domain/isotherms.dart';

/// Below this zoom the map labels switch from cities to countries (web COUNTRY_ZOOM).
const _countryZoom = 5.2;

/// Weather overlay axis — orthogonal to the basemap style (mirrors the web
/// unified WeatherMap: none / precip (national radars) / clouds / temp / wind).
enum MapOverlay { none, precip, clouds, temp, wind }

extension on MapOverlay {
  /// Sampled IDW fields over the visible cities. Clouds is a cloud-cover field like on the
  /// web map — the former satellite imagery came from a non-commercial source.
  bool get isField => this == MapOverlay.temp || this == MapOverlay.wind || this == MapOverlay.clouds;
  String get labelKey => switch (this) {
        MapOverlay.none => 'map.overlayNone',
        MapOverlay.precip => 'map.layerPrecip',
        MapOverlay.clouds => 'map.layerClouds',
        MapOverlay.temp => 'map.layerTemp',
        MapOverlay.wind => 'map.layerWind',
      };
  IconData get icon => switch (this) {
        MapOverlay.none => Icons.layers_clear_rounded,
        MapOverlay.precip => Icons.water_drop_rounded,
        MapOverlay.clouds => Icons.cloud_rounded,
        MapOverlay.temp => Icons.thermostat_rounded,
        MapOverlay.wind => Icons.air_rounded,
      };
}

const _cartoDarkLabels = 'https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png';
const _cartoLightLabels = 'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png';

/// One basemap style = a base raster + an optional separate labels raster (kept
/// readable over a vivid overlay). Order mirrors the web BASEMAP_LIST; index 0
/// (satellite) is the default. Mobile talks to the upstreams directly (no CORS),
/// so these are the real Esri / CARTO / NASA-GIBS tile URLs.
class _Basemap {
  final String labelKey;
  final IconData icon;
  final String url;
  final List<String> sub;
  final bool retina;
  final String? labels;
  final int maxNativeZoom;
  final bool live; // livesat: inject yesterday's date into {date}
  const _Basemap(this.labelKey, this.icon, this.url,
      {this.sub = const ['a', 'b', 'c', 'd'], this.retina = true, this.labels, this.maxNativeZoom = 19, this.live = false});
}

const _basemaps = <_Basemap>[
  _Basemap('map.layerSatellite', Icons.satellite_alt_rounded,
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      sub: [], retina: false, labels: _cartoDarkLabels),
  _Basemap('map.styleDark', Icons.dark_mode_rounded,
      'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
      labels: _cartoDarkLabels, maxNativeZoom: 20),
  _Basemap('map.styleLight', Icons.light_mode_rounded,
      'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png',
      labels: _cartoLightLabels, maxNativeZoom: 20),
  _Basemap('map.styleStreets', Icons.map_rounded,
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      sub: [], retina: false),
  _Basemap('map.styleTerrain', Icons.terrain_rounded,
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      sub: [], retina: false),
  _Basemap('map.styleOcean', Icons.water_rounded,
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      sub: [], retina: false, labels: _cartoDarkLabels, maxNativeZoom: 13),
  _Basemap('map.styleNatGeo', Icons.public_rounded,
      'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}',
      sub: [], retina: false, maxNativeZoom: 16),
  _Basemap('map.styleLiveSat', Icons.brightness_5_rounded,
      'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/{date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
      sub: [], retina: false, labels: _cartoDarkLabels, maxNativeZoom: 9, live: true),
];

class _CityMark {
  final City city;
  final CurrentBrief brief;
  _CityMark(this.city, this.brief);
}

/// The unified weather map — the mobile counterpart of the web `/map` route,
/// which merged the former radar + cities views into ONE map with two orthogonal
/// axes: basemap STYLE × weather OVERLAY. Kept the `CitiesScreen` name so the
/// existing nav + profile entry points stay valid.
class CitiesScreen extends ConsumerStatefulWidget {
  const CitiesScreen({super.key});
  @override
  ConsumerState<CitiesScreen> createState() => _CitiesScreenState();
}

class _CitiesScreenState extends ConsumerState<CitiesScreen> {
  final _map = MapController();
  int _style = 0;
  MapOverlay _overlay = MapOverlay.precip;
  List<_CityMark> _marks = [];
  ui.Image? _field;
  List<IsothermSeg> _isotherms = const []; // equal-temperature contour lines (temp overlay)
  String? _fieldKey; // memo: skip rebuilding the field when nothing changed
  LatLngBounds? _fieldBounds;
  double _zoom = 5;
  ({LatLng pt, CurrentBrief brief})? _tap;
  Timer? _debounce;
  int _seq = 0;

  // Licence-safe national radars (DWD, NOAA/NWS MRMS, ECCC/MSC, FMI) on one shared timeline.
  List<RadarSlot>? _radar;
  bool _radarLoading = false;
  int _frame = 0;
  bool _playing = true;
  Timer? _radarTimer;

  @override
  void initState() {
    super.initState();
    final prefs = ref.read(sharedPreferencesProvider);
    final s = prefs.getInt('skycast.map.style');
    if (s != null && s >= 0 && s < _basemaps.length) _style = s;
    final o = prefs.getInt('skycast.map.overlay');
    if (o != null && o >= 0 && o < MapOverlay.values.length) _overlay = MapOverlay.values[o];
    // Lazy: only fetch the radar frame lists when the precip overlay is active —
    // saves four round-trips + a timer for users who open the map on another overlay.
    if (_overlay == MapOverlay.precip) _loadRadar();
  }

  Future<void> _loadRadar() async {
    if (_radarLoading) return;
    _radarLoading = true;
    try {
      final slots = await RadarApi(ref.read(dioClientProvider)).timeline();
      if (!mounted) return;
      setState(() {
        _radar = slots;
        // Observed frames only (no nowcast), so the loop starts on the newest observation.
        _frame = slots.isEmpty ? 0 : slots.length - 1;
      });
      _manageTimer();
    } catch (e, st) {
      logError('cities', e, st);
    } finally {
      _radarLoading = false;
    }
  }

  // Radar animation speed multiplier (1× / 2× / 4×).
  int _speed = 1;

  void _manageTimer() {
    _radarTimer?.cancel();
    if (_overlay != MapOverlay.precip) return;
    _radarTimer = Timer.periodic(Duration(milliseconds: (800 / _speed).round()), (_) {
      final slots = _radar;
      if (!_playing || slots == null || slots.isEmpty || _overlay != MapOverlay.precip) return;
      setState(() => _frame = (_frame + 1) % slots.length);
    });
  }

  void _cycleSpeed() {
    HapticFeedback.selectionClick();
    setState(() => _speed = _speed >= 4 ? 1 : _speed * 2);
    _manageTimer(); // re-arm the timer at the new interval
  }

  void _setOverlay(MapOverlay o) {
    HapticFeedback.selectionClick();
    setState(() => _overlay = o);
    ref.read(sharedPreferencesProvider).setInt('skycast.map.overlay', o.index);
    if (o.isField) {
      _rebuildField();
    } else {
      setState(() => _field = null);
    }
    // Fetch the radar frame lists on first switch to the precip overlay.
    if (o == MapOverlay.precip && _radar == null) _loadRadar();
    _manageTimer();
  }

  Future<void> _refresh() async {
    final seq = ++_seq;
    final cities = ref.read(worldCitiesProvider).asData?.value;
    if (cities == null) return;
    final cam = _map.camera;
    final z = cam.zoom;
    final b = cam.visibleBounds;
    _updateRadarInView(cam.center, b);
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
      ui.Image? field;
      if (_overlay.isField) {
        final key = _fieldKeyOf(marks, b);
        // Reuse the cached field image when nothing affecting it changed —
        // avoids a redundant IDW pass + GPU decode on a no-op settle.
        field = (key == _fieldKey && _field != null) ? _field : await _buildField(marks, b, _overlay);
        _fieldKey = key;
      } else {
        _fieldKey = null;
      }
      if (!mounted || seq != _seq) return;
      setState(() {
        _marks = marks;
        _field = field;
        _isotherms = _computeIsotherms(marks, b, _overlay);
        _fieldBounds = b;
        _zoom = z;
      });
    } catch (e, st) {
      logError('cities', e, st);
    }
  }

  // Rebuild the field overlay from the marks already in hand (no re-fetch) — used
  // when the user flips to temp/wind without panning.
  Future<void> _rebuildField() async {
    final b = _fieldBounds;
    if (_marks.length < 3 || b == null) {
      _refresh();
      return;
    }
    final f = await _buildField(_marks, b, _overlay);
    if (mounted) {
      setState(() {
        _field = f;
        _isotherms = _computeIsotherms(_marks, b, _overlay);
        _fieldKey = _fieldKeyOf(_marks, b);
      });
    }
  }

  // Cache key for the field image: overlay + rounded bounds + a cheap signature
  // of the marks' values, so a settle that produces the same field is skipped.
  String _fieldKeyOf(List<_CityMark> ms, LatLngBounds b) {
    var sig = 0;
    for (final m in ms) {
      sig = sig * 31 + m.brief.temperature.round() + m.brief.windSpeed.round() * 7 + m.brief.cloudCover * 13;
    }
    return '${_overlay.index}|${b.north.toStringAsFixed(2)}/${b.south.toStringAsFixed(2)}'
        '/${b.west.toStringAsFixed(2)}/${b.east.toStringAsFixed(2)}|${ms.length}|$sig';
  }

  // Smooth IDW raster (low-res image, upscaled by the GPU) over the visible
  // bounds — temperature or wind depending on the active field overlay.
  Future<ui.Image?> _buildField(List<_CityMark> marks, LatLngBounds b, MapOverlay ov) async {
    if (marks.length < 3) return null;
    double valOf(_CityMark m) => switch (ov) {
          MapOverlay.wind => m.brief.windSpeed,
          MapOverlay.clouds => m.brief.cloudCover.toDouble(),
          _ => m.brief.temperature,
        };
    Color colOf(double v) => switch (ov) {
          MapOverlay.wind => windColor(v),
          MapOverlay.clouds => cloudColor(v),
          _ => broadcastTempColor(v),
        };
    final pts = [for (final m in marks) (lat: m.city.lat, lon: m.city.lon, t: valOf(m))];
    const gw = 56, gh = 56;
    final px = buildFieldPixels(
      pts: pts,
      north: b.north,
      south: b.south,
      west: b.west,
      east: b.east,
      colorFor: colOf,
      gw: gw,
      gh: gh,
    );
    final c = Completer<ui.Image>();
    ui.decodeImageFromPixels(px, gw, gh, ui.PixelFormat.rgba8888, c.complete);
    return c.future;
  }

  // Isotherm contour lines for the temperature overlay (empty otherwise). Built
  // once per settle from the marks in hand; the map layer only reprojects them.
  List<IsothermSeg> _computeIsotherms(List<_CityMark> marks, LatLngBounds b, MapOverlay ov) {
    if (ov != MapOverlay.temp || marks.length < 3) return const [];
    final pts = [for (final m in marks) (lat: m.city.lat, lon: m.city.lon, t: m.brief.temperature)];
    return buildIsotherms(pts, north: b.north, south: b.south, west: b.west, east: b.east);
  }

  // The composite whose legend the precip overlay shows (web radarProviderInView), and every
  // composite whose box reaches into the view — each of those owes its source note.
  RadarProviderId? _radarInView;
  Set<RadarProviderId> _radarBoxesInView = const {};

  static LatLngBounds _radarBounds(RadarProviderId id) {
    final (w, s, e, n) = radarProviders[id]!.bounds;
    return LatLngBounds(LatLng(s, w), LatLng(n, e));
  }

  /// Source notes of the composites painted in [slot] that reach into the view, or null.
  String? _radarSources(RadarSlot slot, String lang) {
    final notes = [
      for (final id in RadarProviderId.values)
        if (_radarBoxesInView.contains(id) && slot.frames.containsKey(id)) radarAttribution(id, lang),
    ];
    return notes.isEmpty ? null : notes.join(' · ');
  }

  void _updateRadarInView(LatLng c, LatLngBounds b) {
    final id = radarProviderInView(
      (lat: c.latitude, lon: c.longitude),
      (west: b.west, south: b.south, east: b.east, north: b.north),
      radarProviderFor,
    );
    final boxes = {
      for (final p in radarProviders.values)
        if (p.bounds.$1 < b.east && p.bounds.$3 > b.west && p.bounds.$2 < b.north && p.bounds.$4 > b.south) p.id,
    };
    final same = boxes.length == _radarBoxesInView.length && boxes.containsAll(_radarBoxesInView);
    if ((id != _radarInView || !same) && mounted) {
      setState(() {
        _radarInView = id;
        _radarBoxesInView = boxes;
      });
    }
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
    } catch (e, st) {
      logError('cities', e, st);
    }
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

  String _liveUrl(String tmpl) {
    final d = DateTime.now().toUtc().subtract(const Duration(days: 1));
    final date = '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
    return tmpl.replaceAll('{date}', date);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _radarTimer?.cancel();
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
    final bm = _basemaps[_style];
    final pad = MediaQuery.of(context).padding;
    final slots = _radar ?? const <RadarSlot>[];
    final activeSlot = slots.isEmpty ? null : slots[_frame.clamp(0, slots.length - 1)];
    final radarOn = _overlay == MapOverlay.precip && activeSlot != null;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: citiesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, st) {
          logError('cities', e, st);
          return ErrorRetry(onRetry: () => ref.invalidate(worldCitiesProvider));
        },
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
                // Base raster.
                TileLayer(
                  key: ValueKey('base-$_style'),
                  urlTemplate: bm.live ? _liveUrl(bm.url) : bm.url,
                  subdomains: bm.sub,
                  retinaMode: bm.retina,
                  maxNativeZoom: bm.maxNativeZoom,
                  userAgentPackageName: 'com.weathervio.weathervio_mobile',
                ),
                // Separate labels raster (kept above the base, below overlays).
                if (bm.labels != null)
                  TileLayer(
                    key: ValueKey('labels-$_style'),
                    urlTemplate: bm.labels!,
                    subdomains: const ['a', 'b', 'c', 'd'],
                    retinaMode: true,
                    tileDisplay: const TileDisplay.fadeIn(),
                    userAgentPackageName: 'com.weathervio.weathervio_mobile',
                  ),
                // Precip overlay: one layer per national radar in the active slot, fenced to its
                // composite box and native depth (the proxy refuses anything else).
                if (_overlay == MapOverlay.precip && activeSlot != null)
                  for (final f in activeSlot.frames.values)
                    TileLayer(
                      key: ValueKey('radar-${f.provider.name}-${f.time}'),
                      urlTemplate: RadarApi.tileTemplate(f),
                      minNativeZoom: radarMinZoom,
                      maxNativeZoom: radarProviders[f.provider]!.maxZoom,
                      tileBounds: _radarBounds(f.provider),
                      tileDisplay: const TileDisplay.fadeIn(),
                      userAgentPackageName: 'com.weathervio.weathervio_mobile',
                    ),
                // Field overlay (temp / wind / clouds IDW raster).
                if (_overlay.isField && _field != null && _fieldBounds != null)
                  _FieldLayer(_field!, _fieldBounds!),
                // Isotherm contour lines on top of the temperature raster.
                if (_overlay == MapOverlay.temp && _isotherms.isNotEmpty)
                  _IsothermLayer(_isotherms, units),
                // Ambient weather animation — only in the calm "none" overlay, so
                // it never competes with radar / satellite / field overlays.
                if (_overlay == MapOverlay.none && fc != null)
                  RepaintBoundary(child: MapWeatherFx(kind: weatherKind(fc.current.weatherCode), isDay: fc.current.isDay)),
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
                    Expanded(
                      child: Text(l.t('page.mapTitle'),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.ink)),
                    ),
                    _roundBtn(Icons.my_location_rounded, l.t('lbl.useMyLocation'), () {
                      _map.move(LatLng(place.latitude, place.longitude), 7);
                      _scheduleRefresh();
                    }),
                  ],
                ),
              ),
            ),

            // Overlay selector (top-start)
            PositionedDirectional(
              top: pad.top + 54,
              start: 16,
              child: _OverlaySelector(overlay: _overlay, onChange: _setOverlay),
            ),

            // Legend (top-end) — for weather overlays
            if (_overlay != MapOverlay.none)
              PositionedDirectional(
                top: pad.top + 54,
                end: 16,
                child: _legend(l, units),
              ),

            // Radar timeline (precip)
            if (_overlay == MapOverlay.precip && activeSlot != null)
              Positioned(
                left: 16,
                right: 16,
                bottom: 162,
                child: _Timeline(
                  playing: _playing,
                  frame: _frame.clamp(0, slots.length - 1),
                  count: slots.length,
                  label: DateFormat.jm().format(DateTime.fromMillisecondsSinceEpoch(activeSlot.time)),
                  source: _radarSources(activeSlot, l.code),
                  speed: _speed,
                  onPlay: () => setState(() => _playing = !_playing),
                  onSpeed: _cycleSpeed,
                  onSeek: (v) => setState(() { _playing = false; _frame = v; }),
                ),
              ),

            // Basemap style row (bottom)
            Positioned(
              left: 0,
              right: 0,
              bottom: 90,
              child: _BasemapRow(
                index: _style,
                onChange: (i) {
                  HapticFeedback.selectionClick();
                  setState(() => _style = i);
                  ref.read(sharedPreferencesProvider).setInt('skycast.map.style', i);
                },
              ),
            ),

            // Point inspector
            if (_tap != null)
              Positioned(
                left: 16,
                right: 16,
                bottom: radarOn ? 250 : 162,
                child: _tapCard(context, _tap!, units),
              ),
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
          boxShadow: const [BoxShadow(color: Color(0x33020610), blurRadius: 8, offset: Offset(0, 3))],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            WeatherGlyph(code: m.brief.weatherCode, isDay: m.brief.isDay, size: 16),
            const SizedBox(width: 3),
            Text(fmtTemp(m.brief.temperature, units), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(width: 4),
            Flexible(child: Text(m.city.name, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 10, color: AppColors.inkSoft))),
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
          boxShadow: const [BoxShadow(color: Color(0x33020610), blurRadius: 8, offset: Offset(0, 3))],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(flagEmoji(m.city.cc), style: const TextStyle(fontSize: 15)),
            const SizedBox(width: 4),
            Text(fmtTemp(m.brief.temperature, units), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.ink)),
          ],
        ),
      ),
    );
  }

  Widget _legend(AppLocalizations l, UnitSystem units) {
    final (String title, List<Color> colors, List<String> ticks) = switch (_overlay) {
      MapOverlay.temp => (
          l.t('map.layerTemp'),
          [for (final c in const [-12.0, -4.0, 4.0, 12.0, 20.0, 28.0, 36.0]) broadcastTempColor(c)],
          [fmtTemp(-10, units), fmtTemp(15, units), fmtTemp(38, units)],
        ),
      MapOverlay.wind => (
          l.t('map.legWind'),
          [windColor(0), windColor(20), windColor(40), windColor(60)],
          [fmtSpeed(0, units), fmtSpeed(30, units), fmtSpeed(60, units)],
        ),
      // Only where a national radar is on screen, in that service's own colour scale.
      MapOverlay.precip => switch (_radarInView) {
          null => ('', <Color>[], <String>[]),
          final id => (
              '${l.t('map.legPrecip')} · ${radarProviders[id]!.legendUnit}',
              radarProviders[id]!.legend,
              [radarProviders[id]!.legendTicks.first, radarProviders[id]!.legendTicks.last]
                  .map((v) => NumberFormat.decimalPattern(l.code).format(v))
                  .toList(),
            ),
        },
      MapOverlay.clouds => (
          l.t('map.legClouds'),
          const [Color(0xFF0B1020), Color(0xFF3A4A6A), Color(0xFF8AA0C0), Color(0xFFE2ECFF)],
          const ['0%', '100%'],
        ),
      MapOverlay.none => ('', <Color>[], <String>[]),
    };
    if (title.isEmpty) return const SizedBox.shrink();
    return _GlassPanel(
      radius: 14,
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      child: SizedBox(
        width: 112,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(height: 6),
            // Pinned LTR so the colour ramp + ticks never desync in RTL.
            Directionality(
              textDirection: TextDirection.ltr,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Container(
                    height: 8,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(4),
                      gradient: LinearGradient(colors: colors),
                    ),
                  ),
                  const SizedBox(height: 3),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [for (final t in ticks) Text(t, style: TextStyle(fontSize: 10, color: AppColors.inkDim))],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _tapCard(BuildContext context, ({LatLng pt, CurrentBrief brief}) t, UnitSystem units) {
    final info = weatherInfo(t.brief.weatherCode);
    // One-shot fade+slide entrance keyed by the tapped point, so it animates
    // once per new tap but survives the rebuilds a pan triggers.
    return TweenAnimationBuilder<double>(
      key: ValueKey('${t.pt.latitude},${t.pt.longitude}'),
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 260),
      curve: Curves.easeOutCubic,
      builder: (context, v, child) => Opacity(
        opacity: v.clamp(0, 1),
        child: Transform.translate(offset: Offset(0, (1 - v) * 12), child: child),
      ),
      child: _GlassPanel(
        radius: 18,
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            WeatherGlyph(code: t.brief.weatherCode, isDay: t.brief.isDay, size: 36, glow: true),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${fmtTemp(t.brief.temperature, units)} · ${info.short}', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text('${t.pt.latitude.toStringAsFixed(2)}, ${t.pt.longitude.toStringAsFixed(2)} · '
                      '${fmtSpeed(t.brief.windSpeed, units)} ${speedUnit(units)} · ${t.brief.precipProbMax}%',
                      style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
                ],
              ),
            ),
            IconButton(tooltip: MaterialLocalizations.of(context).closeButtonTooltip, onPressed: () => setState(() => _tap = null), icon: Icon(Icons.close_rounded, color: AppColors.inkDim)),
          ],
        ),
      ),
    );
  }

  // A GestureDetector around a panel gives no ripple, no tooltip and no button role —
  // and a control whose only label is a picture cannot be operated by a screen reader
  // at all. The 42 px box grows to the platform minimum inside the target.
  Widget _roundBtn(IconData icon, String label, VoidCallback onTap) => Semantics(
        button: true,
        label: label,
        child: Tooltip(
          message: label,
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              borderRadius: BorderRadius.circular(13),
              onTap: onTap,
              child: _GlassPanel(
                radius: 13,
                child: SizedBox(
                  width: 44,
                  height: 44,
                  child: Center(child: Icon(icon, size: 19, color: AppColors.inkSoft)),
                ),
              ),
            ),
          ),
        ),
      );
}

/// Vertical overlay-axis switcher (none / precip / clouds / temp / wind).
class _OverlaySelector extends StatelessWidget {
  final MapOverlay overlay;
  final ValueChanged<MapOverlay> onChange;
  const _OverlaySelector({required this.overlay, required this.onChange});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return _GlassPanel(
      radius: 16,
      padding: const EdgeInsets.all(5),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: MapOverlay.values.map((o) {
          final active = overlay == o;
          // Five icons with a tooltip and nothing else: a screen reader got no name,
          // no "one of five", and no idea which one was on.
          return Semantics(
            inMutuallyExclusiveGroup: true,
            selected: active,
            button: true,
            label: l.t(o.labelKey),
            excludeSemantics: true,
            child: Tooltip(
              message: l.t(o.labelKey),
              child: Material(
                color: Colors.transparent,
                child: InkWell(
                  borderRadius: BorderRadius.circular(11),
                  onTap: () => onChange(o),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 220),
                    curve: Curves.easeOut,
                    margin: const EdgeInsets.symmetric(vertical: 2),
                    width: 40,
                    height: 40,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: active ? AppColors.primary.withValues(alpha: 0.22) : Colors.transparent,
                      borderRadius: BorderRadius.circular(11),
                    ),
                    child: AnimatedScale(
                      scale: active ? 1.12 : 1,
                      duration: const Duration(milliseconds: 220),
                      curve: Curves.easeOut,
                      child: Icon(o.icon, size: 18, color: active ? AppColors.primary : AppColors.inkSoft),
                    ),
                  ),
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}

/// Horizontal basemap-style swatch row (8 styles, scrollable).
class _BasemapRow extends StatelessWidget {
  final int index;
  final ValueChanged<int> onChange;
  const _BasemapRow({required this.index, required this.onChange});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14),
      child: _GlassPanel(
        radius: 18,
        padding: const EdgeInsets.all(7),
        child: SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: List.generate(_basemaps.length, (i) {
              final active = index == i;
              final b = _basemaps[i];
              return Semantics(
                inMutuallyExclusiveGroup: true,
                selected: active,
                button: true,
                label: l.t(b.labelKey),
                excludeSemantics: true,
                child: Material(
                color: Colors.transparent,
                child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => onChange(i),
                child: Container(
                  width: 62,
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Live z3 tile thumbnail (cached) — a real preview of each
                      // style, with an animated accent ring on the active one.
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 220),
                        curve: Curves.easeOut,
                        padding: const EdgeInsets.all(2),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: active ? AppColors.primary : Colors.transparent, width: 2),
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(9),
                          child: CachedNetworkImage(
                            imageUrl: _basemapSwatch(b),
                            width: 42,
                            height: 42,
                            fit: BoxFit.cover,
                            fadeInDuration: const Duration(milliseconds: 250),
                            placeholder: (_, _) => Container(width: 42, height: 42, color: AppColors.surface, child: Icon(b.icon, size: 16, color: AppColors.inkDim)),
                            errorWidget: (_, _, _) => Container(width: 42, height: 42, color: AppColors.surface, child: Icon(b.icon, size: 16, color: AppColors.inkSoft)),
                          ),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(l.t(b.labelKey),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: active ? AppColors.primary : AppColors.inkDim)),
                    ],
                  ),
                ),
                ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}

/// Radar timeline (play/pause + scrub + frame clock).
class _Timeline extends StatelessWidget {
  final bool playing;
  final int frame;
  final int count;
  final String label;

  /// Source note of the radar on screen (licence attribution), null when none is in view.
  final String? source;
  final int speed;
  final VoidCallback onPlay;
  final VoidCallback onSpeed;
  final ValueChanged<int> onSeek;
  const _Timeline({
    required this.playing,
    required this.frame,
    required this.count,
    required this.label,
    required this.source,
    required this.speed,
    required this.onPlay,
    required this.onSpeed,
    required this.onSeek,
  });

  @override
  Widget build(BuildContext context) {
    return _GlassPanel(
      radius: 18,
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              IconAction(
                playing ? Icons.pause_rounded : Icons.play_arrow_rounded,
                label: context.l10n.t(playing ? 'act.pause' : 'act.play'),
                onTap: onPlay,
              ),
              Expanded(
                child: Slider(
                  value: frame.toDouble(),
                  min: 0,
                  max: (count - 1).toDouble(),
                  onChanged: (v) => onSeek(v.round()),
                ),
              ),
              Semantics(
                button: true,
                label: '$speed×',
                excludeSemantics: true,
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(9),
                    onTap: onSpeed,
                    child: Container(
                      margin: const EdgeInsets.only(right: 6),
                      height: 40,
                      alignment: Alignment.center,
                      padding: const EdgeInsets.symmetric(horizontal: 10),
                      decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(9)),
                      child: Text('$speed×', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primary)),
                    ),
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(9)),
                child: Text(label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.inkSoft)),
              ),
            ],
          ),
          if (source != null)
            Padding(
              padding: const EdgeInsetsDirectional.only(start: 4, end: 4, bottom: 2),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: Text(source!,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 10, color: AppColors.inkDim)),
              ),
            ),
        ],
      ),
    );
  }
}

/// Draws the cached field image, reprojected to the live map camera. Web Mercator
/// maps longitude linearly but latitude non-linearly, so the image is drawn in
/// horizontal strips — each strip's source band mapped to its own projected
/// screen band — to keep the field aligned at any zoom/latitude.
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

/// Reprojects the geographic isotherm segments to the live camera and draws them
/// as thin white contour lines with a sparse °-label, over the temp raster. The
/// contours are recomputed only when the field settles (state), so per-frame this
/// just maps lat/lon → screen and paints.
class _IsothermLayer extends StatelessWidget {
  final List<IsothermSeg> segs;
  final UnitSystem units;
  const _IsothermLayer(this.segs, this.units);

  @override
  Widget build(BuildContext context) {
    final cam = MapCamera.of(context);
    final lines = <(Offset, Offset)>[];
    // One label per temperature level, placed on its first on-screen segment.
    final labels = <({Offset at, String text})>[];
    final labelled = <double>{};
    final size = MediaQuery.sizeOf(context);
    for (final s in segs) {
      final a = cam.latLngToScreenOffset(LatLng(s.aLat, s.aLon));
      final b = cam.latLngToScreenOffset(LatLng(s.bLat, s.bLon));
      lines.add((a, b));
      if (!labelled.contains(s.level)) {
        final mid = Offset((a.dx + b.dx) / 2, (a.dy + b.dy) / 2);
        if (mid.dx > 24 && mid.dx < size.width - 24 && mid.dy > 90 && mid.dy < size.height - 120) {
          labelled.add(s.level);
          labels.add((at: mid, text: '${toTemp(s.level, units).round()}°'));
        }
      }
    }
    return IgnorePointer(child: CustomPaint(size: Size.infinite, painter: _IsothermPainter(lines, labels)));
  }
}

class _IsothermPainter extends CustomPainter {
  final List<(Offset, Offset)> lines;
  final List<({Offset at, String text})> labels;
  _IsothermPainter(this.lines, this.labels);

  @override
  void paint(Canvas canvas, Size size) {
    final stroke = Paint()
      ..color = const Color(0x66FFFFFF)
      ..strokeWidth = 1.1
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;
    for (final (a, b) in lines) {
      canvas.drawLine(a, b, stroke);
    }
    for (final l in labels) {
      final tp = TextPainter(
        text: TextSpan(
          text: l.text,
          style: const TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w700,
            color: Colors.white,
            shadows: [Shadow(color: Color(0xAA000000), blurRadius: 2)],
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, l.at - Offset(tp.width / 2, tp.height / 2));
    }
  }

  @override
  bool shouldRepaint(_IsothermPainter old) => old.lines != lines || old.labels != labels;
}

/// Frosted-glass control panel (translucent fill + backdrop blur + hairline
/// border + soft shadow) — the modern chrome shared by the map's overlay
/// selector, basemap row, legend, timeline, tap card and round buttons.
class _GlassPanel extends StatelessWidget {
  final Widget child;
  final double radius;
  final EdgeInsetsGeometry? padding;
  const _GlassPanel({required this.child, this.radius = 16, this.padding});

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: BackdropFilter(
        filter: ui.ImageFilter.blur(sigmaX: 16, sigmaY: 16),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: AppColors.surface.withValues(alpha: 0.55),
            borderRadius: BorderRadius.circular(radius),
            border: Border.all(color: AppColors.border),
            boxShadow: const [BoxShadow(color: Color(0x55020610), blurRadius: 22, offset: Offset(0, 10))],
          ),
          child: child,
        ),
      ),
    );
  }
}

/// A representative z3 tile URL for a basemap, used as its live style thumbnail.
String _basemapSwatch(_Basemap b) {
  var u = b.url;
  if (b.live) {
    final d = DateTime.now().toUtc().subtract(const Duration(days: 1));
    u = u.replaceAll('{date}', '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}');
  }
  return u
      .replaceAll('{s}', b.sub.isNotEmpty ? b.sub.first : 'a')
      .replaceAll('{z}', '3')
      .replaceAll('{x}', '4')
      .replaceAll('{y}', '3')
      .replaceAll('{r}', '');
}
