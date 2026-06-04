import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:latlong2/latlong.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/rainviewer_api.dart';

enum RadarLayer { precip, clouds }

class RadarScreen extends ConsumerStatefulWidget {
  const RadarScreen({super.key});
  @override
  ConsumerState<RadarScreen> createState() => _RadarScreenState();
}

class _RadarScreenState extends ConsumerState<RadarScreen> {
  final _map = MapController();
  RainViewerData? _data;
  int _frame = 0;
  bool _playing = true;
  RadarLayer _layer = RadarLayer.precip;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await RainViewerApi(ref.read(dioClientProvider)).fetch();
      if (!mounted) return;
      setState(() {
        _data = data;
        _frame = (data.radar.length - 4).clamp(0, data.radar.length - 1);
      });
      _startTimer();
    } catch (_) {}
  }

  void _startTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 800), (_) {
      final d = _data;
      if (!_playing || d == null || _layer != RadarLayer.precip || d.radar.isEmpty) return;
      setState(() => _frame = (_frame + 1) % d.radar.length);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final place = ref.watch(selectedPlaceProvider);
    ref.listen(selectedPlaceProvider, (_, next) {
      _map.move(LatLng(next.latitude, next.longitude), 7);
    });

    final d = _data;
    final activeFrame = (d != null && d.radar.isNotEmpty) ? d.radar[_frame] : null;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          FlutterMap(
            mapController: _map,
            options: MapOptions(
              initialCenter: LatLng(place.latitude, place.longitude),
              initialZoom: 6,
              minZoom: 2,
              maxZoom: 12,
              backgroundColor: AppColors.background,
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
                subdomains: const ['a', 'b', 'c', 'd'],
                retinaMode: true,
                userAgentPackageName: 'com.skycast.skycast_mobile',
              ),
              if (d != null && _layer == RadarLayer.precip && activeFrame != null)
                TileLayer(
                  key: ValueKey('radar-${activeFrame.time}'),
                  urlTemplate: RainViewerApi.radarTile(d.host, activeFrame.path),
                  tileDisplay: const TileDisplay.fadeIn(),
                  userAgentPackageName: 'com.skycast.skycast_mobile',
                ),
              if (d != null && _layer == RadarLayer.clouds && d.satellite.isNotEmpty)
                TileLayer(
                  urlTemplate: RainViewerApi.satelliteTile(d.host, d.satellite.last.path),
                  userAgentPackageName: 'com.skycast.skycast_mobile',
                ),
              MarkerLayer(markers: [
                Marker(
                  point: LatLng(place.latitude, place.longitude),
                  width: 22,
                  height: 22,
                  child: Container(
                    decoration: BoxDecoration(
                      color: AppColors.accent,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 2),
                      boxShadow: [BoxShadow(color: AppColors.accent.withValues(alpha: 0.7), blurRadius: 12, spreadRadius: 2)],
                    ),
                  ),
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
                  Text(context.l10n.t('title.liveRadar'), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  const Spacer(),
                  _roundBtn(Icons.my_location_rounded, () => _map.move(LatLng(place.latitude, place.longitude), 7)),
                ],
              ),
            ),
          ),

          // Layer selector
          PositionedDirectional(
            top: MediaQuery.of(context).padding.top + 54,
            start: 16,
            child: _LayerSelector(layer: _layer, onChange: (l) => setState(() => _layer = l)),
          ),

          // Timeline
          if (_layer == RadarLayer.precip && d != null && d.radar.isNotEmpty)
            Positioned(
              left: 16,
              right: 16,
              bottom: 100,
              child: _Timeline(
                playing: _playing,
                frame: _frame,
                count: d.radar.length,
                label: activeFrame == null ? '' : DateFormat.jm().format(DateTime.fromMillisecondsSinceEpoch(activeFrame.time * 1000)),
                nowcast: activeFrame?.nowcast ?? false,
                onPlay: () => setState(() => _playing = !_playing),
                onSeek: (v) => setState(() { _playing = false; _frame = v; }),
              ),
            ),

          if (d == null)
            const Center(child: CircularProgressIndicator()),
        ],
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

class _LayerSelector extends StatelessWidget {
  final RadarLayer layer;
  final ValueChanged<RadarLayer> onChange;
  const _LayerSelector({required this.layer, required this.onChange});

  @override
  Widget build(BuildContext context) {
    final items = [
      (RadarLayer.precip, Icons.water_drop_rounded, 'Rain'),
      (RadarLayer.clouds, Icons.cloud_rounded, 'Clouds'),
    ];
    return Container(
      padding: const EdgeInsets.all(5),
      decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.border)),
      child: Column(
        children: items.map((it) {
          final active = layer == it.$1;
          return GestureDetector(
            onTap: () => onChange(it.$1),
            child: Container(
              margin: const EdgeInsets.symmetric(vertical: 2),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
              decoration: BoxDecoration(color: active ? AppColors.primary.withValues(alpha: 0.2) : Colors.transparent, borderRadius: BorderRadius.circular(11)),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Icon(it.$2, size: 17, color: active ? AppColors.primary : AppColors.inkSoft),
                const SizedBox(width: 8),
                Text(it.$3, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: active ? AppColors.primary : AppColors.inkSoft)),
              ]),
            ),
          );
        }).toList(),
      ),
    );
  }
}

class _Timeline extends StatelessWidget {
  final bool playing;
  final int frame;
  final int count;
  final String label;
  final bool nowcast;
  final VoidCallback onPlay;
  final ValueChanged<int> onSeek;
  const _Timeline({
    required this.playing,
    required this.frame,
    required this.count,
    required this.label,
    required this.nowcast,
    required this.onPlay,
    required this.onSeek,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(color: AppColors.surface.withValues(alpha: 0.9), borderRadius: BorderRadius.circular(18), border: Border.all(color: AppColors.border)),
      child: Row(
        children: [
          GestureDetector(
            onTap: onPlay,
            child: Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.2), borderRadius: BorderRadius.circular(12)),
              child: Icon(playing ? Icons.pause_rounded : Icons.play_arrow_rounded, color: AppColors.primary),
            ),
          ),
          Expanded(
            child: Slider(
              value: frame.toDouble(),
              min: 0,
              max: (count - 1).toDouble(),
              onChanged: (v) => onSeek(v.round()),
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
            decoration: BoxDecoration(color: nowcast ? AppColors.accent.withValues(alpha: 0.2) : AppColors.border, borderRadius: BorderRadius.circular(9)),
            child: Text('${nowcast ? '+' : ''}$label', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: nowcast ? AppColors.accent : AppColors.inkSoft)),
          ),
        ],
      ),
    );
  }
}
