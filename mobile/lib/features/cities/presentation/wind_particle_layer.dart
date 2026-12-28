import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../../../core/utils/wind_vector.dart';

typedef WindSample = ({double lat, double lon, double speed, double direction});

/// Short moving trails at sampled locations; no invented direction between distant cities.
class WindParticleLayer extends StatefulWidget {
  final List<WindSample> samples;
  const WindParticleLayer({super.key, required this.samples});
  @override
  State<WindParticleLayer> createState() => _WindParticleLayerState();
}

class _WindParticleLayerState extends State<WindParticleLayer> with SingleTickerProviderStateMixin {
  late final AnimationController _animation;
  late final AppLifecycleListener _lifecycle;
  bool _visible = true;
  bool _motion = false;

  @override
  void initState() {
    super.initState();
    _animation = AnimationController(vsync: this, duration: const Duration(seconds: 5));
    _visible = WidgetsBinding.instance.lifecycleState == null || WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed;
    _lifecycle = AppLifecycleListener(onStateChange: (state) {
      _visible = state == AppLifecycleState.resumed;
      _sync();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _motion = TickerMode.valuesOf(context).enabled && !MediaQuery.disableAnimationsOf(context);
    _sync();
  }

  @override
  void didUpdateWidget(WindParticleLayer oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  void _sync() {
    final run = _visible && _motion && widget.samples.any((s) => s.speed.isFinite && s.speed >= 1 && s.direction.isFinite);
    if (run && !_animation.isAnimating) _animation.repeat();
    if (!run && _animation.isAnimating) _animation.stop();
  }

  @override
  void dispose() {
    _lifecycle.dispose();
    _animation.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final camera = MapCamera.of(context);
    final trails = <({Offset origin, Offset vector, double speed})>[];
    for (final sample in widget.samples.take(80)) {
      if (!sample.lat.isFinite || !sample.lon.isFinite || !sample.speed.isFinite || !sample.direction.isFinite || sample.speed < 1) continue;
      final wind = windVector(1, sample.direction);
      final origin = camera.latLngToScreenOffset(LatLng(sample.lat, sample.lon));
      final next = camera.latLngToScreenOffset(LatLng(
        (sample.lat + wind.north * .01).clamp(-85.0, 85.0),
        sample.lon + wind.east * .01 / math.max(.1, math.cos(sample.lat * math.pi / 180)),
      ));
      final delta = next - origin;
      if (delta.distance < .001) continue;
      trails.add((origin: origin, vector: delta / delta.distance, speed: sample.speed));
    }
    return IgnorePointer(child: ExcludeSemantics(child: RepaintBoundary(child: CustomPaint(
      size: Size.infinite,
      painter: _WindPainter(_animation, trails),
    ))));
  }
}

class _WindPainter extends CustomPainter {
  final Animation<double> animation;
  final List<({Offset origin, Offset vector, double speed})> trails;
  _WindPainter(this.animation, this.trails) : super(repaint: animation);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    final outline = Paint()..color = const Color(0xAA102030)..strokeWidth = 3..strokeCap = StrokeCap.round;
    final paint = Paint()..color = const Color(0xDDEFFFFF)..strokeWidth = 1.4..strokeCap = StrokeCap.round;
    for (var i = 0; i < trails.length; i++) {
      final t = trails[i];
      for (var j = 0; j < 3; j++) {
        final phase = (animation.value + j / 3 + i * .17) % 1;
        final travel = 20 + t.speed.clamp(0, 80) * .6;
        final tip = t.origin + t.vector * ((phase - .5) * travel);
        final tail = tip - t.vector * 8;
        canvas.drawLine(tail, tip, outline);
        canvas.drawLine(tail, tip, paint);
      }
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_WindPainter oldDelegate) => oldDelegate.trails != trails;
}
