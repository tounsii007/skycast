import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/utils/weather_codes.dart';
import '../../../../core/utils/hot.dart';
import '../../../../core/widgets/animated_weather_icon.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/widgets/pulse.dart';
import '../../../weather/domain/entities/weather_entities.dart';
import '../../../weather/domain/forecast_confidence.dart';
import '../../../weather/presentation/widgets/confidence_chip.dart';

class CurrentHero extends StatelessWidget {
  final Forecast forecast;
  final GeoPlace place;
  final UnitSystem units;
  const CurrentHero({
    super.key,
    required this.forecast,
    required this.place,
    required this.units,
  });

  @override
  Widget build(BuildContext context) {
    final c = forecast.current;
    final info = weatherInfo(c.weatherCode);
    final today = forecast.daily.isNotEmpty ? forecast.daily.first : null;

    return GlassCard(
      strong: true,
      padding: const EdgeInsets.fromLTRB(22, 20, 22, 22),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      place.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      place.subtitle,
                      style: TextStyle(
                        fontSize: 13,
                        color: AppColors.inkSoft,
                      ),
                    ),
                    Text(
                      '${DateFormat.MMMMEEEEd().format(c.time)} · ${DateFormat.jm().format(c.time)}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.inkDim,
                      ),
                    ),
                  ],
                ),
              ),
              AnimatedWeatherIcon(
                    code: c.weatherCode,
                    isDay: c.isDay,
                    temperature: c.temperature,
                    windSpeed: c.windSpeed,
                    size: 70,
                    glow: true,
                    semanticLabel: localizedCondition(
                      info.kind,
                      context.l10n.code,
                    ),
                  )
                  .animate(onPlay: (ctrl) => ctrl.repeat(reverse: true))
                  .moveY(
                    begin: -4,
                    end: 6,
                    duration: 3.seconds,
                    curve: Curves.easeInOut,
                  ),
            ],
          ),
          const SizedBox(height: 6),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Pulse(
                active: isHotC(c.temperature),
                child: Text(
                  fmtTemp(c.temperature, units, deg: false),
                  style: TextStyle(
                    fontSize: 86,
                    fontWeight: FontWeight.w200,
                    height: 0.95,
                    color: isHotC(c.temperature) ? AppColors.danger : AppColors.ink,
                    letterSpacing: -3,
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsetsDirectional.only(top: 14, start: 2),
                child: Text(
                  tempUnit(units),
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w300,
                    color: AppColors.inkSoft,
                  ),
                ),
              ),
              // Expanded, not Spacer + Flexible. Both of those carry flex 1, so they split
              // the leftover width down the middle: the text column got 44 px of the 199
              // available and its hi/lo row overflowed by 66 px on a 390 px phone. One
              // tight flex child takes the remainder, and `crossAxisAlignment.end` inside
              // the column keeps the text against the right edge exactly as before.
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        localizedCondition(info.kind, context.l10n.code),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w600,
                          color: AppColors.ink,
                        ),
                      ),
                      Text(
                        '${context.l10n.t('lbl.feelsLike')} ${fmtTemp(c.apparentTemperature, units)}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.inkSoft,
                        ),
                      ),
                      if (today != null) ...[
                        const SizedBox(height: 2),
                        // Four fixed-width pieces with nothing to ellipsise: at a raised
                        // system font the row has no way to give, so it shrinks instead.
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          alignment: AlignmentDirectional.centerEnd,
                          child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.arrow_upward_rounded,
                              size: 14,
                              color: AppColors.hot,
                            ),
                            Text(
                              fmtTemp(today.tempMax, units),
                              style: TextStyle(
                                fontSize: 13,
                                color: isHotC(today.tempMax) ? AppColors.danger : AppColors.inkSoft,
                              ),
                            ),
                            const SizedBox(width: 8),
                            Icon(
                              Icons.arrow_downward_rounded,
                              size: 14,
                              color: AppColors.cold,
                            ),
                            Text(
                              fmtTemp(today.tempMin, units),
                              style: TextStyle(
                                fontSize: 13,
                                color: AppColors.inkSoft,
                              ),
                            ),
                          ],
                        ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
          // Multi-model agreement → forecast confidence (hidden when single-model).
          if (confidenceFromSpread(forecast.tempSpread) != ForecastConfidence.unknown) ...[
            const SizedBox(height: 12),
            ConfidenceChip(
              level: confidenceFromSpread(forecast.tempSpread),
              title: context.l10n.t('conf.modelAgreement'),
              label: context.l10n.t(confidenceLabelKey(confidenceFromSpread(forecast.tempSpread))),
            ),
          ],
        ],
      ),
    ).animate().fadeIn(duration: 450.ms).moveY(begin: 10, end: 0);
  }
}
