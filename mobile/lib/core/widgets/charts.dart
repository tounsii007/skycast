import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../l10n/app_localizations.dart';
import '../theme/app_colors.dart';
import '../utils/compass.dart';

/// Shared chart primitives — faithful Flutter ports of the WEATHERVIO web
/// `ui/Sparkline`, `ui/HeatStrip`, `ui/BarSeries` and `ui/WindRose` components.
/// The radial `Gauge` already lives in `arc_gauge.dart` (ArcGauge).

typedef ColorForValue = Color Function(double value);

// --------------------------------------------------------------------------
// Small glass tooltip drawn inside a CustomPainter (value [+ time]).
// --------------------------------------------------------------------------
void _drawTooltip(
  Canvas canvas,
  Size size,
  double anchorX,
  double topY,
  String value,
  String? time,
) {
  final tp = TextPainter(textDirection: TextDirection.ltr);
  final span = TextSpan(children: [
    TextSpan(
      text: value,
      style: TextStyle(
        color: AppColors.ink,
        fontSize: 12,
        fontWeight: FontWeight.w700,
        height: 1.1,
      ),
    ),
    if (time != null)
      TextSpan(
        text: '\n$time',
        style: TextStyle(
          color: AppColors.inkDim,
          fontSize: 10,
          fontWeight: FontWeight.w500,
          height: 1.2,
        ),
      ),
  ]);
  tp.text = span;
  tp.textAlign = TextAlign.center;
  tp.layout();

  const padH = 8.0, padV = 5.0;
  final w = tp.width + padH * 2;
  final h = tp.height + padV * 2;
  var left = anchorX - w / 2;
  left = left.clamp(2.0, math.max(2.0, size.width - w - 2));
  var top = topY - h - 8;
  if (top < 0) top = topY + 8;

  final rect = RRect.fromRectAndRadius(
    Rect.fromLTWH(left, top, w, h),
    const Radius.circular(9),
  );
  canvas.drawRRect(
    rect,
    Paint()..color = const Color(0xF20A1424),
  );
  canvas.drawRRect(
    rect,
    Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = AppColors.border,
  );
  tp.paint(canvas, Offset(left + padH, top + padV));
}

Path _smoothPath(List<Offset> pts) {
  final path = Path();
  if (pts.isEmpty) return path;
  path.moveTo(pts.first.dx, pts.first.dy);
  if (pts.length < 3) {
    for (final p in pts.skip(1)) {
      path.lineTo(p.dx, p.dy);
    }
    return path;
  }
  for (var i = 0; i < pts.length - 1; i++) {
    final p0 = i == 0 ? pts[0] : pts[i - 1];
    final p1 = pts[i];
    final p2 = pts[i + 1];
    final p3 = i + 2 < pts.length ? pts[i + 2] : p2;
    final c1 = Offset(p1.dx + (p2.dx - p0.dx) / 6, p1.dy + (p2.dy - p0.dy) / 6);
    final c2 = Offset(p2.dx - (p3.dx - p1.dx) / 6, p2.dy - (p3.dy - p1.dy) / 6);
    path.cubicTo(c1.dx, c1.dy, c2.dx, c2.dy, p2.dx, p2.dy);
  }
  return path;
}

// ==========================================================================
// SPARKLINE
// ==========================================================================
class SparklineBand {
  final double from;
  final double to;
  final Color? color;
  const SparklineBand(this.from, this.to, {this.color});
}

class Sparkline extends StatefulWidget {
  final List<double> values;
  final Color? color;
  final bool fill;
  final double height;
  final double strokeWidth;
  final bool dot;
  final bool zeroBaseline;
  final SparklineBand? band;
  final List<String>? times;
  final bool interactive;
  final String Function(double)? formatValue;

  const Sparkline({
    super.key,
    required this.values,
    this.color,
    this.fill = true,
    this.height = 56,
    this.strokeWidth = 2,
    this.dot = true,
    this.zeroBaseline = false,
    this.band,
    this.times,
    this.interactive = false,
    this.formatValue,
  });

  @override
  State<Sparkline> createState() => _SparklineState();
}

class _SparklineState extends State<Sparkline>
    with SingleTickerProviderStateMixin {
  late final AnimationController _reveal;
  int? _hover;

  @override
  void initState() {
    super.initState();
    _reveal = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 950),
    )..forward();
  }

  @override
  void dispose() {
    _reveal.dispose();
    super.dispose();
  }

  void _updateHover(Offset local, double width) {
    if (!widget.interactive || widget.values.length < 2) return;
    final step = width / (widget.values.length - 1);
    final i = (local.dx / step).round().clamp(0, widget.values.length - 1);
    if (i != _hover) setState(() => _hover = i);
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      final width = c.maxWidth.isFinite ? c.maxWidth : 240.0;
      Widget chart = AnimatedBuilder(
        animation: _reveal,
        builder: (_, _) => ClipRect(
          clipper: _RevealClipper(_reveal.value),
          child: CustomPaint(
            size: Size(width, widget.height),
            painter: _SparkPainter(
              values: widget.values,
              color: widget.color ?? AppColors.accent,
              fill: widget.fill,
              strokeWidth: widget.strokeWidth,
              dot: widget.dot,
              zeroBaseline: widget.zeroBaseline,
              band: widget.band,
            ),
          ),
        ),
      );
      if (widget.interactive && _hover != null) {
        chart = Stack(children: [
          chart,
          CustomPaint(
            size: Size(width, widget.height),
            painter: _SparkOverlay(
              values: widget.values,
              color: widget.color ?? AppColors.accent,
              zeroBaseline: widget.zeroBaseline,
              hover: _hover!,
              times: widget.times,
              format: widget.formatValue,
            ),
          ),
        ]);
      }
      chart = RepaintBoundary(child: chart);
      if (!widget.interactive) {
        return SizedBox(width: width, height: widget.height, child: chart);
      }
      return GestureDetector(
        onTapDown: (d) => _updateHover(d.localPosition, width),
        onHorizontalDragUpdate: (d) => _updateHover(d.localPosition, width),
        onHorizontalDragEnd: (_) => setState(() => _hover = null),
        onTapUp: (_) => setState(() => _hover = null),
        child: SizedBox(width: width, height: widget.height, child: chart),
      );
    });
  }
}

class _RevealClipper extends CustomClipper<Rect> {
  final double progress;
  _RevealClipper(this.progress);
  @override
  Rect getClip(Size size) =>
      Rect.fromLTWH(0, 0, size.width * progress, size.height);
  @override
  bool shouldReclip(_RevealClipper old) => old.progress != progress;
}

class _SparkGeom {
  final List<Offset> pts;
  final double minV;
  final double maxV;
  _SparkGeom(this.pts, this.minV, this.maxV);
}

_SparkGeom _sparkGeom(
  List<double> values,
  Size size,
  double pad,
  bool zeroBaseline,
) {
  var minV = values.reduce(math.min);
  var maxV = values.reduce(math.max);
  if (zeroBaseline) minV = math.min(0, minV);
  final span = (maxV - minV).abs() < 1e-9 ? 1.0 : (maxV - minV);
  final stepX =
      values.length > 1 ? (size.width - pad * 2) / (values.length - 1) : 0.0;
  final pts = <Offset>[];
  for (var i = 0; i < values.length; i++) {
    final x = pad + i * stepX;
    final y = pad + (1 - (values[i] - minV) / span) * (size.height - pad * 2);
    pts.add(Offset(x, y));
  }
  return _SparkGeom(pts, minV, maxV);
}

class _SparkPainter extends CustomPainter {
  final List<double> values;
  final Color color;
  final bool fill;
  final double strokeWidth;
  final bool dot;
  final bool zeroBaseline;
  final SparklineBand? band;

  _SparkPainter({
    required this.values,
    required this.color,
    required this.fill,
    required this.strokeWidth,
    required this.dot,
    required this.zeroBaseline,
    required this.band,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (values.isEmpty) return;
    final pad = strokeWidth + 2;
    final g = _sparkGeom(values, size, pad, zeroBaseline);
    final span = (g.maxV - g.minV).abs() < 1e-9 ? 1.0 : (g.maxV - g.minV);

    // Optional reference band.
    final b = band;
    if (b != null) {
      double yFor(double v) =>
          pad + (1 - (v - g.minV) / span) * (size.height - pad * 2);
      final top = yFor(b.to);
      final bot = yFor(b.from);
      canvas.drawRect(
        Rect.fromLTRB(pad, top, size.width - pad, bot),
        Paint()..color = (b.color ?? AppColors.success).withValues(alpha: 0.12),
      );
    }

    final line = _smoothPath(g.pts);

    if (fill) {
      final area = Path.from(line)
        ..lineTo(g.pts.last.dx, size.height - pad)
        ..lineTo(g.pts.first.dx, size.height - pad)
        ..close();
      canvas.drawPath(
        area,
        Paint()
          ..shader = LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              color.withValues(alpha: 0.34),
              color.withValues(alpha: 0.10),
              color.withValues(alpha: 0),
            ],
            stops: const [0, 0.55, 1],
          ).createShader(Offset.zero & size),
      );
    }

    canvas.drawPath(
      line,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = strokeWidth
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round
        ..shader = LinearGradient(
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
          colors: [color.withValues(alpha: 0.6), color],
        ).createShader(Offset.zero & size),
    );

    if (dot) {
      final last = g.pts.last;
      canvas.drawCircle(
        last,
        5,
        Paint()
          ..color = color.withValues(alpha: 0.35)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4),
      );
      canvas.drawCircle(last, 2.6, Paint()..color = color);
    }
  }

  @override
  bool shouldRepaint(_SparkPainter old) =>
      old.values != values || old.color != color || old.band != band;
}

class _SparkOverlay extends CustomPainter {
  final List<double> values;
  final Color color;
  final bool zeroBaseline;
  final int hover;
  final List<String>? times;
  final String Function(double)? format;

  _SparkOverlay({
    required this.values,
    required this.color,
    required this.zeroBaseline,
    required this.hover,
    required this.times,
    required this.format,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final pad = 4.0;
    final g = _sparkGeom(values, size, pad, zeroBaseline);
    final p = g.pts[hover];
    canvas.drawLine(
      Offset(p.dx, pad),
      Offset(p.dx, size.height - pad),
      Paint()
        ..color = AppColors.border
        ..strokeWidth = 1,
    );
    canvas.drawCircle(p, 4, Paint()..color = color);
    canvas.drawCircle(
      p,
      4,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = AppColors.surface,
    );
    final v = format != null ? format!(values[hover]) : values[hover].toStringAsFixed(0);
    _drawTooltip(canvas, size, p.dx, p.dy, v, times != null && hover < times!.length ? times![hover] : null);
  }

  @override
  bool shouldRepaint(_SparkOverlay old) => old.hover != hover;
}

// ==========================================================================
// HEATSTRIP
// ==========================================================================
class HeatStrip extends StatefulWidget {
  final List<double> values;
  final ColorForValue colorFor;
  final List<String>? times;
  final List<bool>? isDay;
  final String Function(double)? formatValue;
  final int? tickEvery;
  final String Function(int)? tickLabel;
  final double height;

  const HeatStrip({
    super.key,
    required this.values,
    required this.colorFor,
    this.times,
    this.isDay,
    this.formatValue,
    this.tickEvery,
    this.tickLabel,
    this.height = 30,
  });

  @override
  State<HeatStrip> createState() => _HeatStripState();
}

class _HeatStripState extends State<HeatStrip> {
  int? _hover;

  void _hoverAt(Offset local, double width) {
    if (widget.values.isEmpty) return;
    final i = (local.dx / (width / widget.values.length))
        .floor()
        .clamp(0, widget.values.length - 1);
    if (i != _hover) setState(() => _hover = i);
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      final width = c.maxWidth.isFinite ? c.maxWidth : 320.0;
      final showTicks = widget.tickEvery != null && widget.tickLabel != null;
      return GestureDetector(
        onTapDown: (d) => _hoverAt(d.localPosition, width),
        onHorizontalDragUpdate: (d) => _hoverAt(d.localPosition, width),
        onHorizontalDragEnd: (_) => setState(() => _hover = null),
        onTapUp: (_) => setState(() => _hover = null),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              height: widget.height,
              width: width,
              child: CustomPaint(
                painter: _HeatPainter(
                  values: widget.values,
                  colorFor: widget.colorFor,
                  isDay: widget.isDay,
                  hover: _hover,
                  times: widget.times,
                  format: widget.formatValue,
                ),
              ),
            ),
            if (showTicks)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: _Ticks(
                  count: widget.values.length,
                  every: widget.tickEvery!,
                  label: widget.tickLabel!,
                ),
              ),
          ],
        ),
      );
    });
  }
}

class _HeatPainter extends CustomPainter {
  final List<double> values;
  final ColorForValue colorFor;
  final List<bool>? isDay;
  final int? hover;
  final List<String>? times;
  final String Function(double)? format;

  _HeatPainter({
    required this.values,
    required this.colorFor,
    required this.isDay,
    required this.hover,
    required this.times,
    required this.format,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (values.isEmpty) return;
    const gap = 1.0;
    final n = values.length;
    final cellW = (size.width - gap * (n - 1)) / n;
    for (var i = 0; i < n; i++) {
      final x = i * (cellW + gap);
      var color = colorFor(values[i]);
      final night = isDay != null && i < isDay!.length && !isDay![i];
      if (night) color = color.withValues(alpha: 0.5);
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(x, 0, cellW, size.height), const Radius.circular(3)),
        Paint()..color = color,
      );
    }
    if (hover != null && hover! < n) {
      final x = hover! * (cellW + gap);
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(x, 0, cellW, size.height), const Radius.circular(3)),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5
          ..color = const Color(0xD9FFFFFF),
      );
      final v = format != null ? format!(values[hover!]) : values[hover!].toStringAsFixed(0);
      _drawTooltip(canvas, size, x + cellW / 2, 0, v,
          times != null && hover! < times!.length ? times![hover!] : null);
    }
  }

  @override
  bool shouldRepaint(_HeatPainter old) => old.values != values || old.hover != hover;
}

// ==========================================================================
// BARSERIES
// ==========================================================================
class BarSeries extends StatefulWidget {
  final List<double> values;
  final double? max;
  final Color? color;
  final Color Function(double value, int i)? colorFor;
  final List<String>? times;
  final String Function(double)? formatValue;
  final int? tickEvery;
  final String Function(int)? tickLabel;
  final double height;

  const BarSeries({
    super.key,
    required this.values,
    this.max,
    this.color,
    this.colorFor,
    this.times,
    this.formatValue,
    this.tickEvery,
    this.tickLabel,
    this.height = 44,
  });

  @override
  State<BarSeries> createState() => _BarSeriesState();
}

class _BarSeriesState extends State<BarSeries>
    with SingleTickerProviderStateMixin {
  late final AnimationController _grow;
  int? _hover;

  @override
  void initState() {
    super.initState();
    _grow = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    )..forward();
  }

  @override
  void dispose() {
    _grow.dispose();
    super.dispose();
  }

  void _hoverAt(Offset local, double width) {
    if (widget.values.isEmpty) return;
    final i = (local.dx / (width / widget.values.length))
        .floor()
        .clamp(0, widget.values.length - 1);
    if (i != _hover) setState(() => _hover = i);
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, c) {
      final width = c.maxWidth.isFinite ? c.maxWidth : 320.0;
      final showTicks = widget.tickEvery != null && widget.tickLabel != null;
      return GestureDetector(
        onTapDown: (d) => _hoverAt(d.localPosition, width),
        onHorizontalDragUpdate: (d) => _hoverAt(d.localPosition, width),
        onHorizontalDragEnd: (_) => setState(() => _hover = null),
        onTapUp: (_) => setState(() => _hover = null),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              height: widget.height,
              width: width,
              child: RepaintBoundary(
                child: AnimatedBuilder(
                animation: _grow,
                builder: (_, _) => CustomPaint(
                  painter: _BarPainter(
                    values: widget.values,
                    max: widget.max,
                    color: widget.color ?? AppColors.accent,
                    colorFor: widget.colorFor,
                    grow: Curves.easeOutCubic.transform(_grow.value),
                    hover: _hover,
                    times: widget.times,
                    format: widget.formatValue,
                  ),
                ),
              ),
              ),
            ),
            if (showTicks)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: _Ticks(
                  count: widget.values.length,
                  every: widget.tickEvery!,
                  label: widget.tickLabel!,
                ),
              ),
          ],
        ),
      );
    });
  }
}

class _BarPainter extends CustomPainter {
  final List<double> values;
  final double? max;
  final Color color;
  final Color Function(double value, int i)? colorFor;
  final double grow;
  final int? hover;
  final List<String>? times;
  final String Function(double)? format;

  _BarPainter({
    required this.values,
    required this.max,
    required this.color,
    required this.colorFor,
    required this.grow,
    required this.hover,
    required this.times,
    required this.format,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (values.isEmpty) return;
    const gap = 1.0;
    final n = values.length;
    final top = math.max(1.0, max ?? values.reduce(math.max));
    final barW = (size.width - gap * (n - 1)) / n;
    for (var i = 0; i < n; i++) {
      final x = i * (barW + gap);
      final frac = (values[i] / top).clamp(0.0, 1.0);
      final h = math.max(2.0, frac * size.height) * grow;
      final c = colorFor != null ? colorFor!(values[i], i) : color;
      final faded = hover != null && hover != i;
      final rect = RRect.fromRectAndCorners(
        Rect.fromLTWH(x, size.height - h, barW, h),
        topLeft: const Radius.circular(2),
        topRight: const Radius.circular(2),
      );
      canvas.drawRRect(
        rect,
        Paint()
          ..shader = LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              c.withValues(alpha: faded ? 0.6 : 1),
              c.withValues(alpha: faded ? 0.3 : 0.6),
            ],
          ).createShader(rect.outerRect),
      );
    }
    if (hover != null && hover! < n) {
      final x = hover! * (barW + gap);
      final v = format != null ? format!(values[hover!]) : values[hover!].toStringAsFixed(0);
      _drawTooltip(canvas, size, x + barW / 2, 0, v,
          times != null && hover! < times!.length ? times![hover!] : null);
    }
  }

  @override
  bool shouldRepaint(_BarPainter old) =>
      old.grow != grow || old.hover != hover || old.values != values;
}

// ==========================================================================
// WINDROSE
// ==========================================================================
class RoseSector {
  final double freq;
  final double speed;
  const RoseSector(this.freq, this.speed);
}

class WindRose extends StatelessWidget {
  final List<RoseSector> rose; // 16 sectors, index 0 = N, clockwise
  final ColorForValue colorFor; // maps mean speed → color
  final double size;
  final String? label;

  const WindRose({
    super.key,
    required this.rose,
    required this.colorFor,
    this.size = 132,
    this.label,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: label,
      child: SizedBox(
        width: size,
        height: size,
        // The dial reads the locale itself rather than taking a parameter: both call
        // sites already sit under Localizations, and a forgotten argument at one of
        // them is exactly how this label stayed English.
        child: CustomPaint(painter: _RosePainter(rose, colorFor, context.l10n.code)),
      ),
    );
  }
}

class _RosePainter extends CustomPainter {
  final List<RoseSector> rose;
  final ColorForValue colorFor;
  final String lang;
  _RosePainter(this.rose, this.colorFor, this.lang);

  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2, cy = size.height / 2;
    final maxR = size.width / 2 - 14;
    final center = Offset(cx, cy);

    // Guide rings.
    final ring = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = const Color(0x2494A8D6);
    for (final f in [0.34, 0.67, 1.0]) {
      canvas.drawCircle(center, maxR * f, ring);
    }
    // Cardinal spokes.
    final spoke = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = const Color(0x1A94A8D6);
    for (var i = 0; i < 4; i++) {
      final a = i * math.pi / 2 - math.pi / 2;
      canvas.drawLine(center,
          Offset(cx + math.cos(a) * maxR, cy + math.sin(a) * maxR), spoke);
    }

    if (rose.isNotEmpty) {
      final maxFreq = rose.map((r) => r.freq).fold<double>(0, math.max);
      if (maxFreq > 0) {
        const step = 2 * math.pi / 16;
        final half = step * 0.42;
        for (var i = 0; i < rose.length; i++) {
          final s = rose[i];
          if (s.freq <= 0) continue;
          final len = (s.freq / maxFreq) * maxR;
          // Bearing: 0 = N (up), clockwise.
          final a = i * step - math.pi / 2;
          final a0 = a - half, a1 = a + half;
          final p0 = Offset(cx + math.cos(a0) * len, cy + math.sin(a0) * len);
          final p1 = Offset(cx + math.cos(a1) * len, cy + math.sin(a1) * len);
          final path = Path()
            ..moveTo(cx, cy)
            ..lineTo(p0.dx, p0.dy)
            ..arcToPoint(p1, radius: Radius.circular(len), clockwise: true)
            ..close();
          final color = colorFor(s.speed);
          canvas.drawPath(
            path,
            Paint()
              ..shader = RadialGradient(
                colors: [color.withValues(alpha: 0.5), color.withValues(alpha: 0.95)],
              ).createShader(Rect.fromCircle(center: center, radius: len)),
          );
          canvas.drawPath(
            path,
            Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = 0.75
              ..color = color,
          );
        }
      }
    }

    canvas.drawCircle(center, 2.4, Paint()..color = const Color(0xA6FFFFFF));

    // Cardinal labels — the fourth hardcoded compass the app carried. In Greek north
    // is B and south is N, so a fixed 'N' at the top pointed a Greek reader south.
    final labels = compassAxis(lang);
    for (var i = 0; i < 4; i++) {
      final a = i * math.pi / 2 - math.pi / 2;
      final tp = TextPainter(
        text: TextSpan(
          text: labels[i],
          style: TextStyle(
            fontSize: 9,
            fontWeight: FontWeight.w600,
            // Was a frozen Color(0xD9AAB4CF) — the third hardcoded compass in the app,
            // and at 9 px roughly 1.5:1 on a light card.
            color: AppColors.inkDim,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      final lx = cx + math.cos(a) * (maxR + 8) - tp.width / 2;
      final ly = cy + math.sin(a) * (maxR + 8) - tp.height / 2;
      tp.paint(canvas, Offset(lx, ly));
    }
  }

  @override
  bool shouldRepaint(_RosePainter old) => old.rose != rose || old.lang != lang;
}

// --------------------------------------------------------------------------
// Sparse axis labels shared by HeatStrip and BarSeries.
// --------------------------------------------------------------------------
class _Ticks extends StatelessWidget {
  final int count;
  final int every;
  final String Function(int) label;
  const _Ticks({required this.count, required this.every, required this.label});

  @override
  Widget build(BuildContext context) {
    return Row(
      // Pinned LTR, like the map legend does for the same reason
      // (cities_screen `_OverlaySelector`): the painters beside this row are
      // PHYSICAL — `x = i * (cellW + gap)` puts index 0 at x=0 whatever the
      // script — while a bare Row mirrors with the text direction. In ar/fa that
      // put every label over the mirrored cell: in the climate strip, with
      // tickEvery: 1, all twelve months were swapped. Only the ORDER is pinned;
      // each label still takes its own direction from the ambient one.
      textDirection: TextDirection.ltr,
      children: List.generate(count, (i) {
        return Expanded(
          child: i % every == 0
              ? Text(
                  label(i),
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 9, color: AppColors.inkDim),
                )
              : const SizedBox.shrink(),
        );
      }),
    );
  }
}
