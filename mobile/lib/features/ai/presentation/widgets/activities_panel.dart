import 'package:flutter/material.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/design/tokens.dart';
import '../../domain/activity_score.dart';
import '../../domain/copilot_engine.dart';
import 'recommendations_panel.dart' show scoreHue;

/// Activity-suitability strip — the mobile counterpart of the web
/// `/best-weather-for-<activity>` scoring. Scores the CURRENT conditions for
/// hiking / running / cycling / camping / grilling with the shared
/// [activityScore] logic (identical weights to the web), shown as compact,
/// horizontally-scrollable cards with a localized name + band.
class ActivitiesPanel extends StatelessWidget {
  final CopilotContext ctx;
  const ActivitiesPanel({super.key, required this.ctx});

  static const _icons = {
    Activity.hiking: Icons.hiking_rounded,
    Activity.running: Icons.directions_run_rounded,
    Activity.cycling: Icons.directions_bike_rounded,
    Activity.camping: Icons.cabin_rounded,
    Activity.grilling: Icons.outdoor_grill_rounded,
  };

  static const _nameKey = {
    Activity.hiking: 'atv.hiking',
    Activity.running: 'atv.running',
    Activity.cycling: 'atv.cycling',
    Activity.camping: 'atv.camping',
    Activity.grilling: 'atv.grilling',
  };

  static const _bandKey = {
    ActivityBand.excellent: 'band.excellent',
    ActivityBand.good: 'band.good',
    ActivityBand.fair: 'band.fair',
    ActivityBand.poor: 'band.poor',
  };

  // Current-hour precipitation probability (%), the wettest signal we have for
  // "right now"; falls back to 0 when the hourly series has no matching hour.
  double _precipProb() {
    final now = ctx.forecast.current.time;
    final floor = DateTime(now.year, now.month, now.day, now.hour);
    for (final h in ctx.forecast.hourly) {
      if (!h.time.isBefore(floor)) return h.precipitationProbability.toDouble();
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final c = ctx.forecast.current;
    final input = ActivityInput(
      temp: c.temperature,
      windSpeed: c.windSpeed,
      precipProb: _precipProb(),
      cloudCover: c.cloudCover.toDouble(),
      weatherCode: c.weatherCode,
    );

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 2, 4, 10),
            child: Row(
              children: [
                Icon(Icons.sports_handball_rounded, size: 18, color: AppColors.primary),
                const SizedBox(width: 8),
                Text(
                  l.t('atv.title'),
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink),
                ),
              ],
            ),
          ),
          SizedBox(
            // Same fault as the hour strip: 40 px of text in a rigid 128.
            height: scaledHeight(context, 128),
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 2),
              itemCount: kActivities.length,
              separatorBuilder: (_, _) => const SizedBox(width: 10),
              itemBuilder: (_, i) {
                final a = kActivities[i];
                final score = activityScore(a, input);
                final hue = scoreHue(score);
                return _ActivityCard(
                  icon: _icons[a]!,
                  name: l.t(_nameKey[a]!),
                  score: score,
                  band: l.t(_bandKey[activityBand(score)]!),
                  hue: hue,
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _ActivityCard extends StatelessWidget {
  final IconData icon;
  final String name;
  final int score;
  final String band;
  final Color hue;
  const _ActivityCard({
    required this.icon,
    required this.name,
    required this.score,
    required this.band,
    required this.hue,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '$name $score/100, $band',
      excludeSemantics: true,
      child: Container(
        width: 100,
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
        decoration: BoxDecoration(
          color: hue.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: hue.withValues(alpha: 0.35)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Icon(icon, size: 22, color: hue),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.ink)),
                const SizedBox(height: 2),
                FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: AlignmentDirectional.centerStart,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.baseline,
                    textBaseline: TextBaseline.alphabetic,
                    children: [
                      Text('$score',
                          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: hue)),
                      Text(' /100',
                          style: TextStyle(fontSize: 10, fontWeight: FontWeight.w500, color: AppColors.inkDim)),
                    ],
                  ),
                ),
                Text(band, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: hue)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
