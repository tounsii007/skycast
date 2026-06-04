import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/widgets/arc_gauge.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../air_quality/presentation/air_quality_screen.dart';
import '../../../weather/domain/entities/weather_entities.dart';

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
              Align(alignment: AlignmentDirectional.centerStart, child: SectionLabel(context.l10n.t('sec.airQuality'))),
              const SizedBox(height: 8),
              ArcGauge(
                value: aqiVal ?? 0,
                max: 300,
                color: aqiB?.color ?? AppColors.inkDim,
                label: aqiVal?.round().toString() ?? '—',
                sublabel: aqiVal == null ? '…' : localizedAqiBand(aqiVal, lang),
              ),
            ]),
          ),
        ),
        const SizedBox(width: 14),
        Expanded(
          child: GlassCard(
            child: Column(children: [
              Align(alignment: AlignmentDirectional.centerStart, child: SectionLabel(context.l10n.t('sec.uv'))),
              const SizedBox(height: 8),
              ArcGauge(value: uv, max: 12, color: uvB.color, label: uv.round().toString(), sublabel: localizedUvBand(uv, lang)),
            ]),
          ),
        ),
      ],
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
    final tiles = [
      _Tile(Icons.air_rounded, l.t('sec.wind'), '${fmtSpeed(c.windSpeed, units)} ${speedUnit(units)}', compass(c.windDirection)),
      _Tile(Icons.water_drop_outlined, l.t('sec.humidity'), '${c.humidity}%', ''),
      _Tile(Icons.thermostat_rounded, l.t('lbl.dewPoint'), fmtTemp(dewPoint(c.temperature, c.humidity), units), ''),
      _Tile(Icons.cloud_outlined, l.t('lbl.cloudCover'), '${c.cloudCover}%', ''),
      _Tile(Icons.speed_rounded, l.t('lbl.pressure'), '${c.pressure.round()}', 'hPa'),
      _Tile(Icons.visibility_outlined, l.t('lbl.visibility'), toDistance(c.visibility / 1000, units).round().toString(), distUnit(units)),
    ];
    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 14,
      crossAxisSpacing: 14,
      childAspectRatio: 2.5,
      children: tiles,
    );
  }
}

class _Tile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final String sub;
  const _Tile(this.icon, this.label, this.value, this.sub);

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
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
                Text(label.toUpperCase(), style: const TextStyle(fontSize: 9.5, letterSpacing: 1, color: AppColors.inkDim)),
                const SizedBox(height: 2),
                Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
                  Flexible(child: Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink))),
                  const SizedBox(width: 4),
                  Flexible(child: Text(sub, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, color: AppColors.inkSoft))),
                ]),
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
          SectionLabel(context.l10n.t('sec.sunriseSunset')),
          const SizedBox(height: 10),
          SizedBox(height: 70, child: CustomPaint(size: Size.infinite, painter: _SunArcPainter(frac))),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _time(Icons.wb_twilight_rounded, AppColors.warning, DateFormat.jm().format(d.sunrise), context.l10n.t('lbl.sunrise')),
              Column(children: [
                Text('${hours}h ${mins}m', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.inkSoft)),
                FittedBox(fit: BoxFit.scaleDown, child: Text(context.l10n.t('lbl.daylight'), style: const TextStyle(fontSize: 12, color: AppColors.inkDim))),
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
          Text(t, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink)),
          FittedBox(fit: BoxFit.scaleDown, child: Text(label, style: const TextStyle(fontSize: 12, color: AppColors.inkDim))),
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
      ..shader = const LinearGradient(colors: [AppColors.warning, AppColors.hot]).createShader(Offset.zero & size);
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
