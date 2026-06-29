import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'app_colors.dart';

/// Premium typography. Sora for display numerals, Inter for body.
abstract class AppType {
  static TextTheme textTheme(TextTheme base, WeathervioPalette p) {
    final inter = GoogleFonts.interTextTheme(base);
    return inter.copyWith(
      displayLarge: GoogleFonts.sora(
        textStyle: base.displayLarge,
        fontWeight: FontWeight.w200,
        letterSpacing: -2,
        color: p.ink,
      ),
      displayMedium: GoogleFonts.sora(
        fontWeight: FontWeight.w300,
        letterSpacing: -1,
        color: p.ink,
      ),
      headlineSmall: GoogleFonts.sora(
        fontWeight: FontWeight.w600,
        color: p.ink,
      ),
      titleLarge: GoogleFonts.inter(
        fontWeight: FontWeight.w600,
        color: p.ink,
      ),
      labelSmall: GoogleFonts.inter(
        fontWeight: FontWeight.w600,
        letterSpacing: 1.4,
        color: p.inkDim,
      ),
    );
  }

  static TextStyle get label => TextStyle(
    fontSize: 11,
    fontWeight: FontWeight.w600,
    letterSpacing: 1.6,
    color: AppColors.inkDim,
  );
}
