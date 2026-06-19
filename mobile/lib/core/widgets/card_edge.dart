import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'glass_card.dart';

/// Animated accent border — a Flutter port of the web `CardEdge` (.card-edge*)
/// variants:
///  - [ring]    static tinted gradient edge (lit from the top-left), cheapest.
///  - [breathe] the ring with a slow opacity pulse (4.2s).
///  - [spin]    a conic arc that orbits the ring (7s).
///  - [aurora]  an always-on slow three-hue drift (26s), for the hero card.
///
/// The colour comes from the live weather accent ([color] == the web `--edge`).
enum CardEdgeVariant { ring, breathe, spin, aurora }

class CardEdge extends StatefulWidget {
  final Color color;
  final CardEdgeVariant variant;
  final double radius;
  final double width;

  const CardEdge({
    super.key,
    required this.color,
    this.variant = CardEdgeVariant.ring,
    this.radius = 26,
    this.width = 1.5,
  });

  @override
  State<CardEdge> createState() => _CardEdgeState();
}

class _CardEdgeState extends State<CardEdge> with SingleTickerProviderStateMixin {
  AnimationController? _c;

  Duration? get _period {
    switch (widget.variant) {
      case CardEdgeVariant.spin:
        return const Duration(seconds: 7);
      case CardEdgeVariant.aurora:
        return const Duration(seconds: 26);
      case CardEdgeVariant.breathe:
        return const Duration(milliseconds: 4200);
      case CardEdgeVariant.ring:
        return null;
    }
  }

  @override
  void initState() {
    super.initState();
    final p = _period;
    if (p != null) {
      _c = AnimationController(vsync: this, duration: p);
      if (widget.variant == CardEdgeVariant.breathe) {
        _c!.repeat(reverse: true);
      } else {
        _c!.repeat();
      }
    }
  }

  @override
  void dispose() {
    _c?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = _c;
    if (c == null) {
      return CustomPaint(
        painter: _EdgePainter(widget.color, widget.variant, widget.radius, widget.width, 0, 1),
      );
    }
    return AnimatedBuilder(
      animation: c,
      builder: (_, _) {
        final t = c.value;
        final opacity = widget.variant == CardEdgeVariant.breathe
            ? 0.5 + 0.42 * t
            : 1.0;
        return CustomPaint(
          painter: _EdgePainter(
              widget.color, widget.variant, widget.radius, widget.width, t, opacity),
        );
      },
    );
  }
}

class _EdgePainter extends CustomPainter {
  final Color color;
  final CardEdgeVariant variant;
  final double radius;
  final double width;
  final double t; // 0..1 turns / phase
  final double opacity;

  _EdgePainter(this.color, this.variant, this.radius, this.width, this.t, this.opacity);

  Color get _white => Color.lerp(color, Colors.white, 0.14)!;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Rect.fromLTWH(width / 2, width / 2, size.width - width, size.height - width);
    final rrect = RRect.fromRectAndRadius(rect, Radius.circular(radius));
    final path = Path()..addRRect(rrect);

    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width;

    switch (variant) {
      case CardEdgeVariant.ring:
      case CardEdgeVariant.breathe:
        paint.shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            _white.withValues(alpha: opacity),
            color.withValues(alpha: 0.4 * opacity),
            color.withValues(alpha: 0.14 * opacity),
          ],
          stops: const [0, 0.52, 1],
        ).createShader(rect);
        canvas.drawPath(path, paint);
      case CardEdgeVariant.spin:
        final transparent = color.withValues(alpha: 0);
        paint.shader = SweepGradient(
          colors: [
            _white,
            transparent,
            color.withValues(alpha: 0.26),
            transparent,
            _white,
          ],
          stops: const [0, 0.22, 0.49, 0.75, 1],
          transform: GradientRotation(2 * math.pi * t),
        ).createShader(rect);
        canvas.drawPath(path, paint);
      case CardEdgeVariant.aurora:
        const cyan = Color(0xFF4CC9FF);
        const violet = Color(0xFF8B7BFF);
        // Soft outer glow.
        canvas.drawPath(
          path,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = width + 3
            ..color = color.withValues(alpha: 0.22)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6),
        );
        paint.shader = SweepGradient(
          colors: [
            _white,
            Color.lerp(color, cyan, 0.5)!,
            Color.lerp(color, violet, 0.5)!,
            _white,
            Color.lerp(color, cyan, 0.5)!,
            _white,
          ],
          stops: const [0, 0.2, 0.4, 0.55, 0.78, 1],
          transform: GradientRotation(2 * math.pi * t),
        ).createShader(rect);
        canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(_EdgePainter old) =>
      old.t != t || old.color != color || old.opacity != opacity || old.variant != variant;
}

/// A [GlassCard] with an animated accent [CardEdge] overlaid on its border.
class EdgeCard extends StatelessWidget {
  final Widget child;
  final Color edgeColor;
  final CardEdgeVariant variant;
  final EdgeInsetsGeometry padding;
  final double radius;
  final bool strong;
  final VoidCallback? onTap;

  const EdgeCard({
    super.key,
    required this.child,
    required this.edgeColor,
    this.variant = CardEdgeVariant.ring,
    this.padding = const EdgeInsets.all(18),
    this.radius = 26,
    this.strong = false,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        GlassCard(
          padding: padding,
          radius: radius,
          strong: strong,
          onTap: onTap,
          child: child,
        ),
        Positioned.fill(
          child: IgnorePointer(
            child: CardEdge(color: edgeColor, variant: variant, radius: radius),
          ),
        ),
      ],
    );
  }
}
