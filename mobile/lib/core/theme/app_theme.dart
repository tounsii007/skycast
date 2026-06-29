import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'app_colors.dart';
import 'app_typography.dart';

abstract class AppTheme {
  static ThemeData get dark => _build(AppColors.dark);
  static ThemeData get light => _build(AppColors.light);

  /// Builds a ThemeData from a specific [WeathervioPalette] — independent of the
  /// currently-active palette, so `theme`/`darkTheme` are always correct and
  /// MaterialApp can switch between them on its own.
  static ThemeData _build(WeathervioPalette p) {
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
          // Android 14+ predictive-back gesture (graceful fallback on older OS).
          TargetPlatform.android: PredictiveBackPageTransitionsBuilder(),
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
      // Modern, glass-tinted, rounded tooltips app-wide (back buttons, favourite
      // star, chart hints, …) — themed per palette instead of the default black box.
      tooltipTheme: TooltipThemeData(
        decoration: BoxDecoration(
          color: (isDark ? p.surfaceHi : p.surface).withValues(alpha: 0.97),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: p.borderStrong),
          boxShadow: const [BoxShadow(color: Color(0x33020610), blurRadius: 14, offset: Offset(0, 4))],
        ),
        textStyle: TextStyle(color: p.ink, fontSize: 12, fontWeight: FontWeight.w500),
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
        margin: const EdgeInsets.symmetric(horizontal: 14),
        waitDuration: const Duration(milliseconds: 350),
        preferBelow: true,
      ),
      // Consistent floating, rounded, glass-tinted snackbars app-wide (location
      // set, favourite added, notifications …) — no per-call styling needed.
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: (isDark ? p.surfaceHi : p.surface).withValues(alpha: 0.98),
        contentTextStyle: TextStyle(color: p.ink, fontSize: 13, fontWeight: FontWeight.w500),
        actionTextColor: p.primary,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: BorderSide(color: p.border),
        ),
        insetPadding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
        elevation: 6,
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
