import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../cities/data/world_cities.dart';
import '../data/country_outlines.dart';

class _Sample {
  final double nx, ny, temp; // normalized 0..1 + °C
  const _Sample(this.nx, this.ny, this.temp);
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
  bool _loading = true;
  List<_Sample> _samples = [];
  List<({City city, double temp})> _pills = [];
  _Bbox? _bbox;
  CountryRings? _rings;
  double _min = 0, _max = 0;
  int _seq = 0;

  List<City> _citiesOf(List<City> all, String cc) =>
      (all.where((c) => c.cc == cc).toList()..sort((a, b) => b.pop.compareTo(a.pop)));

  Future<void> _load(List<City> all, Map<String, CountryRings> outlines) async {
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
      final client = ref.read(dioClientProvider);
      final data = await client.getJson('https://api.open-meteo.com/v1/forecast', query: {
        'latitude': pts.map((p) => p[0].toStringAsFixed(3)).join(','),
        'longitude': pts.map((p) => p[1].toStringAsFixed(3)).join(','),
        'daily': 'temperature_2m_max',
        'timezone': 'auto',
        'forecast_days': 3,
      });
      if (!mounted || seq != _seq) return;
      final items = data is List ? data : [data];
      final samples = <_Sample>[];
      var lo = double.infinity, hi = -double.infinity;
      for (var i = 0; i < pts.length && i < items.length; i++) {
        final m = items[i] as Map<String, dynamic>;
        final arr = (m['daily']?['temperature_2m_max'] as List?) ?? const [];
        if (_day >= arr.length) continue;
        final t = (arr[_day] as num).toDouble();
        lo = math.min(lo, t);
        hi = math.max(hi, t);
        samples.add(_Sample(bbox.nx(pts[i][1]), bbox.ny(pts[i][0]), t));
      }
      // City pills with IDW-interpolated temperature.
      final pills = cities.take(10).map((c) {
        return (city: c, temp: _idw(samples, bbox.nx(c.lon), bbox.ny(c.lat)));
      }).toList();
      setState(() {
        _bbox = bbox;
        _rings = rings;
        _samples = samples;
        _pills = pills;
        _min = lo.isFinite ? lo : 0;
        _max = hi.isFinite ? hi : 0;
        _loading = false;
      });
    } catch (_) {
      if (mounted && seq == _seq) setState(() => _loading = false);
    }
  }

  static double _idw(List<_Sample> s, double nx, double ny) {
    if (s.isEmpty) return 0;
    var wsum = 0.0, tsum = 0.0;
    for (final p in s) {
      final dx = p.nx - nx, dy = p.ny - ny;
      final d2 = dx * dx + dy * dy;
      if (d2 < 1e-6) return p.temp;
      final w = 1 / d2;
      wsum += w;
      tsum += w * p.temp;
    }
    return wsum > 0 ? tsum / wsum : 0;
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final place = ref.watch(selectedPlaceProvider);
    final citiesAsync = ref.watch(worldCitiesProvider);
    final outlines = ref.watch(countryOutlinesProvider).asData?.value;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text(l.t('title.outlook'), style: const TextStyle(fontWeight: FontWeight.w700)),
      ),
      body: WeatherBackground(
        kind: WeatherKind.clear,
        isDay: true,
        child: citiesAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (_, _) => Center(child: Text(l.t('lbl.couldntLoad'), style: const TextStyle(color: AppColors.inkDim))),
          data: (all) {
            if (outlines == null) return const Center(child: CircularProgressIndicator());
            if (_cc.isEmpty) {
              // Only offer countries that have a silhouette, so the map always renders a shape.
              final candidates = all.map((c) => c.cc).toSet().where(outlines.containsKey).toSet();
              _cc = candidates.contains(place.countryCode) ? place.countryCode : (candidates.contains('DE') ? 'DE' : (candidates.isNotEmpty ? candidates.first : 'DE'));
              WidgetsBinding.instance.addPostFrameCallback((_) {
                if (mounted) _load(all, outlines);
              });
            }
            return ListView(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
              children: [
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l.t('sub.outlook'), style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ),
                Row(
                  children: [
                    _countryButton(context, all),
                    const Spacer(),
                    _daySelector(context),
                  ],
                ),
                const SizedBox(height: 14),
                AspectRatio(
                  aspectRatio: 1.25,
                  child: _loading
                      ? const Center(child: CircularProgressIndicator())
                      : _HeatmapView(samples: _samples, pills: _pills, bbox: _bbox, rings: _rings, units: units)
                          .animate(key: ValueKey('$_cc-$_day')).fadeIn(duration: 320.ms),
                ),
                const SizedBox(height: 12),
                _legend(units),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _legend(UnitSystem units) {
    return Row(
      children: [
        Text(fmtTemp(_min, units), style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
        const SizedBox(width: 8),
        Expanded(
          child: Container(
            height: 8,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(4),
              gradient: const LinearGradient(colors: [
                Color(0xFF7C5CFF), Color(0xFF4C7BFF), Color(0xFF39E0D0), Color(0xFF7EE06A),
                Color(0xFFFFD24C), Color(0xFFFF8A38), Color(0xFFF63838), Color(0xFFBE101E),
              ]),
            ),
          ),
        ),
        const SizedBox(width: 8),
        Text(fmtTemp(_max, units), style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
      ],
    );
  }

  Widget _countryButton(BuildContext context, List<City> all) {
    return GestureDetector(
      onTap: () => _pickCountry(context, all),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.border)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Text(flagEmoji(_cc), style: const TextStyle(fontSize: 20)),
          const SizedBox(width: 8),
          Text(_cc, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink)),
          const Icon(Icons.expand_more_rounded, color: AppColors.inkDim, size: 20),
        ]),
      ),
    );
  }

  Widget _daySelector(BuildContext context) {
    final l = context.l10n;
    final labels = [l.t('outlook.today'), l.t('outlook.tomorrow'), '+2'];
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
      child: Row(mainAxisSize: MainAxisSize.min, children: List.generate(3, (i) {
        final active = _day == i;
        return GestureDetector(
          onTap: () {
            setState(() => _day = i);
            final all = ref.read(worldCitiesProvider).asData?.value;
            final outlines = ref.read(countryOutlinesProvider).asData?.value;
            if (all != null && outlines != null) _load(all, outlines);
          },
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 6),
            decoration: BoxDecoration(color: active ? AppColors.primary : Colors.transparent, borderRadius: BorderRadius.circular(9)),
            child: Text(labels[i], style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: active ? Colors.white : AppColors.inkDim)),
          ),
        );
      })),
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
              Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: SectionLabel(context.l10n.t('outlook.country'))),
              Expanded(
                child: GridView.count(
                  crossAxisCount: 4,
                  children: ccs.map((cc) => GestureDetector(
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
                      )).toList(),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HeatmapView extends StatelessWidget {
  final List<_Sample> samples;
  final List<({City city, double temp})> pills;
  final _Bbox? bbox;
  final CountryRings? rings;
  final UnitSystem units;
  const _HeatmapView({required this.samples, required this.pills, required this.bbox, required this.rings, required this.units});

  @override
  Widget build(BuildContext context) {
    if (samples.isEmpty || bbox == null) {
      return Center(child: Text(context.l10n.t('lbl.couldntLoad'), style: const TextStyle(color: AppColors.inkDim)));
    }
    final hasShape = rings != null && rings!.isNotEmpty;
    return LayoutBuilder(builder: (context, c) {
      final w = c.maxWidth, h = c.maxHeight;
      Widget heat = CustomPaint(painter: _HeatPainter(samples));
      if (hasShape) heat = ClipPath(clipper: _CountryClipper(rings!, bbox!), child: heat);
      return ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          children: [
            if (hasShape)
              Positioned.fill(child: CustomPaint(painter: _ShadowPainter(rings!, bbox!))),
            Positioned.fill(child: heat),
            if (hasShape)
              Positioned.fill(child: CustomPaint(painter: _OutlinePainter(rings!, bbox!))),
            for (final p in pills)
              Positioned(
                left: (bbox!.nx(p.city.lon) * w - 22).clamp(0, w - 44),
                top: (bbox!.ny(p.city.lat) * h - 10).clamp(0, h - 20),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                  decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(8)),
                  child: Text(fmtTemp(p.temp, units), style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
                ),
              ),
          ],
        ),
      );
    });
  }
}

// Bold "broadcast" temperature ramp (mirrors the web outlook-layers ramp):
// -10°C violet → 0 blue → 8 cyan → 16 lime → 22 gold → 28 orange → 34 red → 40 deep red.
const _tempStops = <List<double>>[
  [-10, 124, 92, 255], [0, 76, 123, 255], [8, 57, 224, 208], [16, 126, 224, 106],
  [22, 255, 210, 76], [28, 255, 138, 56], [34, 246, 56, 56], [40, 190, 16, 30],
];

int _li(double a, double b, double t) => (a + (b - a) * t).round();

/// Temperature → colour, quantized to 4°C isotherm bands (broadcast banding).
Color broadcastTempColor(double c) {
  final q = (c / 4).round() * 4.0;
  final first = _tempStops.first, last = _tempStops.last;
  if (q <= first[0]) return Color.fromARGB(255, first[1].toInt(), first[2].toInt(), first[3].toInt());
  if (q >= last[0]) return Color.fromARGB(255, last[1].toInt(), last[2].toInt(), last[3].toInt());
  for (var i = 0; i < _tempStops.length - 1; i++) {
    final a = _tempStops[i], b = _tempStops[i + 1];
    if (q >= a[0] && q <= b[0]) {
      final t = (q - a[0]) / (b[0] - a[0]);
      return Color.fromARGB(255, _li(a[1], b[1], t), _li(a[2], b[2], t), _li(a[3], b[3], t));
    }
  }
  return const Color(0x00000000);
}

class _HeatPainter extends CustomPainter {
  final List<_Sample> samples;
  _HeatPainter(this.samples);

  @override
  void paint(Canvas canvas, Size size) {
    const step = 7.0;
    final paint = Paint();
    for (var y = 0.0; y < size.height; y += step) {
      for (var x = 0.0; x < size.width; x += step) {
        final t = _OutlookScreenState._idw(samples, x / size.width, y / size.height);
        paint.color = broadcastTempColor(t);
        canvas.drawRect(Rect.fromLTWH(x, y, step + 1, step + 1), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_HeatPainter old) => old.samples != samples;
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
