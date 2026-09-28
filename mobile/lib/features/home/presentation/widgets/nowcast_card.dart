import 'package:flutter/material.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/widgets/charts.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../weather/domain/entities/weather_entities.dart';
import '../../../weather/domain/nowcast_summary.dart';

/// Minute nowcast — the next ~2 hours of precipitation at 15-minute (radar-derived)
/// resolution. The "when exactly will it rain" view the hourly cards can't show.
/// Renders nothing where Open-Meteo has no minutely coverage (nowcast is empty), so it
/// never shows an empty card. Mirrors the web NowcastCard.
class NowcastCard extends StatelessWidget {
  final Forecast forecast;
  final UnitSystem units;
  const NowcastCard({super.key, required this.forecast, this.units = UnitSystem.metric});

  // Was a frozen Color(0xFF4CC9FF): 9.21:1 on the dark card, 1.85:1 on the light
  // one — so it read fine while it was being built and not at all afterwards.
  // `accent` is the palette's water tone and darkens to #0091B5 in the light theme.
  static Color get _rain => AppColors.accent;

  @override
  Widget build(BuildContext context) {
    final pts = forecast.nowcast;
    if (pts.isEmpty) return const SizedBox.shrink();
    final l = context.l10n;
    final summary = summarizeNowcast(pts);
    final mm = [for (final p in pts) p.precipitation];
    final peak = summary.peakMm;
    final headline = l
        .t(nowcastHeadlineKey(summary.state))
        .replaceAll('{v}', '${summary.minutes}');
    final wet = summary.state == NowcastState.rainingStopsIn ||
        summary.state == NowcastState.rainingContinues ||
        summary.state == NowcastState.dryStartsIn;

    String clock(int i) {
      final t = pts[i].time;
      final h = t.hour.toString().padLeft(2, '0');
      final m = t.minute.toString().padLeft(2, '0');
      return '$h:$m';
    }

    return GlassCard(
      semanticLabel: '${l.t('nowcast.title')} — $headline',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                color: _rain.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(Icons.grain_rounded, size: 16, color: _rain),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l.t('nowcast.title'),
                      style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text(l.t('nowcast.sub'),
                      style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
                ],
              ),
            ),
            if (peak > 0)
              Text('${fmtPrecip(peak, units)} ${precipUnit(units)}',
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: _rain)),
          ]),
          const SizedBox(height: 12),
          Text(
            headline,
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: wet ? _rain : AppColors.ink,
            ),
          ),
          const SizedBox(height: 10),
          BarSeries(
            values: mm,
            max: peak < 0.4 ? 0.4 : peak,
            colorFor: (v, i) {
              final f = peak <= 0 ? 0.0 : (v / peak).clamp(0.0, 1.0);
              return _rain.withValues(alpha: 0.22 + 0.6 * f);
            },
            formatValue: (v) => '${fmtPrecip(v, units)} ${precipUnit(units)}',
            times: [for (var i = 0; i < pts.length; i++) clock(i)],
            tickEvery: 2,
            tickLabel: clock,
            height: 42,
          ),
        ],
      ),
    );
  }
}
