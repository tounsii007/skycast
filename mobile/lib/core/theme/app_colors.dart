import 'package:flutter/material.dart';

/// A full WEATHERVIO color set. Two instances exist — [_dark] (the original "dark
/// luxury" look) and [_light] — and [AppColors] delegates to whichever is
/// currently [AppColors.active]. Because the active palette is chosen at runtime
/// the [AppColors.*] members are getters, not `const`; widgets that paint with
/// them therefore cannot be `const` (a const widget would freeze the dark color
/// and never follow a theme switch).
@immutable
class WeathervioPalette {
  final Brightness brightness;
  // Brand
  final Color primary, accent;
  // Surfaces
  final Color background, backgroundAlt, surface, surfaceHi;
  // Status
  final Color success, warning, danger, violet;
  // Text
  final Color ink, inkSoft, inkDim;
  // Lines / glass
  final Color border, borderStrong, glassFill, glassFillStrong;
  // Temperature ramp anchors (data colors — identical in both themes)
  final Color cold, hot;

  const WeathervioPalette({
    required this.brightness,
    required this.primary,
    required this.accent,
    required this.background,
    required this.backgroundAlt,
    required this.surface,
    required this.surfaceHi,
    required this.success,
    required this.warning,
    required this.danger,
    required this.violet,
    required this.ink,
    required this.inkSoft,
    required this.inkDim,
    required this.border,
    required this.borderStrong,
    required this.glassFill,
    required this.glassFillStrong,
    required this.cold,
    required this.hot,
  });
}

/// Dark luxury — deep navy, soft blue glow. (The original palette, unchanged.)
const WeathervioPalette _dark = WeathervioPalette(
  brightness: Brightness.dark,
  primary: Color(0xFF4F8CFF),
  accent: Color(0xFF00D4FF),
  background: Color(0xFF040B18),
  backgroundAlt: Color(0xFF06101F),
  surface: Color(0xFF081223),
  surfaceHi: Color(0xFF0C1A30),
  success: Color(0xFF00E676),
  warning: Color(0xFFFFB300),
  danger: Color(0xFFFF5252),
  violet: Color(0xFFB388FF),
  ink: Color(0xFFEAF1FF),
  inkSoft: Color(0xFFA6B6D4),
  inkDim: Color(0xFF909DB8),
  border: Color(0x1F8FA8D6),
  borderStrong: Color(0x3A8FA8D6),
  glassFill: Color(0x14121E36),
  glassFillStrong: Color(0x26142B45),
  cold: Color(0xFF6FD6FF),
  hot: Color(0xFFFF8A5B),
);

/// Light — airy daylight blue on near-white, frosted-white glass. Text/status
/// hues are darkened for WCAG-AA contrast on light surfaces; the temperature
/// ramp anchors stay identical so charts read the same in both themes.
const WeathervioPalette _light = WeathervioPalette(
  brightness: Brightness.light,
  primary: Color(0xFF2563EB),
  accent: Color(0xFF0091B5),
  background: Color(0xFFF3F7FD),
  backgroundAlt: Color(0xFFE9F1FB),
  surface: Color(0xFFFFFFFF),
  surfaceHi: Color(0xFFF1F6FE),
  success: Color(0xFF0A8F4F),
  warning: Color(0xFFB4690A),
  danger: Color(0xFFD32F2F),
  violet: Color(0xFF6C3BE0),
  ink: Color(0xFF0F1B2D),
  inkSoft: Color(0xFF45526B),
  inkDim: Color(0xFF6B7890),
  border: Color(0x1A1B3A6B),
  borderStrong: Color(0x332A4E86),
  glassFill: Color(0x80FFFFFF),
  glassFillStrong: Color(0xB3FFFFFF),
  cold: Color(0xFF6FD6FF),
  hot: Color(0xFFFF8A5B),
);

/// WEATHERVIO palette accessor. All members delegate to the [active] palette so a
/// single assignment (in the root, driven by the theme-mode provider) re-skins
/// the whole app on the next rebuild.
abstract class AppColors {
  /// The palette every getter below reads from. Assign this BEFORE the widget
  /// tree rebuilds (the root does it from the resolved [ThemeMode]).
  static WeathervioPalette active = _dark;

  static const WeathervioPalette dark = _dark;
  static const WeathervioPalette light = _light;

  static bool get isLight => active.brightness == Brightness.light;

  // Brand
  static Color get primary => active.primary;
  static Color get accent => active.accent;

  // Surfaces
  static Color get background => active.background;
  static Color get backgroundAlt => active.backgroundAlt;
  static Color get surface => active.surface;
  static Color get surfaceHi => active.surfaceHi;

  // Status
  static Color get success => active.success;
  static Color get warning => active.warning;
  static Color get danger => active.danger;
  static Color get violet => active.violet;

  // Text
  static Color get ink => active.ink;
  static Color get inkSoft => active.inkSoft;
  static Color get inkDim => active.inkDim;

  // Lines / glass
  static Color get border => active.border;
  static Color get borderStrong => active.borderStrong;
  static Color get glassFill => active.glassFill;
  static Color get glassFillStrong => active.glassFillStrong;

  // Temperature ramp anchors
  static Color get cold => active.cold;
  static Color get hot => active.hot;

  static LinearGradient get brandGradient => LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [active.primary, active.accent],
      );
}
