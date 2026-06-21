import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../utils/weather_codes.dart';

/// Transparent, screen-space precipitation/snow/fog/lightning overlay for maps —
/// a port of the web `MapWeatherFx`. Renders nothing for calm conditions
/// (clear/partly/cloudy), so it can be dropped straight into a flutter_map
/// `children` list between the tile layer and the marker layer.
class MapWeatherFx extends StatefulWidget {
  final WeatherKind kind;
  final bool isDay;
  const MapWeatherFx({super.key, required this.kind, this.isDay = true});

  static bool _active(WeatherKind k) =>
      k == WeatherKind.rain ||
      k == WeatherKind.drizzle ||
      k == WeatherKind.thunder ||
      k == WeatherKind.snow ||
      k == WeatherKind.fog;

  @override
  State<MapWeatherFx> createState() => _MapWeatherFxState();
}

class _MapWeatherFxState extends State<MapWeatherFx>
    with SingleTickerProviderStateMixin {
  late final AnimationController _c =
      AnimationController(vsync: this, duration: const Duration(seconds: 6));
  late final List<_P> _particles = List.generate(120, (_) => _P.random(_rng));
  final _rng = math.Random(11);

  @override
  void initState() {
    super.initState();
    if (MapWeatherFx._active(widget.kind)) _c.repeat();
  }

  @override
  void didUpdateWidget(MapWeatherFx old) {
    super.didUpdateWidget(old);
    final needs = MapWeatherFx._active(widget.kind);
    if (needs && !_c.isAnimating) {
      _c.repeat();
    } else if (!needs && _c.isAnimating) {
      _c.stop();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!MapWeatherFx._active(widget.kind)) return const SizedBox.shrink();
    return IgnorePointer(
      child: RepaintBoundary(
        child: AnimatedBuilder(
          animation: _c,
          builder: (_, _) => CustomPaint(
            size: Size.infinite,
            painter: _FxPainter(
              t: _c.value,
              particles: _particles,
              kind: widget.kind,
              accent: kindAccent(widget.kind, isDay: widget.isDay),
            ),
          ),
        ),
      ),
    );
  }
}

class _P {
  final double x, phase, speed, size, drift;
  const _P(this.x, this.phase, this.speed, this.size, this.drift);
  factory _P.random(math.Random r) => _P(
        r.nextDouble(),
        r.nextDouble(),
        2 + r.nextDouble() * 3,
        1 + r.nextDouble() * 2,
        -0.5 + r.nextDouble(),
      );
}

class _FxPainter extends CustomPainter {
  final double t;
  final List<_P> particles;
  final WeatherKind kind;
  final Color accent;
  _FxPainter({required this.t, required this.particles, required this.kind, required this.accent});

  @override
  void paint(Canvas canvas, Size size) {
    final thunder = kind == WeatherKind.thunder;
    final snow = kind == WeatherKind.snow;
    final fog = kind == WeatherKind.fog;
    final precip = kind == WeatherKind.rain || kind == WeatherKind.drizzle || thunder;
    final heavy = kind == WeatherKind.rain || thunder;

    if (thunder) {
      final phase = (t * 3) % 1;
      if (phase > 0.92 && phase < 0.97) {
        canvas.drawRect(Offset.zero & size, Paint()..color = const Color(0x33C8D2FF));
      }
    }

    if (fog) {
      for (var i = 0; i < 5; i++) {
        final w = math.sin((t / (3 + i * 0.4) + i * 0.3) * 2 * math.pi);
        final y = size.height * (0.2 + i * 0.16);
        canvas.drawRect(
          Rect.fromLTWH(0, y, size.width, 26),
          Paint()
            ..color = const Color(0xFFC4D2EC).withValues(alpha: 0.06 + 0.05 * ((w + 1) / 2))
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 16),
        );
      }
      return;
    }

    final count = snow ? 70 : (heavy ? 110 : 70);
    if (snow) {
      final p = Paint()..color = const Color(0xCCE1EEFF);
      for (var i = 0; i < count; i++) {
        final part = particles[i % particles.length];
        final y = ((t * part.speed + part.phase) % 1) * size.height;
        final x = (part.x + math.sin(t * 6.28 + part.phase * 6.28) * 0.02) * size.width;
        canvas.drawCircle(Offset(x, y), part.size, p);
      }
    } else if (precip) {
      final p = Paint()
        ..color = Color.fromRGBO(150, 190, 255, heavy ? 0.4 : 0.3)
        ..strokeWidth = 1.2
        ..strokeCap = StrokeCap.round;
      final len = heavy ? 16.0 : 11.0;
      for (var i = 0; i < count; i++) {
        final part = particles[i % particles.length];
        final y = ((t * part.speed * 1.6 + part.phase) % 1) * (size.height + len) - len;
        final x = part.x * size.width;
        canvas.drawLine(Offset(x, y), Offset(x - 3, y - len), p);
      }
    }
  }

  @override
  bool shouldRepaint(_FxPainter old) => true;
}
