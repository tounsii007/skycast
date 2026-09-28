import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/utils/weather_codes.dart';
import '../../../../core/widgets/arc_gauge.dart';
import '../../../../core/widgets/card_edge.dart';
import '../../../../core/widgets/charts.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/design/glyph.dart';
import '../../../../core/design/section_heading.dart';
import '../../domain/copilot_engine.dart';

/// Colour band for a 0-100 outdoor score (green / amber / red).
Color scoreHue(int s) =>
    s >= 75 ? AppColors.success : s >= 50 ? AppColors.warning : AppColors.danger;

// Was Color(0xFFFFB24C) — near-identical to `warning` in the DARK theme, which is
// why the substitution never showed. The palette darkens warning to #B4690A on
// light surfaces on purpose; the constant did not, and sat at 1.76:1.
Color get _sevAmber => AppColors.warning;

/// The outdoor-conditions advice panel — a port of the web
/// `CopilotRecommendations`: a score gauge, an hourly-suitability strip with the
/// best window highlighted, and the clothing / activity / health / allergy
/// recommendation groups (severity-sorted).
class CopilotRecommendations extends StatelessWidget {
  final CopilotContext ctx;
  const CopilotRecommendations({super.key, required this.ctx});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final score = outdoorScore(ctx);
    final hours = hourlyOutdoor(ctx, 14);
    final best = bestOutdoorWindow(hours, 3);
    final recs = recommendations(ctx);
    final hue = scoreHue(score);
    final verdict = score >= 75
        ? l.t('score.great')
        : score >= 50
            ? l.t('score.good')
            : l.t('score.poor');

    final groups = <Widget>[];
    void add(int sev, String titleKey, List items) {
      if (items.isEmpty) return;
      final color = sev >= 2 ? AppColors.danger : (sev == 1 ? _sevAmber : AppColors.success);
      groups.add(Padding(
        padding: const EdgeInsets.only(top: 12),
        child: _group(l.t(titleKey), color, items.cast()),
      ));
    }

    add(_clothingSev(), 'rec.clothing', recs.clothing);
    add(_activitySev(score), 'rec.activity', recs.activity);
    add(_healthSev(), 'rec.health', recs.health);
    add(_allergySev(), 'rec.allergy', recs.allergy);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        EdgeCard(
          edgeColor: hue,
          variant: CardEdgeVariant.breathe,
          child: Row(
            children: [
              ArcGauge(
                value: score.toDouble(),
                max: 100,
                color: hue,
                label: '$score',
                sublabel: verdict,
                size: 104,
                thickness: 9,
              ),
              const SizedBox(width: 18),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l.t('sec.outdoor'),
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '$score / 100',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: hue),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      summarize(ctx),
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 12, height: 1.35, color: AppColors.inkSoft),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (hours.isNotEmpty) ...[
          const SizedBox(height: 12),
          _hourly(context, hours, best, _hourTemps(hours.length), ctx.units),
        ],
        ...groups,
      ].animate(interval: 60.ms).fadeIn(duration: 260.ms).slideY(begin: 0.05, curve: Curves.easeOutCubic),
    );
  }

  /// Temperatures aligned to the same hours hourlyOutdoor() scores (from ctx), so the
  /// curve sits over the matching score bars.
  List<double> _hourTemps(int n) {
    final now = ctx.forecast.current.time;
    final floor = DateTime(now.year, now.month, now.day, now.hour);
    return ctx.forecast.hourly
        .where((h) => !h.time.isBefore(floor))
        .take(n)
        .map((h) => h.temperature)
        .toList();
  }

  Widget _hourly(BuildContext context, List<HourScore> hours, OutdoorWindow? best,
      List<double> temps, UnitSystem units) {
    final l = context.l10n;
    const barMax = 64.0;
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(child: CardHeading(l.t('sec.hourlySuit'))),
              if (best != null)
                Text(
                  '${l.t('sec.bestWindow')} · ${DateFormat.j().format(best.start)}–${DateFormat.j().format(best.end)}',
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: scoreHue(best.score)),
                ),
            ],
          ),
          if (temps.length >= 2) ...[
            const SizedBox(height: 10),
            Row(children: [
              Icon(Icons.thermostat_rounded, size: 13, color: AppColors.inkDim),
              const SizedBox(width: 5),
              Text('${fmtTemp(temps.reduce(math.min), units)} – ${fmtTemp(temps.reduce(math.max), units)}',
                  style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
            ]),
            const SizedBox(height: 4),
            Sparkline(values: temps, color: AppColors.warning, height: 34),
          ],
          const SizedBox(height: 12),
          SizedBox(
            height: barMax + 18,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: hours.asMap().entries.map((e) {
                final i = e.key;
                final h = e.value;
                final inBest = best != null &&
                    !h.time.isBefore(best.start) &&
                    !h.time.isAfter(best.end);
                return Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      Container(
                        margin: const EdgeInsets.symmetric(horizontal: 1.5),
                        height: math.max(6, h.score / 100 * barMax),
                        decoration: BoxDecoration(
                          color: scoreHue(h.score).withValues(alpha: h.isDay ? 1 : 0.4),
                          borderRadius: BorderRadius.circular(3),
                          border: inBest ? Border.all(color: const Color(0xB3FFFFFF), width: 1.5) : null,
                        ),
                      ),
                      const SizedBox(height: 5),
                      SizedBox(
                        height: 12,
                        child: i % 3 == 0
                            ? Text(
                                DateFormat.j().format(h.time),
                                style: TextStyle(fontSize: 10, color: AppColors.inkDim),
                              )
                            : null,
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _group(String title, Color color, List<Recommendation> items) {
    return GlassCard(
      padding: const EdgeInsetsDirectional.fromSTEB(0, 14, 14, 14),
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              width: 3,
              margin: const EdgeInsetsDirectional.only(end: 14),
              decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2)),
            ),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: color),
                  ),
                  const SizedBox(height: 8),
                  ...items.map((r) => Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            GlyphTile(r.icon),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(r.title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: AppColors.ink)),
                                  Text(r.detail, style: TextStyle(fontSize: 12, height: 1.3, color: AppColors.inkSoft)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      )),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // --- severity helpers (mirror the web ordering) ---
  int _clothingSev() {
    final t = ctx.forecast.current.apparentTemperature;
    final wet = [WeatherKind.rain, WeatherKind.drizzle, WeatherKind.thunder]
        .contains(weatherKind(ctx.forecast.current.weatherCode));
    if (t <= -5 || t >= 35) return 2;
    if (t <= 3 || t >= 30 || wet) return 1;
    return 0;
  }

  int _activitySev(int score) => score < 40 ? 2 : (score < 65 ? 1 : 0);

  int _healthSev() {
    final c = ctx.forecast.current;
    final aqi = ctx.air?.aqi ?? 0;
    var sev = 0;
    if (c.uvIndex >= 9 || c.temperature >= 35 || c.temperature <= -10) {
      sev = 2;
    } else if (c.uvIndex >= 6 || c.temperature >= 32 || c.temperature <= -5) {
      sev = 1;
    }
    if (aqi > 150) {
      sev = 2;
    } else if (aqi > 100) {
      sev = math.max(sev, 1);
    }
    return sev;
  }

  int _allergySev() {
    final pollen = ctx.air?.pollen.values ?? const <double>[];
    final maxP = pollen.isEmpty ? 0.0 : pollen.reduce(math.max);
    return maxP > 50 ? 2 : (maxP > 20 ? 1 : 0);
  }
}
