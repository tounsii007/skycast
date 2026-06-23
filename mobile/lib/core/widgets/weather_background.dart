import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../utils/weather_codes.dart';

/// Dynamic, weather-reactive background: gradient + animated particles + glow.
class WeatherBackground extends StatefulWidget {
  final WeatherKind kind;
  final bool isDay;
  final Widget child;
  const WeatherBackground({
    super.key,
    required this.kind,
    required this.isDay,
    required this.child,
  });

  @override
  State<WeatherBackground> createState() => _WeatherBackgroundState();
}

class _WeatherBackgroundState extends State<WeatherBackground>
    with SingleTickerProviderStateMixin {
  late final AnimationController _c;
  late final List<_Particle> _particles;
  final _rng = math.Random(7);

  static bool _animated(WeatherKind k) =>
      k == WeatherKind.rain || k == WeatherKind.drizzle || k == WeatherKind.thunder || k == WeatherKind.snow;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: const Duration(seconds: 6));
    _particles = List.generate(160, (_) => _Particle.random(_rng));
    // Only run the ticker when there are particles to draw — clear/cloudy skies
    // stay idle (saves frames and lets the UI settle).
    if (_animated(widget.kind)) _c.repeat();
  }

  @override
  void didUpdateWidget(WeatherBackground old) {
    super.didUpdateWidget(old);
    final needs = _animated(widget.kind);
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
    final precip = widget.kind == WeatherKind.rain ||
        widget.kind == WeatherKind.drizzle ||
        widget.kind == WeatherKind.thunder;
    final snow = widget.kind == WeatherKind.snow;
    final thunder = widget.kind == WeatherKind.thunder;

    return Stack(
      fit: StackFit.expand,
      children: [
        // Base gradient
        DecoratedBox(decoration: BoxDecoration(gradient: _gradient())),
        // Sun / moon glow
        if (widget.kind == WeatherKind.clear || widget.kind == WeatherKind.partly)
          Positioned(
            top: -90,
            right: -40,
            child: Container(
              width: 320,
              height: 320,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: widget.isDay
                      ? [const Color(0x8CFFD678), const Color(0x00FFB85A)]
                      : [const Color(0x66BACEFF), const Color(0x008CAAFF)],
                ),
              ),
            ),
          ),
        // Particles + lightning
        if (precip || snow || thunder)
          RepaintBoundary(
            child: AnimatedBuilder(
              animation: _c,
              builder: (_, _) => CustomPaint(
                painter: _WeatherPainter(
                  t: _c.value,
                  particles: _particles,
                  snow: snow,
                  heavy: widget.kind == WeatherKind.rain || thunder,
                  precip: precip,
                  thunder: thunder,
                  light: AppColors.isLight,
                ),
              ),
            ),
          ),
        // Vignette — darkens the edges on dark, a soft cool wash on light.
        DecoratedBox(
          decoration: BoxDecoration(
            gradient: RadialGradient(
              center: Alignment.topCenter,
              radius: 1.3,
              colors: AppColors.isLight
                  ? const [Color(0x00000000), Color(0x141B3A6B)]
                  : const [Color(0x00000000), Color(0x8C020409)],
              stops: const [0.55, 1],
            ),
          ),
        ),
        widget.child,
      ],
    );
  }

  Gradient _gradient() => AppColors.isLight ? _lightGradient() : _darkGradient();

  Gradient _darkGradient() {
    final day = widget.isDay;
    switch (widget.kind) {
      case WeatherKind.clear:
        return RadialGradient(
          center: const Alignment(0.6, -1.1),
          radius: 1.5,
          colors: day
              ? const [Color(0xFF2A4A95), Color(0xFF0B1430), Color(0xFF040B18)]
              : const [Color(0xFF131F46), Color(0xFF0A1130), Color(0xFF040813)],
          stops: const [0, 0.45, 1],
        );
      case WeatherKind.partly:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF1B2A52), Color(0xFF0C1730), Color(0xFF040B18)],
        );
      case WeatherKind.snow:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF22325A), Color(0xFF13203B), Color(0xFF070E1E)],
        );
      case WeatherKind.thunder:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF121734), Color(0xFF0A0F24), Color(0xFF04060F)],
        );
      case WeatherKind.rain:
      case WeatherKind.drizzle:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF142039), Color(0xFF0C1628), Color(0xFF050A16)],
        );
      case WeatherKind.fog:
      case WeatherKind.cloudy:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF1B2236), Color(0xFF111A2D), Color(0xFF060B16)],
        );
    }
  }

  /// Airy daytime skies for the light theme (a darkening to a near-white base so
  /// the frosted-white cards still read). Sky hue follows the weather kind.
  Gradient _lightGradient() {
    final day = widget.isDay;
    switch (widget.kind) {
      case WeatherKind.clear:
        return RadialGradient(
          center: const Alignment(0.6, -1.1),
          radius: 1.5,
          colors: day
              ? const [Color(0xFF6FAAF5), Color(0xFFB9D8FB), Color(0xFFEAF3FF)]
              : const [Color(0xFF8FA6D8), Color(0xFFC3D3EE), Color(0xFFEAF0FA)],
          stops: const [0, 0.45, 1],
        );
      case WeatherKind.partly:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF8FBDF2), Color(0xFFC4DDF7), Color(0xFFEAF2FB)],
        );
      case WeatherKind.snow:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFBFD0E8), Color(0xFFDBE6F4), Color(0xFFF0F5FC)],
        );
      case WeatherKind.thunder:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF8088A6), Color(0xFFAEB7D0), Color(0xFFD9DEEC)],
        );
      case WeatherKind.rain:
      case WeatherKind.drizzle:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF93A8C8), Color(0xFFBFCEE2), Color(0xFFE6EDF6)],
        );
      case WeatherKind.fog:
      case WeatherKind.cloudy:
        return const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFB3BED2), Color(0xFFD3DBE8), Color(0xFFEEF2F8)],
        );
    }
  }
}

class _Particle {
  final double x; // 0..1
  final double phase; // 0..1
  final double speed; // cycles per loop
  final double size;
  final double drift;
  const _Particle(this.x, this.phase, this.speed, this.size, this.drift);

  factory _Particle.random(math.Random r) => _Particle(
        r.nextDouble(),
        r.nextDouble(),
        2 + r.nextDouble() * 3,
        1 + r.nextDouble() * 2,
        -0.5 + r.nextDouble(),
      );
}

class _WeatherPainter extends CustomPainter {
  final double t;
  final List<_Particle> particles;
  final bool snow;
  final bool heavy;
  final bool precip;
  final bool thunder;
  final bool light;
  _WeatherPainter({
    required this.t,
    required this.particles,
    required this.snow,
    required this.heavy,
    required this.precip,
    required this.thunder,
    required this.light,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (thunder) {
      final f = _flash(t);
      if (f > 0) {
        canvas.drawRect(
          Offset.zero & size,
          Paint()..color = Color.fromRGBO(200, 210, 255, f * 0.35),
        );
      }
    }

    final count = snow ? 90 : (heavy ? 150 : 90);
    if (snow) {
      // White flakes vanish on a light sky — use a soft blue-grey there.
      final p = Paint()..color = light ? const Color(0xCC6E8CBE) : const Color(0xE0E1EEFF);
      for (var i = 0; i < count; i++) {
        final part = particles[i % particles.length];
        final y = ((t * part.speed + part.phase) % 1) * size.height;
        final x = (part.x + math.sin(t * 6.28 + part.phase * 6.28) * 0.02) * size.width;
        canvas.drawCircle(Offset(x, y), part.size, p);
      }
    } else if (precip) {
      final p = Paint()
        ..color = light
            ? Color.fromRGBO(64, 104, 168, heavy ? 0.55 : 0.42)
            : Color.fromRGBO(150, 190, 255, heavy ? 0.45 : 0.35)
        ..strokeWidth = 1.3
        ..strokeCap = StrokeCap.round;
      final len = heavy ? 18.0 : 12.0;
      for (var i = 0; i < count; i++) {
        final part = particles[i % particles.length];
        final y = ((t * part.speed * 1.6 + part.phase) % 1) * (size.height + len) - len;
        final x = part.x * size.width;
        canvas.drawLine(Offset(x, y), Offset(x - 3, y - len), p);
      }
    }
  }

  double _flash(double t) {
    final phase = (t * 3) % 1;
    if (phase > 0.92 && phase < 0.97) return 1;
    return 0;
  }

  @override
  bool shouldRepaint(_WeatherPainter old) => true;
}
