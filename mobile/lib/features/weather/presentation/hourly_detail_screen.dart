import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/config/app_config.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/design/view_scaffold.dart';
import '../../../core/design/explore_more.dart';
import '../../../shell/view_links.dart';
import '../domain/entities/weather_entities.dart';
import '../domain/hourly_export.dart';
import 'providers/weather_providers.dart';
import 'widgets/controlled_forecast_panel.dart';

/// Full 48-hour hourly table with a CSV share/export action — the mobile counterpart of
/// the web HourlyTable + HourlyExportMenu. Every field per hour, progressively scrollable,
/// exportable to the native share sheet.
class HourlyDetailScreen extends ConsumerWidget {
  const HourlyDetailScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    if (AppConfig.controlledWeather) {
      return ViewScaffold(
        icon: Icons.table_rows_rounded,
        title: l.t('title.hourlyDetail'),
        children: const [ControlledForecastPanel(onlyHours: true)],
      );
    }
    final units = ref.watch(unitsProvider);
    final async = ref.watch(forecastProvider);
    final forecast = async.asData?.value;
    final now = forecast?.current.time ?? DateTime.now();
    final hours = forecast == null
        ? <HourPoint>[]
        : forecast.hourly.where((h) => !h.time.isBefore(DateTime(now.year, now.month, now.day, now.hour))).take(48).toList();

    return ViewScaffold(
      icon: Icons.table_rows_rounded,
      title: l.t('title.hourlyDetail'),
      actions: [
        if (hours.isNotEmpty)
          IconButton(
            icon: const Icon(Icons.ios_share_rounded),
            tooltip: l.t('hourly.export'),
            onPressed: () => SharePlus.instance.share(
              ShareParams(text: hourlyCsv(hours), subject: l.t('hourly.exported')),
            ),
          ),
      ],
      // A failed forecast used to leave this screen spinning for ever: it read only the
      // data case, so an error and a still-loading load looked identical and neither
      // offered a way out.
      footer: ExploreMore(
        title: exploreMoreTitle(context),
        links: relatedTo(context, AppView.hourly),
      ),
      children: async.hasError
          ? [
              ErrorRetry(
                subtitle: l.t('lbl.checkConnection'),
                onRetry: () => ref.invalidate(forecastProvider),
              ),
            ]
          : forecast == null
              ? const [SkeletonBlocks()]
              : [
                  GlassCard(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    child: Column(
                      children: [
                        _header(l),
                        for (final h in hours) ...[
                          Divider(height: 1, color: AppColors.border.withValues(alpha: 0.5)),
                          _row(h, units),
                        ],
                      ],
                    ),
                  ),
                ],
    );
  }

  Widget _header(AppLocalizations l) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Row(children: [
          const Expanded(flex: 3, child: SizedBox()),
          _h(Icons.thermostat_rounded),
          _h(Icons.water_drop_outlined),
          _h(Icons.air_rounded),
          _h(Icons.grain_rounded),
        ]),
      );

  Widget _h(IconData i) => Expanded(flex: 2, child: Icon(i, size: 15, color: AppColors.inkDim));

  Widget _row(HourPoint h, UnitSystem units) {
    final time = DateFormat.j().format(h.time);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Row(children: [
        Expanded(
          flex: 3,
          // The time had no Flexible beside a fixed gap and an icon, so every one of
          // the 246 text nodes on this page ran off the right edge from 1.15x.
          child: Row(children: [
            Flexible(
              child: Text(time,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink)),
            ),
            const SizedBox(width: 8),
            Icon(weatherIconData(h.weatherCode, isDay: h.isDay), size: 16, color: AppColors.inkSoft),
          ]),
        ),
        _cell(fmtTemp(h.temperature, units), color: tempColor(h.temperature)),
        _cell('${h.precipitationProbability}%'),
        _cell(fmtSpeed(h.windSpeed, units)),
        _cell(h.precipitation > 0 ? '${(h.precipitation * 10).round() / 10}' : '·'),
      ]),
    );
  }

  Widget _cell(String s, {Color? color}) => Expanded(
        flex: 2,
        child: Text(s, textAlign: TextAlign.center,
            style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: color ?? AppColors.inkSoft)),
      );
}
