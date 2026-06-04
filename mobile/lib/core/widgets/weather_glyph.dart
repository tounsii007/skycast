import 'dart:ui';
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../utils/weather_codes.dart';

/// Weather condition icon with an optional soft glow.
class WeatherGlyph extends StatelessWidget {
  final int code;
  final bool isDay;
  final double size;
  final Color? color;
  final bool glow;

  const WeatherGlyph({
    super.key,
    required this.code,
    this.isDay = true,
    this.size = 28,
    this.color,
    this.glow = false,
  });

  @override
  Widget build(BuildContext context) {
    final icon = weatherIconData(code, isDay: isDay);
    final c = color ?? AppColors.ink;
    final glyph = Icon(icon, size: size, color: c);
    if (!glow) return glyph;
    return Stack(
      alignment: Alignment.center,
      children: [
        ImageFiltered(
          imageFilter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
          child: Icon(icon, size: size, color: kindAccent(weatherKind(code), isDay: isDay)),
        ),
        glyph,
      ],
    );
  }
}
