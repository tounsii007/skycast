import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

/// Three-quarter circular gauge with a colored value arc.
class ArcGauge extends StatelessWidget {
  final double value;
  final double max;
  final Color color;
  final double size;
  final double thickness;
  final String label;
  final String? sublabel;

  /// Screen-reader label (e.g. "Air quality 42, Good"). When set, the gauge is
  /// announced as one node and its decorative painter/number are hidden from AT.
  final String? semanticLabel;

  const ArcGauge({
    super.key,
    required this.value,
    required this.max,
    required this.color,
    required this.label,
    this.sublabel,
    this.semanticLabel,
    this.size = 130,
    this.thickness = 10,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: semanticLabel,
      container: semanticLabel != null,
      child: ExcludeSemantics(
        excluding: semanticLabel != null,
        child: SizedBox(
      width: size,
      height: size,
      child: TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: (value / max).clamp(0, 1)),
        duration: const Duration(milliseconds: 900),
        curve: Curves.easeOutCubic,
        builder: (_, frac, _) => CustomPaint(
          painter: _GaugePainter(frac, color, thickness),
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(label, style: TextStyle(fontSize: 30, fontWeight: FontWeight.w600, color: AppColors.ink, height: 1)),
                if (sublabel != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 3),
                    child: Text(sublabel!, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
                  ),
              ],
            ),
          ),
        ),
      ),
        ),
      ),
    );
  }
}

class _GaugePainter extends CustomPainter {
  final double frac;
  final Color color;
  final double thickness;
  _GaugePainter(this.frac, this.color, this.thickness);

  static const _sweep = 270 * math.pi / 180;
  static const _start = 135 * math.pi / 180;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Rect.fromLTWH(
      thickness / 2,
      thickness / 2,
      size.width - thickness,
      size.height - thickness,
    );
    final track = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = thickness
      ..strokeCap = StrokeCap.round
      ..color = AppColors.border;
    canvas.drawArc(rect, _start, _sweep, false, track);

    final arc = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = thickness
      ..strokeCap = StrokeCap.round
      ..shader = SweepGradient(
        startAngle: _start,
        endAngle: _start + _sweep,
        colors: [color.withValues(alpha: 0.5), color],
        transform: const GradientRotation(_start),
      ).createShader(rect);
    canvas.drawArc(rect, _start, _sweep * frac, false, arc);

    // Glowing dot at the arc's leading tip — a modern progress accent.
    if (frac > 0.02) {
      final ang = _start + _sweep * frac;
      final tip = Offset(
        rect.center.dx + rect.width / 2 * math.cos(ang),
        rect.center.dy + rect.height / 2 * math.sin(ang),
      );
      canvas.drawCircle(
        tip,
        thickness * 0.9,
        Paint()
          ..color = color.withValues(alpha: 0.35)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5),
      );
      canvas.drawCircle(tip, thickness * 0.34, Paint()..color = color);
    }
  }

  @override
  bool shouldRepaint(_GaugePainter old) => old.frac != frac || old.color != color;
}
