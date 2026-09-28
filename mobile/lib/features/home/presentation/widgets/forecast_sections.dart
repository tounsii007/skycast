import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/hot.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/utils/weather_codes.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/widgets/weather_glyph.dart';
import '../../../../core/design/section_heading.dart';
import '../../../../core/design/tokens.dart';
import '../../../weather/domain/entities/weather_entities.dart';

class HourlyStrip extends StatelessWidget {
  final Forecast forecast;
  final UnitSystem units;
  const HourlyStrip({super.key, required this.forecast, required this.units});

  @override
  Widget build(BuildContext context) {
    final now = forecast.current.time;
    final hours = forecast.hourly
        .where((h) => !h.time.isBefore(now.subtract(const Duration(hours: 1))))
        .take(24)
        .toList();

    return GlassCard(
      padding: const EdgeInsets.fromLTRB(8, 16, 8, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: Row(children: [
              Expanded(child: CardHeading(context.l10n.t('sec.hourly'))),
              if (forecast.daily.isNotEmpty) ...[
                Icon(Icons.arrow_upward_rounded, size: 12, color: AppColors.hot),
                Text(fmtTemp(forecast.daily.first.tempMax, units), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: isHotC(forecast.daily.first.tempMax) ? AppColors.danger : AppColors.hot)),
                const SizedBox(width: 8),
                Icon(Icons.arrow_downward_rounded, size: 12, color: AppColors.cold),
                Text(fmtTemp(forecast.daily.first.tempMin, units), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.cold)),
              ],
            ]),
          ),
          const SizedBox(height: 12),
          SizedBox(
            // 104 was fixed and the three text rows inside were not: at 1.15x this
            // overflowed by 3 px, at 2.0x by 79 px.
            height: scaledHeight(context, 104),
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 6),
              itemCount: hours.length,
              separatorBuilder: (_, _) => const SizedBox(width: 4),
              itemBuilder: (_, i) {
                final h = hours[i];
                final isNow = i == 0;
                final timeLabel = isNow ? context.l10n.t('lbl.now') : DateFormat.j().format(h.time);
                // One merged screen-reader announcement per chip (time, temp,
                // condition, precip-prob) instead of disjoint fragments.
                return Semantics(
                  label: '$timeLabel, ${fmtTemp(h.temperature, units)}, '
                      '${localizedCondition(weatherKind(h.weatherCode), Localizations.localeOf(context).languageCode)}, '
                      '${h.precipitationProbability}%',
                  excludeSemantics: true,
                  child: Container(
                  width: 60,
                  decoration: BoxDecoration(
                    color: isNow ? AppColors.primary.withValues(alpha: 0.14) : Colors.transparent,
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      SizedBox(
                        width: 54,
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(
                            isNow ? context.l10n.t('lbl.now') : DateFormat.j().format(h.time),
                            maxLines: 1,
                            softWrap: false,
                            style: TextStyle(fontSize: 12, color: AppColors.inkSoft, fontWeight: FontWeight.w500),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      WeatherGlyph(code: h.weatherCode, isDay: h.isDay, size: 24),
                      const SizedBox(height: 8),
                      Text(fmtTemp(h.temperature, units), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: isHotC(h.temperature) ? AppColors.danger : AppColors.ink)),
                      const SizedBox(height: 4),
                      Row(mainAxisAlignment: MainAxisAlignment.center, mainAxisSize: MainAxisSize.min, children: [
                        Icon(Icons.water_drop, size: 9, color: h.precipitationProbability >= 30 ? AppColors.accent : AppColors.inkDim),
                        const SizedBox(width: 1),
                        Flexible(
                          child: Text('${h.precipitationProbability}%',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 12, color: h.precipitationProbability >= 30 ? AppColors.accent : AppColors.inkDim)),
                        ),
                      ]),
                    ],
                  ),
                ));
              },
            ),
          ),
        ],
      ),
    );
  }
}

class DailyForecast extends StatelessWidget {
  final Forecast forecast;
  final UnitSystem units;
  const DailyForecast({super.key, required this.forecast, required this.units});

  @override
  Widget build(BuildContext context) {
    final days = forecast.daily;
    if (days.isEmpty) return const SizedBox.shrink();
    final weekMin = days.map((d) => d.tempMin).reduce((a, b) => a < b ? a : b);
    final weekMax = days.map((d) => d.tempMax).reduce((a, b) => a > b ? a : b);
    final span = (weekMax - weekMin).abs() < 0.1 ? 1.0 : weekMax - weekMin;
    final nowTemp = forecast.current.temperature;

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              CardHeading(context.l10n.t('sec.day15')),
              Text('${fmtTemp(weekMin, units)}  ·  ${fmtTemp(weekMax, units)}',
                  style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
            ],
          ),
          const SizedBox(height: 6),
          ...days.asMap().entries.map((e) => _DayRow(
                d: e.value,
                i: e.key,
                weekMin: weekMin,
                span: span,
                nowTemp: nowTemp,
                units: units,
              )),
        ],
      ),
    );
  }
}

/// One day in the 15-day list. Tap to expand a per-day detail panel (precip,
/// wind, UV, sunrise/sunset, daylight) — mobile port of the web city page's
/// expandable forecast rows.
class _DayRow extends StatefulWidget {
  final DayPoint d;
  final int i;
  final double weekMin, span, nowTemp;
  final UnitSystem units;
  const _DayRow({
    required this.d,
    required this.i,
    required this.weekMin,
    required this.span,
    required this.nowTemp,
    required this.units,
  });

  @override
  State<_DayRow> createState() => _DayRowState();
}

class _DayRowState extends State<_DayRow> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final d = widget.d;
    final units = widget.units;
    final i = widget.i;
    final isToday = i == 0;
    final left = (d.tempMin - widget.weekMin) / widget.span;
    final width = (d.tempMax - d.tempMin) / widget.span;
    final nowFrac = isToday && d.tempMax > d.tempMin
        ? ((widget.nowTemp - d.tempMin) / (d.tempMax - d.tempMin)).clamp(0.0, 1.0)
        : null;

    final row = Padding(
      padding: const EdgeInsets.symmetric(vertical: 6.5),
      child: Row(
        children: [
          SizedBox(
            width: 46,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(isToday ? context.l10n.t('lbl.today') : DateFormat('EEE').format(d.date),
                    style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: isToday ? AppColors.accent : AppColors.ink)),
                Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(DateFormat.MMMd().format(d.date), maxLines: 1, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          WeatherGlyph(code: d.weatherCode, size: 20, color: AppColors.inkSoft),
          SizedBox(
            width: 38,
            child: d.precipitationProbability > 0
                ? Row(mainAxisAlignment: MainAxisAlignment.center, mainAxisSize: MainAxisSize.min, children: [
                    Icon(Icons.water_drop, size: 9, color: AppColors.accent),
                    const SizedBox(width: 1),
                    Flexible(
                      child: Text('${d.precipitationProbability}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 12, color: AppColors.accent)),
                    ),
                  ])
                : const SizedBox.shrink(),
          ),
          SizedBox(width: 30, child: Text(fmtTemp(d.tempMin, units), textAlign: TextAlign.end, style: TextStyle(fontSize: 12.5, color: AppColors.inkDim))),
          const SizedBox(width: 8),
          Expanded(
            child: LayoutBuilder(builder: (_, cons) {
              final w = cons.maxWidth;
              return TweenAnimationBuilder<double>(
                tween: Tween(begin: 0, end: 1),
                duration: Duration(milliseconds: 600 + i * 35),
                curve: Curves.easeOutCubic,
                builder: (_, t, _) => SizedBox(
                  height: 8,
                  child: Stack(clipBehavior: Clip.none, children: [
                    Container(height: 8, decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(4))),
                    PositionedDirectional(
                      start: left * w,
                      child: Container(
                        height: 8,
                        width: (width * w * t).clamp(6.0, w),
                        decoration: BoxDecoration(
                          gradient: LinearGradient(colors: [tempColor(d.tempMin), tempColor(d.tempMax)]),
                          borderRadius: BorderRadius.circular(4),
                          boxShadow: isToday
                              ? [BoxShadow(color: tempColor(d.tempMax).withValues(alpha: 0.5), blurRadius: 8)]
                              : null,
                        ),
                      ),
                    ),
                    if (nowFrac != null)
                      PositionedDirectional(
                        start: ((left + width * nowFrac) * w * t - 4).clamp(0.0, w - 8),
                        top: -1,
                        child: Container(
                          width: 10,
                          height: 10,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(color: tempColor(widget.nowTemp), width: 2),
                          ),
                        ),
                      ),
                  ]),
                ),
              );
            }),
          ),
          const SizedBox(width: 8),
          SizedBox(width: 30, child: Text(fmtTemp(d.tempMax, units), style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: isHotC(d.tempMax) ? AppColors.danger : AppColors.ink))),
          AnimatedRotation(
            turns: _open ? 0.5 : 0,
            duration: const Duration(milliseconds: 250),
            child: Icon(Icons.expand_more_rounded, size: 18, color: AppColors.inkDim),
          ),
        ],
      ),
    );

    return Column(
      children: [
        // The one expandable row in the app, and it never told a screen reader whether
        // it was open — `Semantics(expanded:)` appears nowhere else in lib/ either.
        Semantics(
          button: true,
          expanded: _open,
          child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(12),
            onTap: () {
              HapticFeedback.selectionClick();
              setState(() => _open = !_open);
            },
            child: row,
          ),
          ),
        ),
        AnimatedCrossFade(
          firstChild: const SizedBox(width: double.infinity, height: 0),
          secondChild: _detail(context),
          crossFadeState: _open ? CrossFadeState.showSecond : CrossFadeState.showFirst,
          duration: const Duration(milliseconds: 250),
          sizeCurve: Curves.easeOutCubic,
        ),
      ],
    ).animate().fadeIn(duration: 350.ms, delay: (i * 35).ms).slideX(begin: 0.08, end: 0, curve: Curves.easeOut);
  }

  Widget _detail(BuildContext context) {
    final d = widget.d;
    final u = widget.units;
    final l = context.l10n;
    final dur = d.sunset.difference(d.sunrise);
    final daylight = dur.isNegative ? '—' : '${dur.inHours}h ${dur.inMinutes % 60}m';
    final stats = <(IconData, String, String)>[
      (Icons.water_drop_outlined, '${fmtPrecip(d.precipitationSum, u)} ${precipUnit(u)}', '${d.precipitationProbability}%'),
      (Icons.air_rounded, '${fmtSpeed(d.windSpeedMax, u)} ${speedUnit(u)}', l.t('m.wind')),
      (Icons.wb_sunny_outlined, d.uvIndexMax.round().toString(), l.t('sec.uv')),
      (Icons.wb_twilight_rounded, DateFormat.jm().format(d.sunrise), l.t('lbl.sunrise')),
      (Icons.nightlight_round, DateFormat.jm().format(d.sunset), l.t('lbl.sunset')),
      (Icons.schedule_rounded, daylight, l.t('lbl.daylight')),
    ];
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 2, bottom: 8),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surfaceHi,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Wrap(
        spacing: 16,
        runSpacing: 12,
        children: [for (final s in stats) _stat(s.$1, s.$2, s.$3)],
      ),
    );
  }

  Widget _stat(IconData icon, String value, String caption) => SizedBox(
        width: 92,
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icon, size: 16, color: AppColors.primary),
          const SizedBox(width: 7),
          Flexible(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
              Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
              Text(caption, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 10.5, color: AppColors.inkDim)),
            ]),
          ),
        ]),
      );
}
