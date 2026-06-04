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

({String label, Color color}) scoreLabel(int s) {
  if (s >= 80) return (label: 'Excellent', color: AppColors.success);
  if (s >= 65) return (label: 'Great', color: const Color(0xFF7EE06A));
  if (s >= 50) return (label: 'Good', color: AppColors.warning);
  if (s >= 35) return (label: 'Fair', color: const Color(0xFFFF9F43));
  return (label: 'Poor', color: AppColors.danger);
}
