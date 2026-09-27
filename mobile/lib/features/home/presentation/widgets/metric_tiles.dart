import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart' hide TextDirection;
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/fact_levels.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/widgets/arc_gauge.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/design/section_heading.dart';
import '../../../air_quality/domain/pollen.dart';
import '../../../air_quality/presentation/air_quality_screen.dart';
import '../../../air_quality/presentation/pollen_screen.dart';
import '../../../weather/domain/entities/weather_entities.dart';
import '../../../weather/domain/sun_events.dart';

class AqiUvRow extends StatelessWidget {
  final Forecast forecast;
  final AirQuality? air;
  const AqiUvRow({super.key, required this.forecast, this.air});

  @override
  Widget build(BuildContext context) {
    final lang = Localizations.localeOf(context).languageCode;
    final uv = forecast.current.uvIndex;
    final uvB = uvBand(uv);
    final aqiVal = air?.aqi;
    final aqiB = aqiVal == null ? null : aqiBand(aqiVal);
    return Row(
      children: [
        Expanded(
          child: GlassCard(
            onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const AirQualityScreen())),
            child: Column(children: [
              Align(alignment: AlignmentDirectional.centerStart, child: CardHeading(context.l10n.t('sec.airQuality'))),
              const SizedBox(height: 8),
              ArcGauge(
                value: aqiVal ?? 0,
                max: 300,
                color: aqiB?.color ?? AppColors.inkDim,
                label: aqiVal?.round().toString() ?? '—',
                sublabel: aqiVal == null ? '…' : localizedAqiBand(aqiVal, lang),
                semanticLabel: aqiVal == null
                    ? context.l10n.t('sec.airQuality')
                    : '${context.l10n.t('sec.airQuality')} ${aqiVal.round()}, ${localizedAqiBand(aqiVal, lang)}',
              ),
            ]),
          ),
        ),
        const SizedBox(width: 14),
        Expanded(
          child: GlassCard(
            child: Column(children: [
              Align(alignment: AlignmentDirectional.centerStart, child: CardHeading(context.l10n.t('sec.uv'))),
              const SizedBox(height: 8),
              ArcGauge(value: uv, max: 12, color: uvB.color, label: uv.round().toString(), sublabel: localizedUvBand(uv, lang),
                  semanticLabel: '${context.l10n.t('sec.uv')} ${uv.round()}, ${localizedUvBand(uv, lang)}'),
            ]),
          ),
        ),
      ],
    );
  }
}

/// Compact pollen glance on the home overview — dominant allergen + severity,
/// tapping through to the dedicated Pollen view. Shown only when there is pollen.
class PollenMiniCard extends StatelessWidget {
  final AirQuality air;
  const PollenMiniCard({super.key, required this.air});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final dom = dominantAllergen(air.pollen);
    if (dom == null) return const SizedBox.shrink();
    final overall = overallLevel(air.pollen);
    final color = pollenColors[overall];
    final name = allergenNames[dom.key] ?? dom.key;
    final band = l.t(pollenLevelKeys[overall]);
    return GlassCard(
      onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const PollenScreen())),
      semanticLabel: '${l.t('sec.pollen')} $band',
      child: Row(children: [
        Container(
          width: 40, height: 40,
          decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(12)),
          child: Icon(Icons.local_florist_rounded, color: color, size: 22),
        ),
        const SizedBox(width: 12),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(l.t('sec.pollen'), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink)),
          Text('$name · ${dom.value.round()} grains/m³', maxLines: 1, overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
        ])),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
          decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(99)),
          child: Text(band, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: color)),
        ),
        Icon(Directionality.of(context) == TextDirection.rtl ? Icons.chevron_left_rounded : Icons.chevron_right_rounded,
            size: 20, color: AppColors.inkDim),
      ]),
    );
  }
}

class MetricTiles extends StatelessWidget {
  final Forecast forecast;
  final UnitSystem units;
  const MetricTiles({super.key, required this.forecast, required this.units});

  @override
  Widget build(BuildContext context) {
    final c = forecast.current;
    final l = context.l10n;
    final visKm = c.visibility / 1000;
    final dew = dewPoint(c.temperature, c.humidity);
    // Each tile colour-codes its value + shows a status pill by magnitude band
    // (mobile port of the web city-page fact cards — see fact_levels.dart).
    _Tile band(IconData icon, String label, String value, String sub, FactMetric m, double v) {
      final lvl = factLevel(m, v);
      return _Tile(icon, label, value, sub, tone: levelColors[lvl], toneLabel: l.t(levelLabelKey(lvl)));
    }

    final tiles = [
      band(Icons.water_drop_outlined, l.t('sec.humidity'), '${c.humidity}%', '', FactMetric.humidity, c.humidity.toDouble()),
      band(Icons.thermostat_rounded, l.t('lbl.dewPoint'), fmtTemp(dew, units), '', FactMetric.temp, dew),
      band(Icons.cloud_outlined, l.t('lbl.cloudCover'), '${c.cloudCover}%', '', FactMetric.cloud, c.cloudCover.toDouble()),
      band(Icons.speed_rounded, l.t('lbl.pressure'), '${c.pressure.round()}', 'hPa', FactMetric.pressure, c.pressure),
      band(Icons.visibility_outlined, l.t('lbl.visibility'), toDistance(visKm, units).round().toString(), distUnit(units), FactMetric.visibility, visKm),
    ];
    return Column(children: [
      WindCompassCard(forecast: forecast, units: units),
      const SizedBox(height: 14),
      GridView.count(
        crossAxisCount: 2,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        mainAxisSpacing: 14,
        crossAxisSpacing: 14,
        childAspectRatio: 1.95,
        children: tiles.animate(interval: 40.ms).fadeIn(duration: 280.ms).slideY(begin: 0.1, curve: Curves.easeOutCubic),
      ),
    ]);
  }
}

/// Animated wind compass — a rotating needle to the wind bearing (gentle sway),
/// speed in the centre, gusts + cardinal direction alongside.
class WindCompassCard extends StatefulWidget {
  final Forecast forecast;
  final UnitSystem units;
  const WindCompassCard({super.key, required this.forecast, required this.units});

  @override
  State<WindCompassCard> createState() => _WindCompassCardState();
}

class _WindCompassCardState extends State<WindCompassCard> with SingleTickerProviderStateMixin {
  late final AnimationController _c;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: const Duration(seconds: 5))..repeat();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = widget.forecast.current;
    final l = context.l10n;
    return GlassCard(
      child: Row(
        children: [
          SizedBox(
            width: 92,
            height: 92,
            child: RepaintBoundary(
              child: AnimatedBuilder(
              animation: _c,
              builder: (_, _) => CustomPaint(
                painter: _CompassPainter(c.windDirection, math.sin(_c.value * 2 * math.pi) * 3),
                child: Center(
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Text(fmtSpeed(c.windSpeed, widget.units), style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.ink, height: 1)),
                    Text(speedUnit(widget.units), style: TextStyle(fontSize: 9, color: AppColors.inkDim)),
                  ]),
                ),
              ),
            ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CardHeading(l.t('sec.wind')),
                const SizedBox(height: 8),
                Row(children: [
                  Icon(Icons.navigation_rounded, size: 15, color: AppColors.accent),
                  const SizedBox(width: 6),
                  Text(compass(c.windDirection), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text(' · ${c.windDirection.round()}°', style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ]),
                const SizedBox(height: 6),
                Row(children: [
                  Icon(Icons.air_rounded, size: 15, color: AppColors.inkSoft),
                  const SizedBox(width: 6),
                  Text('${fmtSpeed(c.windGusts, widget.units)} ${speedUnit(widget.units)}', style: TextStyle(fontSize: 13, color: AppColors.inkSoft)),
                ]),
                if (widget.forecast.daily.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Row(children: [
                    Icon(Icons.unfold_more_rounded, size: 15, color: AppColors.inkDim),
                    const SizedBox(width: 6),
                    Text('${fmtSpeed(widget.forecast.daily.first.windSpeedMax, widget.units)} ${speedUnit(widget.units)}', style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                  ]),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _CompassPainter extends CustomPainter {
  final double dir, sway;
  _CompassPainter(this.dir, this.sway);

  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2, cy = size.height / 2;
    final r = math.min(cx, cy) - 2;
    canvas.drawCircle(Offset(cx, cy), r, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = AppColors.border);
    // Ticks.
    final tick = Paint()
      ..color = const Color(0x33FFFFFF)
      ..strokeWidth = 1;
    for (var a = 0; a < 360; a += 30) {
      final rad = a * math.pi / 180;
      canvas.drawLine(
        Offset(cx + (r - 5) * math.cos(rad), cy + (r - 5) * math.sin(rad)),
        Offset(cx + r * math.cos(rad), cy + r * math.sin(rad)),
        tick,
      );
    }
    // Cardinal labels.
    const labels = [('N', -90.0), ('E', 0.0), ('S', 90.0), ('W', 180.0)];
    for (final (t, deg) in labels) {
      final rad = deg * math.pi / 180;
      final tp = TextPainter(
        text: TextSpan(text: t, style: TextStyle(fontSize: 8, fontWeight: FontWeight.w700, color: t == 'N' ? AppColors.danger.withValues(alpha: 0.8) : const Color(0x99AAB4CF))),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, Offset(cx + (r - 11) * math.cos(rad) - tp.width / 2, cy + (r - 11) * math.sin(rad) - tp.height / 2));
    }
    // Needle (points to the bearing the wind comes from), with sway.
    final rad = (dir + sway - 90) * math.pi / 180;
    final tip = Offset(cx + (r - 8) * math.cos(rad), cy + (r - 8) * math.sin(rad));
    final tail = Offset(cx - (r - 16) * math.cos(rad), cy - (r - 16) * math.sin(rad));
    canvas.drawLine(tail, tip, Paint()
      ..color = AppColors.accent
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round);
    canvas.drawCircle(tip, 3.5, Paint()..color = AppColors.accent);
    canvas.drawCircle(Offset(cx, cy), 2.5, Paint()..color = AppColors.inkSoft);
  }

  @override
  bool shouldRepaint(_CompassPainter old) => old.dir != dir || old.sway != sway;
}

class _Tile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final String sub;
  final Color? tone; // magnitude-band colour for the value + status pill
  final String? toneLabel; // band label; null → no pill
  const _Tile(this.icon, this.label, this.value, this.sub, {this.tone, this.toneLabel});

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, size: 18, color: AppColors.primary),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(label, maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.inkDim)),
                const SizedBox(height: 2),
                Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
                  Flexible(child: Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: tone ?? AppColors.ink))),
                  const SizedBox(width: 4),
                  Flexible(child: Text(sub, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12, color: AppColors.inkSoft))),
                ]),
                if (toneLabel != null && tone != null) ...[
                  const SizedBox(height: 4),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                    decoration: BoxDecoration(color: tone!.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(20)),
                    child: Row(mainAxisSize: MainAxisSize.min, children: [
                      Container(width: 4, height: 4, decoration: BoxDecoration(color: tone, shape: BoxShape.circle)),
                      const SizedBox(width: 4),
                      Text(toneLabel!, style: TextStyle(fontSize: 8.5, fontWeight: FontWeight.w700, color: tone)),
                    ]),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class SunriseCard extends StatelessWidget {
  final Forecast forecast;
  const SunriseCard({super.key, required this.forecast});

  @override
  Widget build(BuildContext context) {
    if (forecast.daily.isEmpty) return const SizedBox.shrink();
    final d = forecast.daily.first;
    final now = forecast.current.time;
    final total = d.sunset.difference(d.sunrise).inMinutes;
    final elapsed = now.difference(d.sunrise).inMinutes;
    final frac = total <= 0 ? 0.0 : (elapsed / total).clamp(0.0, 1.0);
    final hours = (total / 60).floor();
    final mins = total % 60;

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Expanded(child: CardHeading(context.l10n.t('sec.sunriseSunset'))),
            Builder(builder: (context) {
              final next = nextSunEvent(forecast.daily, now);
              if (next == null) return const SizedBox.shrink();
              final label = context.l10n
                  .t(next.isSunset ? 'sun.setIn' : 'sun.riseIn')
                  .replaceAll('{v}', formatCountdown(next.until));
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: (next.isSunset ? AppColors.hot : AppColors.warning).withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(label,
                    style: TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: next.isSunset ? AppColors.hot : AppColors.warning)),
              );
            }),
          ]),
          const SizedBox(height: 10),
          SizedBox(height: 70, child: RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _SunArcPainter(frac)))),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _time(Icons.wb_twilight_rounded, AppColors.warning, DateFormat.jm().format(d.sunrise), context.l10n.t('lbl.sunrise')),
              Column(children: [
                Text('${hours}h ${mins}m', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.inkSoft)),
                FittedBox(fit: BoxFit.scaleDown, child: Text(context.l10n.t('lbl.daylight'), style: TextStyle(fontSize: 12, color: AppColors.inkDim))),
              ]),
              _time(Icons.nightlight_round, AppColors.hot, DateFormat.jm().format(d.sunset), context.l10n.t('lbl.sunset')),
            ],
          ),
        ],
      ),
    );
  }

  Widget _time(IconData icon, Color color, String t, String label) => Row(children: [
        Icon(icon, size: 16, color: color),
        const SizedBox(width: 6),
        Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(t, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink)),
          FittedBox(fit: BoxFit.scaleDown, child: Text(label, style: TextStyle(fontSize: 12, color: AppColors.inkDim))),
        ]),
      ]);
}

class _SunArcPainter extends CustomPainter {
  final double frac;
  _SunArcPainter(this.frac);

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final r = math.min(w / 2 - 10, h - 10);
    final cx = w / 2, cy = h;
    final track = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = AppColors.border;
    final path = Path();
    for (var a = 180.0; a <= 360; a += 4) {
      final rad = a * math.pi / 180;
      final x = cx + r * math.cos(rad);
      final y = cy + r * math.sin(rad);
      a == 180 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    canvas.drawPath(path, track);

    final arc = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round
      ..shader = LinearGradient(colors: [AppColors.warning, AppColors.hot]).createShader(Offset.zero & size);
    final litPath = Path();
    final end = 180 + 180 * frac;
    for (var a = 180.0; a <= end; a += 4) {
      final rad = a * math.pi / 180;
      final x = cx + r * math.cos(rad);
      final y = cy + r * math.sin(rad);
      a == 180 ? litPath.moveTo(x, y) : litPath.lineTo(x, y);
    }
    canvas.drawPath(litPath, arc);

    if (frac > 0 && frac < 1) {
      final rad = (180 + 180 * frac) * math.pi / 180;
      final x = cx + r * math.cos(rad);
      final y = cy + r * math.sin(rad);
      canvas.drawCircle(Offset(x, y), 5, Paint()..color = AppColors.warning);
      canvas.drawCircle(Offset(x, y), 9, Paint()..color = AppColors.warning.withValues(alpha: 0.3));
    }
  }

  @override
  bool shouldRepaint(_SunArcPainter old) => old.frac != frac;
}
