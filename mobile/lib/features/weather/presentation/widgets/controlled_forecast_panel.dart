import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:timezone/data/latest.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;
import 'package:url_launcher/url_launcher.dart';

import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/utils/units.dart';
import '../../../../core/widgets/error_retry.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/widgets/skeleton.dart';
import '../providers/controlled_weather_provider.dart';
import '../providers/weather_providers.dart';

class ControlledForecastPanel extends ConsumerWidget {
  final bool onlyHours;
  const ControlledForecastPanel({super.key, this.onlyHours = false});

  static final _zones = (() {
    tz_data.initializeTimeZones();
    return tz.timeZoneDatabase;
  })();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final result = ref.watch(controlledWeatherProvider);
    final units = ref.watch(unitsProvider);
    final labels = context.l10n;
    Widget unavailable() =>
        ErrorRetry(onRetry: () => ref.invalidate(controlledWeatherProvider));

    return result.when(
      skipLoadingOnRefresh: false,
      loading: () => const SkeletonBlocks(),
      error: (_, _) => unavailable(),
      data: (forecast) {
        if (forecast == null || !forecast.validUntil.isAfter(DateTime.now()))
          return unavailable();
        if (onlyHours && forecast.samples.isEmpty) return unavailable();
        final language = Localizations.localeOf(context).toLanguageTag();
        final zoneName = forecast.timezone;
        final zone = zoneName == null ? null : _zones.locations[zoneName];
        final date = DateFormat.MMMd(language);
        final clock = DateFormat.MMMd(language).add_jm();
        String timestamp(DateTime time) => zone == null
            ? '${clock.format(time)} UTC'
            : clock.format(tz.TZDateTime.from(time, zone));
        String temperature(double c) =>
            '${fmtTemp(c, units, deg: false)} ${tempUnit(units)}';
        final hours = forecast.samples.take(onlyHours ? 48 : 12);
        final current = forecast.current;
        final credit = forecast.source == 'OpenWeather'
            ? 'Weather data provided by OpenWeather'
            : forecast.source == 'Visual Crossing'
            ? 'Weather Data Provided by Visual Crossing'
            : forecast.source;

        return GlassCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (forecast.stale) Text(labels.t('lbl.offlineCached')),
              if (!onlyHours && current != null)
                ListTile(
                  title: Text(temperature(current.celsius)),
                  subtitle: Text(timestamp(current.time)),
                ),
              if (hours.isNotEmpty) ...[
                Text(
                  labels.t('sec.hourly'),
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                for (final point in hours)
                  ListTile(
                    dense: true,
                    title: Text(timestamp(point.time)),
                    trailing: Text(temperature(point.celsius)),
                  ),
              ],
              if (!onlyHours)
                for (final range in forecast.days)
                  ListTile(
                    dense: true,
                    title: Text(date.format(range.date)),
                    trailing: Text(
                      [
                        if (range.minC != null) temperature(range.minC!),
                        if (range.maxC != null) temperature(range.maxC!),
                      ].join(' / '),
                    ),
                  ),
              if (forecast.source == 'OpenWeather')
                ColoredBox(
                  color: const Color(0xff0f172a),
                  child: Image.asset('assets/openweather.png', height: 32),
                ),
              TextButton(
                onPressed: () {
                  launchUrl(forecast.sourceUrl);
                },
                child: Text(credit),
              ),
              if (forecast.licenseUrl case final Uri url)
                TextButton(
                  onPressed: () {
                    launchUrl(url);
                  },
                  child: Text(forecast.license ?? url.toString()),
                ),
              Text(
                timestamp(forecast.checkedAt),
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
          ),
        );
      },
    );
  }
}
