import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'app_colors.dart';
import 'app_typography.dart';

abstract class AppTheme {
  static ThemeData get dark => _build(AppColors.dark);
  static ThemeData get light => _build(AppColors.light);

  /// Builds a ThemeData from a specific [SkycastPalette] — independent of the
  /// currently-active palette, so `theme`/`darkTheme` are always correct and
  /// MaterialApp can switch between them on its own.
  static ThemeData _build(SkycastPalette p) {
    final isDark = p.brightness == Brightness.dark;
    final base = ThemeData(brightness: p.brightness, useMaterial3: true);
    final onBrand = isDark ? const Color(0xFF04102A) : Colors.white;
    return base.copyWith(
      scaffoldBackgroundColor: p.background,
      colorScheme: ColorScheme(
        brightness: p.brightness,
        primary: p.primary,
        onPrimary: onBrand,
        secondary: p.accent,
        onSecondary: onBrand,
        surface: p.surface,
        onSurface: p.ink,
        error: p.danger,
        onError: Colors.white,
      ),
      textTheme: AppType.textTheme(base.textTheme, p),
      splashFactory: InkSparkle.splashFactory,
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: CupertinoPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
        },
      ),
      sliderTheme: SliderThemeData(
        activeTrackColor: p.primary,
        inactiveTrackColor: p.border,
        thumbColor: p.accent,
        trackHeight: 3,
        overlayShape: const RoundSliderOverlayShape(overlayRadius: 14),
      ),
    );
  }

  /// Status-bar style for the active palette (dark icons on the light theme).
  static SystemUiOverlayStyle get overlayStyle => SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        statusBarIconBrightness:
            AppColors.isLight ? Brightness.dark : Brightness.light,
        statusBarBrightness:
            AppColors.isLight ? Brightness.light : Brightness.dark,
      );
}
