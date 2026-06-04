import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter/material.dart';

import '../utils/weather_codes.dart';

/// A self-contained, hand-drawn animated weather icon.
///
/// Mirrors the web `AnimatedWeatherIcon`: a sun with rotating rays (warmer +
/// heat shimmer when it is hot), a moon with twinkling stars at night, drifting
/// clouds, falling rain (heavier for the heavy WMO codes), drifting snow, a
/// flashing thunder bolt, drifting fog lines, and a wind-streak overlay when it
/// is breezy.
///
/// Everything is painted on a virtual 64x64 canvas (matching the web SVG
/// viewBox) and scaled to [size], so the geometry constants line up 1:1 with
/// the reference component. Driven by a single [AnimationController]; each piece
/// derives its own phase from the shared elapsed time so the individual periods
/// match the web (e.g. rays rotate every 26s, the bolt flashes every 2.6s).
class AnimatedWeatherIcon extends StatefulWidget {
  /// Open-Meteo WMO weather code.
  final int code;

  /// Daytime drives the sun-vs-moon variants.
  final bool isDay;

  /// Current temperature in °C — drives the "hot sun" variant (clear day, ≥30).
  final double? temperature;

  /// Wind speed in km/h — adds drifting wind streaks when breezy (≥26).
  final double? windSpeed;

  /// Rendered edge length, in logical pixels.
  final double size;

  /// When true, stacks a soft blurred copy tinted with the condition accent
  /// behind the crisp icon (matching `WeatherGlyph`'s glow).
  final bool glow;

  /// Accessible description, e.g. the localized condition ("Bewölkt").
  final String? semanticLabel;

  const AnimatedWeatherIcon({
    super.key,
    required this.code,
    this.isDay = true,
    this.temperature,
    this.windSpeed,
    this.size = 64,
    this.glow = false,
    this.semanticLabel,
  });

  @override
  State<AnimatedWeatherIcon> createState() => _AnimatedWeatherIconState();
}

class _AnimatedWeatherIconState extends State<AnimatedWeatherIcon>
    with SingleTickerProviderStateMixin {
  /// One long loop period; every piece's period divides into elapsed seconds,
  /// so the exact value only needs to be large and smooth.
  static const _loop = Duration(seconds: 60);

  late final AnimationController _c = AnimationController(
    vsync: this,
    duration: _loop,
  );

  @override
  void initState() {
    super.initState();
    _c.repeat();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final kind = weatherKind(widget.code);
    final heavy = widget.code == 65 || widget.code == 82 || widget.code == 99;
    final hot =
        kind == WeatherKind.clear &&
        widget.isDay &&
        widget.temperature != null &&
        widget.temperature! >= 30;
    final windy =
        widget.windSpeed != null &&
        widget.windSpeed! >= 26 &&
        kind != WeatherKind.thunder;

    Widget painted({required bool blurred}) => AnimatedBuilder(
      animation: _c,
      builder: (_, _) => CustomPaint(
        size: Size.square(widget.size),
        painter: _WeatherIconPainter(
          seconds: _c.value * _loop.inSeconds,
          kind: kind,
          isDay: widget.isDay,
          heavy: heavy,
          hot: hot,
          windy: windy,
          blurred: blurred,
          accent: kindAccent(kind, isDay: widget.isDay),
        ),
      ),
    );

    Widget icon = painted(blurred: false);
    if (widget.glow) {
      icon = Stack(
        alignment: Alignment.center,
        children: [
          ImageFiltered(
            imageFilter: ImageFilter.blur(sigmaX: 9, sigmaY: 9),
            child: painted(blurred: true),
          ),
          icon,
        ],
      );
    }

    return Semantics(
      label: widget.semanticLabel,
      image: true,
      child: SizedBox.square(dimension: widget.size, child: icon),
    );
  }
}

/// Paints a single frame of the icon on a 64x64 virtual canvas scaled to [size].
class _WeatherIconPainter extends CustomPainter {
  final double seconds;
  final WeatherKind kind;
  final bool isDay;
  final bool heavy;
  final bool hot;
  final bool windy;

  /// When true, draws only the tinted silhouette used behind the glow (a flat
  /// [accent]-coloured pass; the blur is applied by the parent ImageFiltered).
  final bool blurred;
  final Color accent;

  const _WeatherIconPainter({
    required this.seconds,
    required this.kind,
    required this.isDay,
    required this.heavy,
    required this.hot,
    required this.windy,
    required this.blurred,
    required this.accent,
  });

  // --- palette (mirrors the web component) ---
  static const _sunCore = Color(0xFFFFD24C);
  static const _sunRay = Color(0xFFFFD874);
  static const _hotCore = Color(0xFFFF7A36);
  static const _hotRay = Color(0xFFFF9D4D);
  static const _moon = Color(0xFFDFE7FF);
  static const _star = Color(0xFFCDD9FF);
  static const _cloudHi = Color(0xFFF2F6FF);
  static const _cloudLo = Color(0xFFC6D4EC);
  static const _rainColor = Color(0xFF74BBFF);
  static const _snowColor = Color(0xFFDCEBFF);
  static const _boltColor = Color(0xFFFFD24C);
  static const _fogColor = Color(0xFFC4D2EC);
  static const _windColor = Color(0xFFBCD6FF);

  // --- static geometry on the 64x64 grid (hoisted so the hot-path Path
  //     construction stays const-friendly and allocation-light) ---
  static final _moonDiscs = [
    Rect.fromCircle(center: const Offset(40, 33), radius: 13),
    Rect.fromCircle(center: const Offset(34, 33), radius: 10),
  ];
  static const _stars = [Offset(20, 22), Offset(24, 38), Offset(46, 18)];
  static final _cloudShadow = [
    Rect.fromCircle(center: const Offset(32, 39), radius: 16),
    Rect.fromCircle(center: const Offset(37, 33), radius: 9.5),
  ];
  static final _cloudBody = [
    const Rect.fromLTWH(15, 25.5, 34, 21), // body ellipse (centre 32,36)
    Rect.fromCircle(center: const Offset(23, 32), radius: 8),
    Rect.fromCircle(center: const Offset(37, 30), radius: 9.5),
    Rect.fromCircle(center: const Offset(44, 35), radius: 7),
  ];
  static const _cloudGradientRect = Rect.fromLTWH(15, 22, 36, 24);

  @override
  void paint(Canvas canvas, Size size) {
    // Scale the 64x64 virtual coordinate system onto the real size.
    canvas.scale(size.width / 64.0, size.height / 64.0);

    switch (kind) {
      case WeatherKind.clear:
        if (isDay) {
          _sun(canvas, hot: hot);
        } else {
          _moonFull(canvas);
        }
      case WeatherKind.partly:
        canvas.save();
        canvas.translate(-6, -6);
        canvas.scale(0.78);
        if (isDay) {
          _sun(canvas, hot: false);
        } else {
          _moonFull(canvas);
        }
        canvas.restore();
        _cloud(canvas, dy: 2, drift: true);
      case WeatherKind.cloudy:
        canvas.save();
        canvas.translate(-8, -7);
        canvas.scale(0.82);
        _cloud(canvas, dy: 0, drift: true, opacity: 0.5);
        canvas.restore();
        _cloud(canvas, dy: 3, drift: true);
      case WeatherKind.fog:
        canvas.save();
        canvas.translate(0, -6);
        _cloud(canvas, dy: 0, drift: false, opacity: 0.85);
        canvas.restore();
        _fog(canvas);
      case WeatherKind.drizzle:
        _cloud(canvas, dy: 0, drift: true);
        _rain(canvas, heavy: false);
      case WeatherKind.rain:
        _cloud(canvas, dy: 0, drift: true);
        _rain(canvas, heavy: heavy);
      case WeatherKind.snow:
        _cloud(canvas, dy: 0, drift: true);
        _snow(canvas);
      case WeatherKind.thunder:
        _cloud(canvas, dy: 0, drift: true);
        _lightning(canvas);
        _rain(canvas, heavy: false);
    }

    if (windy) _windStreaks(canvas);
  }

  // ------------------------------ helpers ------------------------------

  /// Sine oscillation in [-1, 1] with the given period (seconds); stands in for
  /// the web's `ease: "easeInOut"` ping-pong loops (drift, pulse, twinkle).
  double _wave(double period, [double phase = 0]) {
    final p = ((seconds / period) + phase) % 1.0;
    return math.sin(p * 2 * math.pi);
  }

  /// Monotonic 0..1 ramp with the given period (seconds) — for falling drops.
  double _ramp(double period, [double phase = 0]) =>
      ((seconds / period) + phase) % 1.0;

  Paint _fill(Color color, {double opacity = 1}) => Paint()
    ..style = PaintingStyle.fill
    ..color = (blurred ? accent : color).withValues(alpha: opacity);

  Paint _stroke(
    Color color,
    double width, {
    double opacity = 1,
    StrokeCap cap = StrokeCap.round,
  }) => Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = cap
    ..color = (blurred ? accent : color).withValues(alpha: opacity);

  // --------------------------------- sun --------------------------------

  void _sun(Canvas canvas, {required bool hot}) {
    final core = hot ? _hotCore : _sunCore;
    final ray = hot ? _hotRay : _sunRay;
    const cx = 32.0, cy = 30.0;

    // Rotating rays: web rotates 360° over 26s (16s when hot), linear.
    final rot = (seconds / (hot ? 16.0 : 26.0)) % 1.0 * 2 * math.pi;
    final rayPaint = _stroke(ray, 3);
    for (var i = 0; i < 8; i++) {
      final a = i * math.pi / 4 + rot;
      final dx = math.cos(a), dy = math.sin(a);
      canvas.drawLine(
        Offset(cx + dx * 14, cy + dy * 14),
        Offset(cx + dx * 20, cy + dy * 20),
        rayPaint,
      );
    }

    // Pulsing core (scale + opacity), period 2.6s (1.3s when hot).
    final pulse = _wave(hot ? 1.3 : 2.6); // -1..1
    final scale = 1 + (hot ? 0.13 : 0.06) * ((pulse + 1) / 2);
    final coreOpacity = 0.92 + 0.08 * ((pulse + 1) / 2);
    canvas.drawCircle(
      const Offset(cx, cy),
      9.5 * scale,
      _fill(core, opacity: coreOpacity),
    );

    // Heat shimmer: three rising wavy strokes when hot.
    if (hot) {
      for (var i = 0; i < 3; i++) {
        final rise = _ramp(1.7, i * 0.3); // 0..1
        final y = lerpDouble(2, -5, rise)!;
        final op = math.sin(rise * math.pi) * 0.85; // 0→0.85→0
        if (op <= 0) continue;
        final x0 = 22.0 + i * 9.0;
        final path = Path()
          ..moveTo(x0, 50 + y)
          ..relativeQuadraticBezierTo(3, -3, 0, -6)
          ..relativeQuadraticBezierTo(-3, -3, 0, -6);
        canvas.drawPath(path, _stroke(_hotRay, 2, opacity: op));
      }
    }
  }

  // -------------------------------- moon --------------------------------

  void _moonFull(Canvas canvas) {
    // Crescent: outer disc minus an offset disc (even-odd), matching the web
    // path "M40 22 a13 13 0 1 0 0 22 a10 10 0 0 1 0 -22 z".
    final breathe = (_wave(4) + 1) / 2; // 0..1
    final moonOpacity = 0.9 + 0.1 * breathe;
    final path = Path()
      ..addOval(_moonDiscs[0])
      ..addOval(_moonDiscs[1])
      ..fillType = PathFillType.evenOdd;
    canvas.drawPath(path, _fill(_moon, opacity: moonOpacity));

    // Twinkling stars.
    for (var i = 0; i < _stars.length; i++) {
      final tw = (_wave(2 + i * 0.6, i * 0.4) + 1) / 2; // 0..1
      final op = lerpDouble(0.2, 1.0, tw)!;
      final r = lerpDouble(0.8, 1.2, tw)! * 1.4;
      canvas.drawCircle(_stars[i], r, _fill(_star, opacity: op));
    }
  }

  // -------------------------------- cloud -------------------------------

  void _cloud(
    Canvas canvas, {
    required double dy,
    required bool drift,
    double opacity = 1,
  }) {
    final shift = drift ? _wave(6) * 1.5 : 0.0; // ±1.5 over 6s
    canvas.save();
    canvas.translate(shift, dy);

    // Soft drop shadow under the cloud (skipped on the blurred glow pass).
    if (!blurred) {
      final shadow = Path()
        ..addOval(_cloudShadow[0])
        ..addOval(_cloudShadow[1]);
      canvas.drawPath(
        shadow,
        Paint()
          ..color = const Color(0x730A1228)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4)
          ..style = PaintingStyle.fill,
      );
    }

    // Cloud body: a vertical light→muted gradient, like the web linearGradient.
    final cloud = Path()
      ..addOval(_cloudBody[0])
      ..addOval(_cloudBody[1])
      ..addOval(_cloudBody[2])
      ..addOval(_cloudBody[3]);

    final paint = Paint()..style = PaintingStyle.fill;
    if (blurred) {
      paint.color = accent.withValues(alpha: opacity);
    } else {
      paint.shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [_cloudHi, _cloudLo],
      ).createShader(_cloudGradientRect);
      // Modulating by white-with-alpha fades the whole gradient uniformly
      // (used for the faint back-cloud layers); the shader's colours win over
      // any `paint.color`, so opacity has to go through the colour filter.
      if (opacity < 1) {
        paint.colorFilter = ColorFilter.mode(
          const Color(0xFFFFFFFF).withValues(alpha: opacity),
          BlendMode.modulate,
        );
      }
    }
    canvas.drawPath(cloud, paint);
    canvas.restore();
  }

  // -------------------------------- rain --------------------------------

  void _rain(Canvas canvas, {required bool heavy}) {
    final xs = heavy
        ? const [22.0, 28.0, 34.0, 40.0, 46.0]
        : const [25.0, 32.0, 39.0];
    final period = heavy ? 0.7 : 0.95;
    for (var i = 0; i < xs.length; i++) {
      final r = _ramp(period, -i * 0.16); // 0..1 staggered
      final y = r * 11; // falls 11px
      final op = math.sin(r * math.pi); // 0→1→0
      if (op <= 0) continue;
      final x = xs[i];
      canvas.drawLine(
        Offset(x, 46 + y),
        Offset(x - 2, 51 + y),
        _stroke(_rainColor, 2.4, opacity: op),
      );
    }
  }

  // -------------------------------- snow --------------------------------

  void _snow(Canvas canvas) {
    const xs = [25.0, 32.0, 39.0];
    for (var i = 0; i < xs.length; i++) {
      final r = _ramp(2.4, -i * 0.45); // 0..1
      final y = r * 13;
      // Side-to-side drift: 0 → +2.5 → -2.5 → 0 across the fall.
      final driftX = math.sin(r * 2 * math.pi) * 2.5;
      // Fade in/out at the ends (opacity 0→1→1→0).
      final op = (math.sin(r * math.pi) * 1.4).clamp(0.0, 1.0);
      if (op <= 0) continue;
      canvas.drawCircle(
        Offset(xs[i] + driftX, 47 + y),
        1.9,
        _fill(_snowColor, opacity: op),
      );
    }
  }

  // ------------------------------ lightning -----------------------------

  void _lightning(Canvas canvas) {
    // Flash envelope over 2.6s: dark, then a double strobe, then dark.
    // Keyframes mirror the web (times 0.45/0.5/0.55/0.6/0.7 → opacity
    // 0,1,0.25,1,0): a short dark hold, a double strobe, then dark again.
    final p = _ramp(2.6);
    final double op;
    if (p < 0.45) {
      op = 0;
    } else if (p < 0.5) {
      op = 1;
    } else if (p < 0.55) {
      op = 0.25;
    } else if (p < 0.6) {
      op = 1;
    } else {
      op = 0;
    }
    if (op <= 0) return;

    // Bolt path "M33 43 l-7 10 h5 l-3 8 l11 -13 h-6 l4 -5 z".
    final bolt = Path()
      ..moveTo(33, 43)
      ..relativeLineTo(-7, 10)
      ..relativeLineTo(5, 0)
      ..relativeLineTo(-3, 8)
      ..relativeLineTo(11, -13)
      ..relativeLineTo(-6, 0)
      ..relativeLineTo(4, -5)
      ..close();

    if (!blurred) {
      canvas.drawPath(
        bolt,
        Paint()
          ..color = _boltColor.withValues(alpha: op * 0.8)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3)
          ..style = PaintingStyle.fill,
      );
    }
    canvas.drawPath(bolt, _fill(_boltColor, opacity: op));
  }

  // --------------------------------- fog --------------------------------

  void _fog(Canvas canvas) {
    const ys = [34.0, 41.0, 48.0];
    for (var i = 0; i < ys.length; i++) {
      final w = _wave(3 + i * 0.5, i * 0.3); // -1..1
      final shift = w * 3.5; // ±3.5
      final op = lerpDouble(0.35, 0.7, (w + 1) / 2)!;
      canvas.drawLine(
        Offset(16 + shift, ys[i]),
        Offset(48 + shift, ys[i]),
        _stroke(_fogColor, 3, opacity: op),
      );
    }
  }

  // ------------------------------ wind streaks --------------------------

  void _windStreaks(Canvas canvas) {
    // Two curls with a hooked end, drifting and pulsing (web WindStreaks).
    const lengths = [24.0, 16.0];
    const ys = [18.0, 30.0];
    for (var i = 0; i < lengths.length; i++) {
      final w = _wave(2.6 + i * 0.6, i * 0.3); // -1..1
      final shift = w * 4; // ±4
      final op = lerpDouble(0.45, 0.95, (w + 1) / 2)!;
      final len = lengths[i];
      final y = ys[i];
      final path = Path()
        ..moveTo(12 + shift, y)
        ..relativeLineTo(len, 0)
        ..relativeArcToPoint(
          const Offset(-4.5, -4.5),
          radius: const Radius.circular(4.5),
          largeArc: true,
          clockwise: false,
        );
      canvas.drawPath(path, _stroke(_windColor, 2.6, opacity: op));
    }
  }

  @override
  bool shouldRepaint(_WeatherIconPainter old) =>
      old.seconds != seconds ||
      old.kind != kind ||
      old.isDay != isDay ||
      old.heavy != heavy ||
      old.hot != hot ||
      old.windy != windy ||
      old.blurred != blurred ||
      old.accent != accent;
}
