import 'package:flutter/material.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/widgets/charts.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../weather/domain/dayparts.dart';
import '../../../weather/domain/entities/weather_entities.dart';

/// 48-hour temperature ribbon with morning/afternoon/evening min-max chips — the
/// mobile counterpart of the web NextHours HeatStrip. Gives an at-a-glance read of the
/// coming two days that the day cards can't.
class NextHoursCard extends StatelessWidget {
  final Forecast forecast;
  final UnitSystem units;
  const NextHoursCard({super.key, required this.forecast, required this.units});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    // Next 48 hours from now.
    final now = forecast.current.time;
    final upcoming = forecast.hourly.where((h) => !h.time.isBefore(now)).take(48).toList();
    if (upcoming.length < 6) return const SizedBox.shrink();
    final temps = [for (final h in upcoming) h.temperature];
    final isDay = [for (final h in upcoming) h.isDay];
    final parts = computeDayparts(upcoming, maxParts: 6, from: now);

    String hourTick(int i) {
      final t = upcoming[i].time;
      return '${t.hour.toString().padLeft(2, '0')}h';
    }

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(Icons.thermostat_rounded, size: 18, color: AppColors.primary),
            const SizedBox(width: 8),
            Text(l.t('nexthours.title'),
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink)),
          ]),
          const SizedBox(height: 12),
          HeatStrip(
            values: temps,
            colorFor: tempColor,
            isDay: isDay,
            formatValue: (v) => fmtTemp(v, units),
            tickEvery: 12,
            tickLabel: hourTick,
            height: 34,
          ),
          if (parts.isNotEmpty) ...[
            const SizedBox(height: 14),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  for (var i = 0; i < parts.length; i++) ...[
                    if (i > 0) const SizedBox(width: 8),
                    _partChip(l, parts[i]),
                  ],
                ],
              ),
            ),
          ],
          if (upcoming.any((h) => h.precipitationProbability > 0)) ...[
            const SizedBox(height: 16),
            Row(children: [
              Icon(Icons.water_drop_outlined, size: 14, color: AppColors.inkDim),
              const SizedBox(width: 6),
              Text(l.t('sec.precipitation'),
                  style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
            ]),
            const SizedBox(height: 8),
            BarSeries(
              values: [for (final h in upcoming.take(24)) h.precipitationProbability.toDouble()],
              max: 100,
              colorFor: (v, i) => const Color(0xFF4CC9FF).withValues(alpha: 0.28 + 0.55 * (v.clamp(0, 100)) / 100),
              formatValue: (v) => '${v.round()}%',
              times: [for (var i = 0; i < 24 && i < upcoming.length; i++) hourTick(i)],
              tickEvery: 6,
              tickLabel: (i) => '+${i}h',
              height: 38,
            ),
          ],
        ],
      ),
    );
  }

  Widget _partChip(AppLocalizations l, Daypart p) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(l.t(daypartKey(p.part)),
              style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
          const SizedBox(height: 2),
          Row(children: [
            Icon(Icons.arrow_upward_rounded, size: 12, color: tempColor(p.max)),
            Text(fmtTemp(p.max, units),
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(width: 6),
            Icon(Icons.arrow_downward_rounded, size: 12, color: tempColor(p.min)),
            Text(fmtTemp(p.min, units),
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.inkDim)),
          ]),
        ],
      ),
    );
  }
}
