import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/weather_codes.dart';
import '../../weather/domain/entities/weather_entities.dart';

enum Severity { advisory, watch, warning }

Color severityColor(Severity s) {
  switch (s) {
    case Severity.warning:
      return AppColors.danger;
    case Severity.watch:
      return const Color(0xFFFF9F43);
    case Severity.advisory:
      return AppColors.warning;
  }
}

/// A forecast-derived weather risk. Titles and details are referenced by l10n
/// key (resolved at render time); [value] is the interpolated numeric reading
/// (mm / km/h / °C / UV / AQI) from the Open-Meteo forecast, or null when the
/// detail needs no number. These are NOT official warnings — see severe_screen.
class WeatherAlert {
  final String id;
  final Severity severity;
  final String icon;
  final String titleKey;
  final String detailKey;
  final num? value;
  const WeatherAlert(this.id, this.severity, this.icon, this.titleKey, this.detailKey, [this.value]);
}

List<WeatherAlert> deriveAlerts(Forecast f, AirQuality? air) {
  final out = <WeatherAlert>[];
  final now = f.current.time;

  final stormSoon = f.hourly.any((h) =>
      !h.time.isBefore(now) &&
      h.time.isBefore(now.add(const Duration(hours: 12))) &&
      weatherKind(h.weatherCode) == WeatherKind.thunder);
  if (stormSoon) {
    out.add(const WeatherAlert('storm', Severity.warning, '⛈️', 'alert.storm.title', 'alert.storm.detail'));
  }

  if (f.daily.isNotEmpty && f.daily.first.precipitationSum >= 25) {
    out.add(WeatherAlert('flood', Severity.watch, '🌊', 'alert.flood.title', 'alert.flood.detail',
        f.daily.first.precipitationSum.round()));
  }

  final maxGust = [f.current.windGusts, if (f.daily.isNotEmpty) f.daily.first.windSpeedMax].reduce((a, b) => a > b ? a : b);
  if (maxGust >= 60) {
    out.add(WeatherAlert('wind', maxGust >= 90 ? Severity.warning : Severity.watch, '💨',
        'alert.wind.title', 'alert.wind.detail', maxGust.round()));
  }

  for (final d in f.daily.take(3)) {
    if (d.tempMax >= 35) {
      out.add(WeatherAlert('heat', d.tempMax >= 40 ? Severity.warning : Severity.watch, '🔥',
          'alert.heat.title', 'alert.heat.detail', d.tempMax.round()));
      break;
    }
  }

  for (final d in f.daily.take(3)) {
    if (d.tempMin <= -12) {
      out.add(WeatherAlert('cold', Severity.watch, '🥶', 'alert.cold.title', 'alert.cold.detail', d.tempMin.round()));
      break;
    }
  }

  if (f.current.uvIndex >= 8) {
    out.add(WeatherAlert('uv', Severity.advisory, '☀️', 'alert.uv.title', 'alert.uv.detail', f.current.uvIndex.round()));
  }

  if (air != null && air.aqi >= 150) {
    out.add(WeatherAlert('air', air.aqi >= 200 ? Severity.warning : Severity.advisory, '😷',
        'alert.air.title', 'alert.air.detail', air.aqi.round()));
  }

  out.sort((a, b) => b.severity.index.compareTo(a.severity.index));
  return out;
}
