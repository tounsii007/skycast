import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/aviation_data.dart';

const _catColors = [AppColors.success, AppColors.accent, AppColors.danger, AppColors.violet];

class AviationScreen extends ConsumerStatefulWidget {
  const AviationScreen({super.key});
  @override
  ConsumerState<AviationScreen> createState() => _AviationScreenState();
}

class _AviationScreenState extends ConsumerState<AviationScreen> {
  double _runway = 90;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final fc = ref.watch(forecastProvider).asData?.value;
    final async = ref.watch(aviationProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back_rounded, color: AppColors.ink), tooltip: MaterialLocalizations.of(context).backButtonTooltip, onPressed: () => Navigator.of(context).pop()),
        title: Text(l.t('page.flightTitle'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
      ),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('aviation', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(aviationProvider));
          },
          data: (a) {
            final cat = a.category;
            final color = _catColors[cat];
            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(aviationProvider);
                await ref.read(aviationProvider.future);
              },
              child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
              children: [
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l.t('page.flightDesc'), style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ),
                _categoryBanner(l, a, cat, color),
                const SizedBox(height: 12),
                _runwayCard(l, a),
                const SizedBox(height: 12),
                _perfTiles(l, a),
                const SizedBox(height: 12),
                _windsAloft(l, a),
                const SizedBox(height: 12),
                _cloudDecks(l, a),
                const SizedBox(height: 12),
                _timeline(l, a),
                const SizedBox(height: 14),
                _disclaimer(l),
              ].animate(interval: 50.ms).fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic),
            ));
          },
        ),
      ),
    );
  }

  Widget _categoryBanner(AppLocalizations l, AviationData a, int cat, Color color) {
    final ceil = a.ceilingFt.isFinite ? '${a.ceilingFt.round()} ft' : '∞';
    final visSm = mToSm(a.visibility);
    // Worst→best band colours: LIFR, IFR, MVFR, VFR.
    const bandColors = [AppColors.violet, AppColors.danger, AppColors.accent, AppColors.success];
    return GlassCard(
      strong: true,
      borderColor: color.withValues(alpha: 0.5),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            // The category encoded severity in colour only — give it an explicit
            // screen-reader label ("Flight category: VFR") instead of just "VFR".
            Semantics(
              label: '${l.t('fw.category')}: ${flightCatNames[cat]}',
              image: true,
              excludeSemantics: true,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(color: color.withValues(alpha: 0.18), borderRadius: BorderRadius.circular(14)),
                child: Text(flightCatNames[cat], style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: color)),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('${l.t('fw.ceiling')}: $ceil', style: const TextStyle(fontSize: 13, color: AppColors.inkSoft)),
                const SizedBox(height: 2),
                Text('${l.t('fw.visibility')}: ${visSm.toStringAsFixed(1)} SM', style: const TextStyle(fontSize: 13, color: AppColors.inkSoft)),
              ]),
            ),
          ]),
          const SizedBox(height: 14),
          _thresholdScale(l.t('fw.ceiling'), a.ceilingFt.isFinite ? a.ceilingFt : 3500, 3500, const [500, 1000, 3000], bandColors),
          const SizedBox(height: 10),
          _thresholdScale(l.t('fw.visibility'), visSm, 6, const [1, 3, 5], bandColors),
        ],
      ),
    );
  }

  // Animated band scale (LIFR→VFR) with a marker at the current value.
  Widget _thresholdScale(String label, double value, double max, List<double> bounds, List<Color> colors) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label.toUpperCase(), style: const TextStyle(fontSize: 9.5, letterSpacing: 1, color: AppColors.inkDim)),
        const SizedBox(height: 5),
        TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: 1),
          duration: const Duration(milliseconds: 700),
          curve: Curves.easeOutCubic,
          builder: (_, t, _) => SizedBox(height: 12, width: double.infinity, child: CustomPaint(painter: _ScalePainter(value, max, bounds, colors, t))),
        ),
      ],
    );
  }

  Widget _runwayCard(AppLocalizations l, AviationData a) {
    final windKt = kmhToKt(a.wind);
    final cross = crosswindKt(windKt, a.windDir, _runway);
    final head = headwindKt(windKt, a.windDir, _runway);
    final rwy = (_runway / 10).round().toString().padLeft(2, '0');
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: SectionLabel('${l.t('fw.runway')} $rwy')),
          Text('${a.windDir.round()}° · ${windKt.round()} kt', style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
        ]),
        const SizedBox(height: 10),
        Row(children: [
          _RunwayDiagram(runway: _runway, windDir: a.windDir, windKt: windKt, size: 108),
          const SizedBox(width: 16),
          Expanded(
            child: Column(children: [
              _miniStat(l.t('fw.crosswind'), '${cross.round()} kt', cross >= 20 ? AppColors.danger : cross >= 12 ? AppColors.warning : AppColors.success),
              const SizedBox(height: 10),
              _miniStat(head >= 0 ? l.t('fw.headwind') : l.t('fw.tailwind'), '${head.abs().round()} kt', head >= 0 ? AppColors.accent : AppColors.warning),
            ]),
          ),
        ]),
        Slider(value: _runway, min: 0, max: 360, divisions: 36, onChanged: (v) => setState(() => _runway = v)),
      ]),
    );
  }

  Widget _perfTiles(AppLocalizations l, AviationData a) {
    final da = densityAltitudeFt(a.qnh, a.temp);
    final gust = (kmhToKt(a.gust) - kmhToKt(a.wind)).clamp(0, 999);
    return Row(children: [
      Expanded(child: _miniStat(l.t('fw.densityAltitude'), '${da.round()} ft', da > 3000 ? AppColors.warning : AppColors.ink)),
      const SizedBox(width: 10),
      Expanded(child: _miniStat(l.t('fw.freezingLevel'), '${mToFt(a.freezingLevel).round()} ft', AppColors.cold)),
      const SizedBox(width: 10),
      Expanded(child: _miniStat(l.t('fw.gustFactor'), '${gust.round()} kt', gust >= 10 ? AppColors.danger : AppColors.ink)),
    ]);
  }

  Widget _windsAloft(AppLocalizations l, AviationData a) {
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SectionLabel(l.t('fw.windsAloft')),
        const SizedBox(height: 8),
        ...a.aloft.map((lvl) {
          final ice = icingRisk(lvl.temp, lvl.rh);
          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Row(children: [
              SizedBox(width: 56, child: Text('${lvl.hpa} hPa', style: const TextStyle(fontSize: 12, color: AppColors.inkDim))),
              Transform.rotate(angle: (lvl.dir + 180) * 3.14159 / 180, child: const Icon(Icons.navigation_rounded, size: 16, color: AppColors.inkSoft)),
              const SizedBox(width: 8),
              Text('${kmhToKt(lvl.speed).round()} kt', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink)),
              const Spacer(),
              Text('${lvl.temp.round()}°', style: const TextStyle(fontSize: 12, color: AppColors.inkSoft)),
              const SizedBox(width: 10),
              if (ice > 0)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                  decoration: BoxDecoration(color: (ice == 2 ? AppColors.danger : AppColors.warning).withValues(alpha: 0.16), borderRadius: BorderRadius.circular(8)),
                  child: Text(l.t(ice == 2 ? 'fw.iceLikely' : 'fw.icePossible'), style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: ice == 2 ? AppColors.danger : AppColors.warning)),
                ),
            ]),
          );
        }),
      ]),
    );
  }

  Widget _cloudDecks(AppLocalizations l, AviationData a) {
    Widget deck(String label, double cover) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 5),
        child: Row(children: [
          SizedBox(width: 64, child: Text(label, style: const TextStyle(fontSize: 12, color: AppColors.inkDim))),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: LinearProgressIndicator(value: (cover / 100).clamp(0, 1), minHeight: 8, backgroundColor: AppColors.glassFill, color: AppColors.accent.withValues(alpha: 0.7)),
            ),
          ),
          const SizedBox(width: 10),
          SizedBox(width: 44, child: Text(oktaLabel(cover), textAlign: TextAlign.end, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.ink))),
        ]),
      );
    }

    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SectionLabel(l.t('m.cloud')),
        const SizedBox(height: 8),
        deck(l.t('fw.deckHigh'), a.cloudHigh),
        deck(l.t('fw.deckMid'), a.cloudMid),
        deck(l.t('fw.deckLow'), a.cloudLow),
      ]),
    );
  }

  Widget _timeline(AppLocalizations l, AviationData a) {
    final cats = [for (final hr in a.hours) flightCategory(hr.ceilingFt, mToSm(hr.visibility)).toDouble()];
    final isDay = [for (final hr in a.hours) hr.isDay];
    return GlassCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SectionLabel(l.t('fw.timeline')),
        const SizedBox(height: 12),
        HeatStrip(
          values: cats,
          colorFor: (v) => _catColors[v.round().clamp(0, 3)],
          isDay: isDay,
          formatValue: (v) => flightCatNames[v.round().clamp(0, 3)],
          tickEvery: 6,
          tickLabel: (i) => '+${i}h',
          height: 28,
        ),
      ]),
    );
  }

  Widget _miniStat(String label, String value, Color color) {
    return GlassCard(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: AppColors.inkDim)),
        const SizedBox(height: 3),
        FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(value, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: color))),
      ]),
    );
  }

  Widget _disclaimer(AppLocalizations l) => GlassCard(
        borderColor: AppColors.warning.withValues(alpha: 0.4),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Icon(Icons.info_outline_rounded, size: 18, color: AppColors.warning),
          const SizedBox(width: 10),
          Expanded(child: Text(l.t('fw.disclaimer'), style: const TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft))),
        ]),
      );
}

/// Category band scale (LIFR→VFR segments) with an animated marker at the value.
class _ScalePainter extends CustomPainter {
  final double value, max, frac;
  final List<double> bounds;
  final List<Color> colors;
  _ScalePainter(this.value, this.max, this.bounds, this.colors, this.frac);

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    var prev = 0.0;
    for (var i = 0; i < colors.length; i++) {
      final end = i < bounds.length ? bounds[i] : max;
      final x0 = (prev / max).clamp(0.0, 1.0) * w;
      final x1 = (end / max).clamp(0.0, 1.0) * w;
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(x0 + (i == 0 ? 0 : 0.5), 2, x1 - 0.5, h - 2), const Radius.circular(2)),
        Paint()..color = colors[i].withValues(alpha: 0.55),
      );
      prev = end;
    }
    final mx = (value.clamp(0, max) / max) * w * frac;
    canvas.drawLine(Offset(mx, 0), Offset(mx, h), Paint()
      ..color = const Color(0xFFFFFFFF)
      ..strokeWidth = 2);
    canvas.drawCircle(Offset(mx, h / 2), 3.5, Paint()..color = const Color(0xFFFFFFFF));
  }

  @override
  bool shouldRepaint(_ScalePainter old) => old.value != value || old.frac != frac;
}

Color _windKtColor(double kt) {
  if (kt >= 28) return AppColors.danger;
  if (kt >= 16) return const Color(0xFFFF9F43);
  if (kt >= 8) return AppColors.accent;
  return const Color(0xFF78E6C8);
}

/// Runway diagram with the runway oriented to its heading + live wind-field
/// streaks flowing in the wind direction (web aviation iter2).
class _RunwayDiagram extends StatefulWidget {
  final double runway, windDir, windKt, size;
  const _RunwayDiagram({required this.runway, required this.windDir, required this.windKt, required this.size});
  @override
  State<_RunwayDiagram> createState() => _RunwayDiagramState();
}

class _RunwayDiagramState extends State<_RunwayDiagram> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(seconds: 4))..repeat();
  late final List<List<double>> _p = () {
    final r = math.Random(5);
    return List.generate(34, (_) => [r.nextDouble() * 2 - 1, r.nextDouble() * 2 - 1, r.nextDouble()]);
  }();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: widget.size,
      height: widget.size,
      child: AnimatedBuilder(
        animation: _c,
        builder: (_, _) => CustomPaint(painter: _RunwayPainter(widget.runway, widget.windDir, widget.windKt, _c.value, _p)),
      ),
    );
  }
}

class _RunwayPainter extends CustomPainter {
  final double runway, windDir, windKt, t;
  final List<List<double>> particles;
  _RunwayPainter(this.runway, this.windDir, this.windKt, this.t, this.particles);

  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2, cy = size.height / 2;
    final r = math.min(cx, cy) - 1;
    final center = Offset(cx, cy);
    canvas.drawCircle(center, r, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = AppColors.border);
    canvas.save();
    canvas.clipPath(Path()..addOval(Rect.fromCircle(center: center, radius: r)));

    // Runway strip oriented to the heading (vertical at heading 0, rotate by heading).
    canvas.save();
    canvas.translate(cx, cy);
    canvas.rotate(runway * math.pi / 180);
    final strip = RRect.fromRectAndRadius(Rect.fromCenter(center: Offset.zero, width: r * 0.36, height: r * 1.7), const Radius.circular(4));
    canvas.drawRRect(strip, Paint()..color = const Color(0xFF1A2336));
    canvas.drawRRect(strip, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = AppColors.borderStrong);
    final dash = Paint()
      ..color = const Color(0x88FFFFFF)
      ..strokeWidth = 1.4;
    for (var y = -r * 0.7; y < r * 0.7; y += 9) {
      canvas.drawLine(Offset(0, y), Offset(0, y + 5), dash);
    }
    canvas.restore();

    // Wind-field streaks flowing toward (windDir + 180).
    final d = windDir * math.pi / 180;
    final fx = -math.sin(d), fy = math.cos(d);
    for (final p in particles) {
      final off = ((t * 1.0 + p[2]) % 1) - 0.5;
      final bx = cx + p[0] * r * 0.85 + fx * off * r * 1.6;
      final by = cy + p[1] * r * 0.85 + fy * off * r * 1.6;
      final fade = math.sin(((t + p[2]) % 1) * math.pi);
      canvas.drawLine(
        Offset(bx, by),
        Offset(bx - fx * 9, by - fy * 9),
        Paint()
          ..color = _windKtColor(windKt).withValues(alpha: 0.5 * fade)
          ..strokeWidth = 1.4
          ..strokeCap = StrokeCap.round,
      );
    }
    canvas.restore();

    // Wind direction arrow into the centre.
    final fromRad = (windDir - 90) * math.pi / 180;
    final tail = Offset(cx + math.cos(fromRad) * r * 0.92, cy + math.sin(fromRad) * r * 0.92);
    canvas.drawCircle(tail, 3, Paint()..color = _windKtColor(windKt));
    canvas.drawLine(tail, Offset(cx + fx * r * 0.2, cy + fy * r * 0.2), Paint()
      ..color = _windKtColor(windKt)
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round);
  }

  @override
  bool shouldRepaint(_RunwayPainter old) => true;
}
