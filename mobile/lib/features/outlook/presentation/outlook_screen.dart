import 'dart:math' as math;
import '../../../core/network/dio_client.dart';
import '../../../core/network/upstream.dart';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/json.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/tokens.dart';
import '../../../core/design/view_scaffold.dart';
import '../../../core/design/explore_more.dart';
import '../../../core/design/segmented_row.dart';
import '../../../shell/view_links.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../cities/data/world_cities.dart';
import '../data/country_outlines.dart';
import '../domain/contour.dart';

/// Outlook broadcast layers (mirrors the web CountryMap layer axis).
enum _Layer { temp, precip, clouds, wind }

class _Sample {
  final double nx, ny; // normalized 0..1
  final double temp; // °C
  final double precip; // % PoP
  final double cloud; // % cover
  final double wind; // km/h
  final double windDir; // deg
  const _Sample(this.nx, this.ny, this.temp, this.precip, this.cloud, this.wind, this.windDir);

  double field(_Layer l) => switch (l) {
        _Layer.temp => temp,
        _Layer.precip => precip,
        _Layer.clouds => cloud,
        _Layer.wind => wind,
      };
}

class _Bbox {
  final double minLat, maxLat, minLon, maxLon;
  const _Bbox(this.minLat, this.maxLat, this.minLon, this.maxLon);
  double nx(double lon) => ((lon - minLon) / (maxLon - minLon)).clamp(0, 1);
  double ny(double lat) => ((maxLat - lat) / (maxLat - minLat)).clamp(0, 1);
}

class OutlookScreen extends ConsumerStatefulWidget {
  const OutlookScreen({super.key});
  @override
  ConsumerState<OutlookScreen> createState() => _OutlookScreenState();
}

class _OutlookScreenState extends ConsumerState<OutlookScreen> {
  String _cc = '';
  int _day = 0;
  _Layer _layer = _Layer.temp;
  bool _loading = true;
  List<_Sample> _samples = [];
  List<({City city, double temp})> _pills = [];
  _Bbox? _bbox;
  CountryRings? _rings;
  int _seq = 0;

  /// Captured in [build], never read inside the load. The first load is kicked off from
  /// a post-frame callback, and by the time that callback runs the element can already
  /// be deactivated — `mounted` is still true there, so reaching for `ref` throws
  /// "Looking up a deactivated widget's ancestor is unsafe" rather than quietly doing
  /// nothing. What the load needs is one provider that never changes, so taking it
  /// while the element is definitely alive costs nothing.
  late DioClient _client;

  List<City> _citiesOf(List<City> all, String cc) =>
      (all.where((c) => c.cc == cc).toList()..sort((a, b) => b.pop.compareTo(a.pop)));

  Future<void> _load(List<City> all, Map<String, CountryRings> outlines) async {
    if (!mounted) return;
    final seq = ++_seq;
    setState(() => _loading = true);
    final cities = _citiesOf(all, _cc);
    final rings = outlines[_cc];
    if (cities.isEmpty && (rings == null || rings.isEmpty)) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    // Prefer the country silhouette's bounds; fall back to the spread of cities.
    final _Bbox bbox;
    if (rings != null && rings.isNotEmpty) {
      var minLon = 180.0, maxLon = -180.0, minLat = 90.0, maxLat = -90.0;
      for (final ring in rings) {
        for (final p in ring) {
          minLon = math.min(minLon, p[0]);
          maxLon = math.max(maxLon, p[0]);
          minLat = math.min(minLat, p[1]);
          maxLat = math.max(maxLat, p[1]);
        }
      }
      bbox = _Bbox(minLat, maxLat, minLon, maxLon);
    } else {
      final lats = cities.map((c) => c.lat).toList();
      final lons = cities.map((c) => c.lon).toList();
      bbox = _Bbox(lats.reduce(math.min), lats.reduce(math.max), lons.reduce(math.min), lons.reduce(math.max));
    }

    // 7x7 sample grid across the bounding box.
    const n = 7;
    final pts = <List<double>>[];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        final lat = bbox.minLat + (bbox.maxLat - bbox.minLat) * r / (n - 1);
        final lon = bbox.minLon + (bbox.maxLon - bbox.minLon) * c / (n - 1);
        pts.add([lat, lon]);
      }
    }

    try {
      final data = await _client.getJson(Upstream.forecast, query: {
        'latitude': pts.map((p) => p[0].toStringAsFixed(3)).join(','),
        'longitude': pts.map((p) => p[1].toStringAsFixed(3)).join(','),
        'daily': 'temperature_2m_max,precipitation_probability_max',
        'current': 'cloud_cover,wind_speed_10m,wind_direction_10m',
        'timezone': 'auto',
        'forecast_days': 3,
      });
      if (!mounted || seq != _seq) return;
      // Read through the shared readers: a grid of 49 points is exactly where one
      // quoted number or one missing block should cost that point, not the map.
      final items = data is List ? data : [data];
      final samples = <_Sample>[];
      for (var i = 0; i < pts.length && i < items.length; i++) {
        final m = jmap(items[i]);
        final daily = jmap(m['daily']);
        final cur = jmap(m['current']);
        final temps = jlist(daily['temperature_2m_max']);
        if (_day >= temps.length) continue; // this point has no such day — skip the point
        final pop = jlist(daily['precipitation_probability_max']);
        samples.add(_Sample(
          bbox.nx(pts[i][1]),
          bbox.ny(pts[i][0]),
          jnum(jat(temps, _day)),
          jnum(jat(pop, _day)),
          jnum(cur['cloud_cover']),
          jnum(cur['wind_speed_10m']),
          jnum(cur['wind_direction_10m']),
        ));
      }
      // City pills always show the interpolated temperature.
      final pills = cities.take(10).map((c) {
        return (city: c, temp: _idw(samples, bbox.nx(c.lon), bbox.ny(c.lat)));
      }).toList();
      setState(() {
        _bbox = bbox;
        _rings = rings;
        _samples = samples;
        _pills = pills;
        _loading = false;
      });
    } catch (_) {
      if (mounted && seq == _seq) setState(() => _loading = false);
    }
  }

  static double _idw(List<_Sample> s, double nx, double ny, [_Layer layer = _Layer.temp]) {
    if (s.isEmpty) return 0;
    var wsum = 0.0, vsum = 0.0;
    for (final p in s) {
      final dx = p.nx - nx, dy = p.ny - ny;
      final d2 = dx * dx + dy * dy;
      final v = p.field(layer);
      if (d2 < 1e-6) return v;
      final w = 1 / d2;
      wsum += w;
      vsum += w * v;
    }
    return wsum > 0 ? vsum / wsum : 0;
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    _client = ref.watch(dioClientProvider);
    final units = ref.watch(unitsProvider);
    final place = ref.watch(selectedPlaceProvider);
    final citiesAsync = ref.watch(worldCitiesProvider);
    final outlines = ref.watch(countryOutlinesProvider).asData?.value;

    return ViewScaffold(
      icon: Icons.calendar_month_rounded,
      title: l.t('title.outlook'),
      description: l.t('sub.outlook'),
      tint: AppColors.accent,
      backgroundKind: WeatherKind.clear,
      footer: ExploreMore(
        title: exploreMoreTitle(context),
        links: relatedTo(context, AppView.outlook),
      ),
      children: citiesAsync.when(
          loading: () => const [Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator()))],
          error: (e, st) {
            logError('outlook', e, st);
            return [ErrorRetry(onRetry: () => ref.invalidate(worldCitiesProvider))];
          },
          data: (all) {
            if (outlines == null) {
              return const [Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator()))];
            }
            if (_cc.isEmpty) {
              // Only offer countries that have a silhouette, so the map always renders a shape.
              final candidates = all.map((c) => c.cc).toSet().where(outlines.containsKey).toSet();
              _cc = candidates.contains(place.countryCode) ? place.countryCode : (candidates.contains('DE') ? 'DE' : (candidates.isNotEmpty ? candidates.first : 'DE'));
              WidgetsBinding.instance.addPostFrameCallback((_) {
                if (mounted) _load(all, outlines);
              });
            }
            return <Widget>[
                Row(
                  children: [
                    _countryButton(context, all),
                    const Spacer(),
                    _daySelector(context),
                  ],
                ),
                const SizedBox(height: 10),
                _layerSelector(),
                const SizedBox(height: 14),
                AspectRatio(
                  aspectRatio: 1.25,
                  child: Semantics(
                    image: true,
                    label: '${_layerName(l)} · $_cc',
                    child: _loading
                        ? const Center(child: CircularProgressIndicator())
                        : _HeatmapView(samples: _samples, pills: _pills, bbox: _bbox, rings: _rings, layer: _layer, units: units)
                            .animate(key: ValueKey('$_cc-$_day-${_layer.name}')).fadeIn(duration: 320.ms),
                  ),
                ),
                const SizedBox(height: 12),
                _legend(units),
              ];
          },
      ),
    );
  }

  String _layerName(AppLocalizations l) => _layerNameOf(l, _layer);

  // Each segment of the layer picker shows only an icon, so it has to name itself for
  // a screen reader — which means the naming can no longer depend on which layer is
  // currently chosen.
  String _layerNameOf(AppLocalizations l, _Layer layer) => switch (layer) {
        _Layer.temp => l.t('sec.temperature'),
        _Layer.precip => l.t('sec.precipitation'),
        _Layer.clouds => l.t('lbl.cloudCover'),
        _Layer.wind => l.t('sec.wind'),
      };

  Widget _layerSelector() {
    const items = [
      (_Layer.temp, Icons.thermostat_rounded),
      (_Layer.precip, Icons.water_drop_rounded),
      (_Layer.clouds, Icons.cloud_rounded),
      (_Layer.wind, Icons.air_rounded),
    ];
    return SegmentedRow<_Layer>(
      value: _layer,
      onChanged: (v) => setState(() => _layer = v),
      segments: [
        for (final it in items)
          Segment(it.$1, icon: it.$2, semanticLabel: _layerNameOf(context.l10n, it.$1)),
      ],
    );
  }

  Widget _legend(UnitSystem units) {
    if (_samples.isEmpty) return const SizedBox.shrink();
    final vals = _samples.map((s) => s.field(_layer)).toList();
    var lo = vals.reduce(math.min), hi = vals.reduce(math.max);
    final List<Color> grad;
    String loLabel, hiLabel;
    switch (_layer) {
      case _Layer.temp:
        grad = const [
          Color(0xFF7C5CFF), Color(0xFF4C7BFF), Color(0xFF39E0D0), Color(0xFF7EE06A),
          Color(0xFFFFD24C), Color(0xFFFF8A38), Color(0xFFF63838), Color(0xFFBE101E),
        ];
        loLabel = fmtTemp(lo, units);
        hiLabel = fmtTemp(hi, units);
      case _Layer.precip:
        grad = const [Color(0xFF1A2236), Color(0xFF3FB6FF), Color(0xFF7896FF), Color(0xFF7846DC)];
        loLabel = '0%';
        hiLabel = '100%';
      case _Layer.clouds:
        grad = const [Color(0xFF182034), Color(0xFF506896), Color(0xFF96AACD), Color(0xFFE2ECFF)];
        loLabel = '0%';
        hiLabel = '100%';
      case _Layer.wind:
        grad = const [Color(0xFF78BEFF), Color(0xFF78E6C8), Color(0xFFFFD24C), Color(0xFFFF5D6C)];
        loLabel = fmtSpeed(lo, units);
        hiLabel = '${fmtSpeed(hi, units)} ${speedUnit(units)}';
    }
    return Row(
      children: [
        Text(loLabel, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
        const SizedBox(width: 8),
        Expanded(
          child: Container(
            height: 8,
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(4), gradient: LinearGradient(colors: grad)),
          ),
        ),
        const SizedBox(width: 8),
        Text(hiLabel, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
      ],
    );
  }

  Widget _countryButton(BuildContext context, List<City> all) {
    return Semantics(
      button: true,
      label: '${context.l10n.t('outlook.country')}: $_cc',
      excludeSemantics: true,
      child: Material(
      color: Colors.transparent,
      child: InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: () => _pickCountry(context, all),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.border)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Text(flagEmoji(_cc), style: const TextStyle(fontSize: 20)),
          const SizedBox(width: 8),
          Text(_cc, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink)),
          Icon(Icons.expand_more_rounded, color: AppColors.inkDim, size: 20),
        ]),
      ),
      ),
      ),
    );
  }

  Widget _daySelector(BuildContext context) {
    final l = context.l10n;
    final labels = [l.t('outlook.today'), l.t('outlook.tomorrow'), '+2'];
    // It sits beside the country button with no width of its own, so the segments
    // size to their labels rather than sharing a width that is not there.
    return SegmentedRow<int>(
      value: _day,
      expanded: false,
      onChanged: (i) {
        setState(() => _day = i);
        final all = ref.read(worldCitiesProvider).asData?.value;
        final outlines = ref.read(countryOutlinesProvider).asData?.value;
        if (all != null && outlines != null) _load(all, outlines);
      },
      segments: [for (var i = 0; i < 3; i++) Segment(i, label: labels[i])],
    );
  }

  void _pickCountry(BuildContext context, List<City> all) {
    final outlines = ref.read(countryOutlinesProvider).asData?.value ?? const {};
    final ccs = all.map((c) => c.cc).toSet().where(outlines.containsKey).toList()..sort();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => GlassCard(
        strong: true,
        radius: 28,
        padding: const EdgeInsets.fromLTRB(12, 16, 12, 24),
        child: SizedBox(
          height: MediaQuery.of(context).size.height * 0.6,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(width: 40, height: 4, decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2))),
              const SizedBox(height: 10),
              SectionHeading(context.l10n.t('outlook.country'), top: Sp.sm),
              Expanded(
                child: GridView.count(
                  crossAxisCount: 4,
                  children: ccs
                      .map((cc) => Semantics(
                            inMutuallyExclusiveGroup: true,
                            selected: cc == _cc,
                            button: true,
                            label: cc,
                            excludeSemantics: true,
                            child: Material(
                              color: Colors.transparent,
                              child: InkWell(
                                borderRadius: BorderRadius.circular(12),
                                onTap: () {
                                  setState(() => _cc = cc);
                                  Navigator.of(context).pop();
                                  final o = ref.read(countryOutlinesProvider).asData?.value;
                                  if (o != null) _load(all, o);
                                },
                                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                                  Text(flagEmoji(cc), style: const TextStyle(fontSize: 26)),
                                  Text(cc, style: TextStyle(fontSize: 11, color: cc == _cc ? AppColors.primary : AppColors.inkDim, fontWeight: cc == _cc ? FontWeight.w700 : FontWeight.w400)),
                                ]),
                              ),
                            ),
                          ))
                      .toList(),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AParticle {
  final double x, y, phase, speed, size;
  const _AParticle(this.x, this.y, this.phase, this.speed, this.size);
}

class _HeatmapView extends StatefulWidget {
  final List<_Sample> samples;
  final List<({City city, double temp})> pills;
  final _Bbox? bbox;
  final CountryRings? rings;
  final _Layer layer;
  final UnitSystem units;
  const _HeatmapView({required this.samples, required this.pills, required this.bbox, required this.rings, required this.layer, required this.units});

  @override
  State<_HeatmapView> createState() => _HeatmapViewState();
}

class _HeatmapViewState extends State<_HeatmapView> with SingleTickerProviderStateMixin {
  // Built in initState, NOT lazily. A `late final` controller that only the animated
  // layers ever touch is never created on the temperature layer — and then `dispose()`
  // is the first thing to read it, which builds a Ticker off an element the framework
  // has already deactivated ("Looking up a deactivated widget's ancestor is unsafe").
  // Creating it up front costs nothing: a controller that is never started never ticks.
  late final AnimationController _c;
  AppLifecycleListener? _lifecycle;

  late final List<_AParticle> _particles = List.generate(110, (_) {
    final r = _rng;
    return _AParticle(r.nextDouble(), r.nextDouble(), r.nextDouble(), 0.5 + r.nextDouble(), 1 + r.nextDouble() * 2);
  });
  final _rng = math.Random(9);

  /// Whether the app is on screen. Unknown — null, which is what Android reports until
  /// its first lifecycle message — counts as on screen: a state we have not been told
  /// about yet is no reason to freeze the picture.
  bool _onScreen = true;

  static bool _isOnScreen(AppLifecycleState? s) => s == null || s == AppLifecycleState.resumed;

  bool get _animated => widget.layer != _Layer.temp;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: const Duration(seconds: 8));
    _onScreen = _isOnScreen(WidgetsBinding.instance.lifecycleState);
    _lifecycle = AppLifecycleListener(onStateChange: (s) {
      final on = _isOnScreen(s);
      if (on == _onScreen) return;
      _onScreen = on;
      _sync();
    });
    _sync();
  }

  @override
  void didUpdateWidget(_HeatmapView old) {
    super.didUpdateWidget(old);
    _sync();
  }

  /// The ambient particle layer is the one thing on this screen that does not end —
  /// every other surface uses a bounded entrance animation. So it runs only while it is
  /// both worth drawing and visible: the temperature layer has no particles, and a
  /// backgrounded app has no viewer. Off both counts, the tree settles.
  void _sync() {
    final run = _animated && _onScreen;
    if (run && !_c.isAnimating) {
      _c.repeat();
    } else if (!run && _c.isAnimating) {
      _c.stop();
    }
  }

  @override
  void dispose() {
    _lifecycle?.dispose();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final samples = widget.samples, bbox = widget.bbox, rings = widget.rings;
    if (samples.isEmpty || bbox == null) {
      return ErrorRetry(message: context.l10n.t('lbl.couldntLoad'));
    }
    final hasShape = rings != null && rings.isNotEmpty;
    return LayoutBuilder(builder: (context, c) {
      final w = c.maxWidth, h = c.maxHeight;
      Widget heat = CustomPaint(painter: _HeatPainter(samples, widget.layer));
      Widget? ambient = _animated
          ? AnimatedBuilder(
              animation: _c,
              builder: (_, _) => CustomPaint(painter: _AmbientPainter(widget.layer, samples, _particles, _c.value)),
            )
          : null;
      if (hasShape) {
        heat = ClipPath(clipper: _CountryClipper(rings, bbox), child: heat);
        if (ambient != null) ambient = ClipPath(clipper: _CountryClipper(rings, bbox), child: ambient);
      }
      return ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          children: [
            if (hasShape)
              Positioned.fill(child: RepaintBoundary(child: CustomPaint(painter: _ShadowPainter(rings, bbox)))),
            Positioned.fill(child: heat),
            if (ambient != null) Positioned.fill(child: ambient),
            if (hasShape)
              Positioned.fill(child: RepaintBoundary(child: CustomPaint(painter: _OutlinePainter(rings, bbox)))),
            for (final p in widget.pills)
              Positioned(
                left: (bbox.nx(p.city.lon) * w - 22).clamp(0, w - 44),
                top: (bbox.ny(p.city.lat) * h - 10).clamp(0, h - 20),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                  decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(8)),
                  child: Text(fmtTemp(p.temp, widget.units), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
                ),
              ),
          ],
        ),
      );
    });
  }
}

/// Wind-speed colour ramp (km/h): calm-blue → teal → amber → red.
Color _windRamp(double kmh, {double alpha = 1}) {
  const stops = <List<double>>[
    [0, 120, 190, 255], [20, 120, 230, 200], [40, 255, 210, 76], [65, 255, 93, 108],
  ];
  final v = kmh.clamp(0, 65).toDouble();
  for (var i = 0; i < stops.length - 1; i++) {
    final a = stops[i], b = stops[i + 1];
    if (v >= a[0] && v <= b[0]) {
      final t = (v - a[0]) / (b[0] - a[0]);
      return Color.fromARGB((alpha * 255).round(), _bi(a[1], b[1], t), _bi(a[2], b[2], t), _bi(a[3], b[3], t));
    }
  }
  final s = stops.last;
  return Color.fromARGB((alpha * 255).round(), s[1].toInt(), s[2].toInt(), s[3].toInt());
}

int _bi(double a, double b, double t) => (a + (b - a) * t).round();

Color _layerCellColor(_Layer layer, double v) {
  switch (layer) {
    case _Layer.temp:
      return broadcastTempColor(v);
    case _Layer.precip:
      final f = (v / 100).clamp(0.0, 1.0);
      return Color.lerp(const Color(0xFF3FB6FF), const Color(0xFF7846DC), f)!
          .withValues(alpha: (0.12 + 0.8 * f).clamp(0.0, 0.92));
    case _Layer.clouds:
      final f = (v / 100).clamp(0.0, 1.0);
      return const Color(0xFFE2ECFF).withValues(alpha: (0.1 + 0.7 * f).clamp(0.0, 0.8));
    case _Layer.wind:
      return _windRamp(v, alpha: 0.62);
  }
}

class _HeatPainter extends CustomPainter {
  final List<_Sample> samples;
  final _Layer layer;
  _HeatPainter(this.samples, this.layer);

  @override
  void paint(Canvas canvas, Size size) {
    const step = 7.0;
    final paint = Paint();
    for (var y = 0.0; y < size.height; y += step) {
      for (var x = 0.0; x < size.width; x += step) {
        final v = _OutlookScreenState._idw(samples, x / size.width, y / size.height, layer);
        paint.color = _layerCellColor(layer, v);
        canvas.drawRect(Rect.fromLTWH(x, y, step + 1, step + 1), paint);
      }
    }
    if (layer == _Layer.temp) _isotherms(canvas, size);
  }

  // True isotherm contours via marching squares over a sampled lattice — thin
  // white 4°C lines (mirrors the web CountryMap isolines). The contour maths
  // lives in domain/contour.dart (pure + tested); here we just sample + draw.
  void _isotherms(Canvas canvas, Size size) {
    const gn = 48;
    final lat = List<double>.generate(
      gn * gn,
      (i) => _OutlookScreenState._idw(samples, (i % gn) / (gn - 1), (i ~/ gn) / (gn - 1), _Layer.temp),
    );
    var lo = double.infinity, hi = -double.infinity;
    for (final x in lat) {
      lo = math.min(lo, x);
      hi = math.max(hi, x);
    }
    final thresholds = contourLevels(lo, hi);
    if (thresholds.isEmpty) return;
    final cw = size.width / (gn - 1), ch = size.height / (gn - 1);
    final line = Paint()
      ..color = const Color(0x57FFFFFF)
      ..strokeWidth = 1
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;
    for (final (a, b) in marchingSquares(lat, gn, thresholds)) {
      canvas.drawLine(Offset(a.dx * cw, a.dy * ch), Offset(b.dx * cw, b.dy * ch), line);
    }
  }

  @override
  bool shouldRepaint(_HeatPainter old) => old.samples != samples || old.layer != layer;
}

/// Animated ambient layer clipped to the silhouette: rain veil (precip),
/// drifting overcast (clouds) or advected wind streaks (wind).
class _AmbientPainter extends CustomPainter {
  final _Layer layer;
  final List<_Sample> samples;
  final List<_AParticle> particles;
  final double t;
  _AmbientPainter(this.layer, this.samples, this.particles, this.t);

  double _mean(_Layer l) {
    if (samples.isEmpty) return 0;
    var s = 0.0;
    for (final p in samples) {
      s += p.field(l);
    }
    return s / samples.length;
  }

  @override
  void paint(Canvas canvas, Size size) {
    switch (layer) {
      case _Layer.temp:
        return;
      case _Layer.precip:
        final intensity = (0.05 + 0.2 * (_mean(_Layer.precip) / 100)).clamp(0.0, 0.26);
        final p = Paint()
          ..color = Color.fromRGBO(196, 220, 255, intensity)
          ..strokeWidth = 1.2
          ..strokeCap = StrokeCap.round;
        const len = 14.0;
        for (final part in particles) {
          final y = ((t * part.speed * 1.5 + part.phase) % 1) * (size.height + len) - len;
          final x = part.x * size.width + part.phase * 6 - 3;
          canvas.drawLine(Offset(x, y), Offset(x - 3, y - len), p);
        }
      case _Layer.clouds:
        final intensity = (0.04 + 0.12 * (_mean(_Layer.clouds) / 100)).clamp(0.0, 0.16);
        final p = Paint()
          ..color = Color.fromRGBO(234, 240, 255, intensity)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 24);
        for (var i = 0; i < 6; i++) {
          final drift = ((t * 0.22 + i * 0.17) % 1) * (size.width + 160) - 80;
          final cy = size.height * (0.15 + 0.16 * i) + math.sin((t + i) * 2 * math.pi) * 6;
          canvas.drawOval(Rect.fromCenter(center: Offset(drift, cy), width: 150, height: 60), p);
        }
      case _Layer.wind:
        for (final part in particles) {
          final nx0 = part.x, ny0 = part.y;
          final dir = _OutlookScreenState._idw(samples, nx0, ny0, _Layer.wind); // speed
          final dirDeg = _idwDir(nx0, ny0);
          final a = dirDeg * math.pi / 180;
          final fx = -math.sin(a), fy = math.cos(a); // flow vector (toward)
          final off = (t * (0.4 + part.speed * 0.4) + part.phase) % 1;
          final px = (nx0 + fx * (off * 0.22 - 0.11)) * size.width;
          final py = (ny0 + fy * (off * 0.22 - 0.11)) * size.height;
          final fade = math.sin(off * math.pi);
          if (fade <= 0) continue;
          final paint = Paint()
            ..color = _windRamp(dir, alpha: 0.5 * fade)
            ..strokeWidth = 1.5
            ..strokeCap = StrokeCap.round;
          canvas.drawLine(Offset(px, py), Offset(px - fx * 14, py - fy * 14), paint);
        }
    }
  }

  double _idwDir(double nx, double ny) {
    // Circular IDW of wind direction (avg of unit vectors).
    var sx = 0.0, sy = 0.0, ws = 0.0;
    for (final p in samples) {
      final dx = p.nx - nx, dy = p.ny - ny;
      final d2 = dx * dx + dy * dy;
      final w = d2 < 1e-6 ? 1e6 : 1 / d2;
      final a = p.windDir * math.pi / 180;
      sx += math.sin(a) * w;
      sy += math.cos(a) * w;
      ws += w;
    }
    if (ws == 0) return 0;
    return (math.atan2(sx, sy) * 180 / math.pi) % 360;
  }

  @override
  bool shouldRepaint(_AmbientPainter old) => true;
}

/// Soft cast shadow beneath the country silhouette (depth).
class _ShadowPainter extends CustomPainter {
  final CountryRings rings;
  final _Bbox bbox;
  _ShadowPainter(this.rings, this.bbox);
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.translate(0, 7);
    canvas.drawPath(
      _ringsPath(rings, bbox, size),
      Paint()
        ..color = const Color(0x99030610)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 9),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_ShadowPainter old) => old.rings != rings;
}

Path _ringsPath(CountryRings rings, _Bbox bbox, Size size) {
  final path = Path()..fillType = PathFillType.evenOdd;
  for (final ring in rings) {
    if (ring.isEmpty) continue;
    path.moveTo(bbox.nx(ring[0][0]) * size.width, bbox.ny(ring[0][1]) * size.height);
    for (var i = 1; i < ring.length; i++) {
      path.lineTo(bbox.nx(ring[i][0]) * size.width, bbox.ny(ring[i][1]) * size.height);
    }
    path.close();
  }
  return path;
}

/// Clips the heatmap to the country silhouette.
class _CountryClipper extends CustomClipper<Path> {
  final CountryRings rings;
  final _Bbox bbox;
  _CountryClipper(this.rings, this.bbox);
  @override
  Path getClip(Size size) => _ringsPath(rings, bbox, size);
  @override
  bool shouldReclip(_CountryClipper old) => old.rings != rings;
}

/// Draws the country outline with a soft blue glow (mirrors the web silhouette).
class _OutlinePainter extends CustomPainter {
  final CountryRings rings;
  final _Bbox bbox;
  _OutlinePainter(this.rings, this.bbox);
  @override
  void paint(Canvas canvas, Size size) {
    final path = _ringsPath(rings, bbox, size);
    // Inner vignette — a wide blurred dark stroke clipped inside the shape, so the
    // silhouette reads as recessed (broadcast "depth"), without fighting the bands.
    canvas.save();
    canvas.clipPath(path);
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 42
        ..color = const Color(0x57060914)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 22),
    );
    canvas.restore();
    // Layer-tinted outer glow.
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..color = const Color(0x5A78AAFF)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8),
    );
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = const Color(0xE6FFFFFF),
    );
  }

  @override
  bool shouldRepaint(_OutlinePainter old) => old.rings != rings;
}
