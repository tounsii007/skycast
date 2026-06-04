import 'package:flutter/material.dart';

/// SKYCAST palette — dark luxury, deep navy, soft blue glow.
abstract class AppColors {
  // Brand
  static const primary = Color(0xFF4F8CFF);
  static const accent = Color(0xFF00D4FF);

  // Surfaces
  static const background = Color(0xFF040B18);
  static const backgroundAlt = Color(0xFF06101F);
  static const surface = Color(0xFF081223);
  static const surfaceHi = Color(0xFF0C1A30);

  // Status
  static const success = Color(0xFF00E676);
  static const warning = Color(0xFFFFB300);
  static const danger = Color(0xFFFF5252);
  static const violet = Color(0xFFB388FF);

  // Text
  static const ink = Color(0xFFEAF1FF);
  static const inkSoft = Color(0xFFA6B6D4);
  static const inkDim = Color(0xFF909DB8);

  // Lines / glass
  static const border = Color(0x1F8FA8D6);
  static const borderStrong = Color(0x3A8FA8D6);

  static const glassFill = Color(0x14121E36);
  static const glassFillStrong = Color(0x26142B45);

  // Temperature ramp anchors
  static const cold = Color(0xFF6FD6FF);
  static const hot = Color(0xFFFF8A5B);

  static const brandGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [primary, accent],
  );
}
