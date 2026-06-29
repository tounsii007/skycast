import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';

void main() {
  // AppTheme.* pulls Google Fonts, which needs an initialized binding.
  TestWidgetsFlutterBinding.ensureInitialized();

  // AppColors.active is global mutable state — never leave it flipped.
  tearDown(() => AppColors.active = AppColors.dark);

  test('the two palettes carry distinct brightness', () {
    expect(AppColors.dark.brightness, Brightness.dark);
    expect(AppColors.light.brightness, Brightness.light);
  });

  test('AppColors getters follow the active palette', () {
    AppColors.active = AppColors.dark;
    expect(AppColors.isLight, isFalse);
    final darkBg = AppColors.background;

    AppColors.active = AppColors.light;
    expect(AppColors.isLight, isTrue);
    expect(AppColors.background, AppColors.light.background);
    expect(AppColors.background, isNot(darkBg));
    expect(AppColors.ink, AppColors.light.ink);
  });

  // (AppTheme.light/dark build via Google Fonts, which isn't available in unit
  // tests; their light/dark correctness is exercised by the `flutter build web`
  // step instead.)

  test('the temperature ramp anchors are shared across themes', () {
    expect(AppColors.light.cold, AppColors.dark.cold);
    expect(AppColors.light.hot, AppColors.dark.hot);
  });
}
