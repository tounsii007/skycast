import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/weather_codes.dart';
import '../../weather/domain/entities/weather_entities.dart';

double _clamp(double v) => v.clamp(0, 100);

int comfortScore(CurrentBrief b) {
  var s = 100.0;
  s -= (((b.apparentTemperature - 22).abs()) * 2.4).clamp(0, 45);
  s -= b.precipProbMax * 0.4;
  switch (weatherKind(b.weatherCode)) {
    case WeatherKind.thunder:
      s -= 30;
      break;
    case WeatherKind.rain:
      s -= 18;
      break;
    case WeatherKind.snow:
      s -= 16;
      break;
    case WeatherKind.drizzle:
    case WeatherKind.fog:
      s -= 10;
      break;
    case WeatherKind.clear:
      s += 6;
      break;
    default:
      break;
  }
  if (b.windSpeed > 35) s -= 12;
  return _clamp(s).round();
}

int beachScore(CurrentBrief b) {
  var s = 100.0;
  if (b.tempMax < 22) {
    s -= (22 - b.tempMax) * 5;
  } else if (b.tempMax > 34) {
    s -= (b.tempMax - 34) * 3;
  }
  s -= b.precipProbMax * 0.5;
  switch (weatherKind(b.weatherCode)) {
    case WeatherKind.clear:
      s += 8;
      break;
    case WeatherKind.rain:
    case WeatherKind.thunder:
      s -= 35;
      break;
    case WeatherKind.cloudy:
      s -= 8;
      break;
    default:
      break;
  }
  if (b.windSpeed > 30) s -= 12;
  return _clamp(s).round();
}

int skiScore(CurrentBrief b) {
  var s = 60.0;
  if (b.tempMax <= 0) {
    s += 25;
  } else if (b.tempMax <= 3) {
    s += 12;
  } else if (b.tempMax > 8) {
    s -= (b.tempMax - 8) * 6;
  }
  switch (weatherKind(b.weatherCode)) {
    case WeatherKind.snow:
      s += 25;
      break;
    case WeatherKind.clear:
    case WeatherKind.partly:
      s += 10;
      break;
    case WeatherKind.rain:
    case WeatherKind.thunder:
      s -= 30;
      break;
    default:
      break;
  }
  if (b.windSpeed > 45) s -= 15;
  return _clamp(s).round();
}

/// Severity of an active warning for a brief: 2 = severe, 1 = notable, 0 = none.
int briefWarning(CurrentBrief b) {
  final kind = weatherKind(b.weatherCode);
  if (kind == WeatherKind.thunder ||
      b.windSpeed >= 60 ||
      b.tempMax >= 38 ||
      b.apparentTemperature <= -15) {
    return 2;
  }
  final wet = kind == WeatherKind.rain || kind == WeatherKind.snow;
  if ((wet && b.precipProbMax >= 70) ||
      b.windSpeed >= 40 ||
      b.tempMax >= 34 ||
      b.apparentTemperature <= -8) {
    return 1;
  }
  return 0;
}

/// What drove the warning ('storm'/'wind'/'heat'/'cold'/'precip'), or null —
/// lets the UI show the concrete cause + value instead of a bare "warning".
/// Mirrors the exact branch order of [briefWarning] so the reason matches the sev.
String? warnReason(CurrentBrief b) {
  final kind = weatherKind(b.weatherCode);
  if (kind == WeatherKind.thunder) return 'storm';
  if (b.windSpeed >= 60) return 'wind';
  if (b.tempMax >= 38) return 'heat';
  if (b.apparentTemperature <= -15) return 'cold';
  final wet = kind == WeatherKind.rain || kind == WeatherKind.snow;
  if (wet && b.precipProbMax >= 70) return 'precip';
  if (b.windSpeed >= 40) return 'wind';
  if (b.tempMax >= 34) return 'heat';
  if (b.apparentTemperature <= -8) return 'cold';
  return null;
}

/// Sortable warning intensity (higher = more dangerous); 0 when none.
double warningScore(CurrentBrief b) {
  final sev = briefWarning(b);
  if (sev == 0) return 0;
  var s = sev * 1000.0;
  s += b.windSpeed;
  s += math.max(0, b.tempMax - 30) * 3;
  s += math.max(0, -b.apparentTemperature) * 3;
  s += b.precipProbMax * 0.2;
  if (weatherKind(b.weatherCode) == WeatherKind.thunder) s += 50;
  return s;
}

({String label, Color color}) scoreLabel(int s) {
  if (s >= 80) return (label: 'Excellent', color: AppColors.success);
  if (s >= 65) return (label: 'Great', color: const Color(0xFF7EE06A));
  if (s >= 50) return (label: 'Good', color: AppColors.warning);
  if (s >= 35) return (label: 'Fair', color: const Color(0xFFFF9F43));
  return (label: 'Poor', color: AppColors.danger);
}
