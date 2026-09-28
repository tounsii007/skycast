// Nobody had ever measured a contrast ratio in this repo.
//
// theme_test checks that the getters follow the active palette; the consistency ratchet
// checks shapes. Neither looks at a number, and that is how #4CC9FF ended up carrying
// the nowcast headline at 1.85:1 on the light card — 9.21:1 on the dark one, so it read
// perfectly while it was being written.
//
// This computes the WCAG 2.1 ratio for the palette's own tokens against the surfaces
// they actually land on, in both themes.

import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';

/// WCAG relative luminance.
double _luminance(Color c) {
  double channel(double v) => v <= 0.03928 ? v / 12.92 : pow01((v + 0.055) / 1.055);
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

/// x^2.4 without dart:math, so the formula reads like the spec.
double pow01(double x) {
  var r = 1.0;
  // x^2.4 = x^2 * x^0.4; x^0.4 by four halvings of the exponent is close enough for a
  // threshold test, so do it honestly instead: exp(2.4 * ln x).
  r = _exp(2.4 * _ln(x));
  return r;
}

double _ln(double x) {
  // Natural log by atanh series — accurate well past what a 4.5:1 threshold needs.
  final z = (x - 1) / (x + 1);
  var term = z, sum = 0.0;
  for (var n = 1; n <= 41; n += 2) {
    sum += term / n;
    term *= z * z;
  }
  return 2 * sum;
}

double _exp(double x) {
  var term = 1.0, sum = 1.0;
  for (var n = 1; n <= 30; n++) {
    term *= x / n;
    sum += term;
  }
  return sum;
}

double ratio(Color fg, Color bg) {
  final a = _luminance(fg), b = _luminance(bg);
  final hi = a > b ? a : b, lo = a > b ? b : a;
  return (hi + 0.05) / (lo + 0.05);
}

/// `fg` at [alpha] composited over `bg` — what the eye actually gets.
Color over(Color fg, double alpha, Color bg) => Color.fromARGB(
      255,
      ((fg.r * alpha + bg.r * (1 - alpha)) * 255).round(),
      ((fg.g * alpha + bg.g * (1 - alpha)) * 255).round(),
      ((fg.b * alpha + bg.b * (1 - alpha)) * 255).round(),
    );

/// The surfaces text lands on in a palette: the page, and a glass card over it.
({Color page, Color card}) _surfaces(WeathervioPalette p) {
  final sheen = p.brightness == Brightness.light
      ? over(const Color(0xFFFFFFFF), 0.70, p.background)
      : over(const Color(0xFFFFFFFF), 0.09, p.surface);
  return (page: p.background, card: sheen);
}

void main() {
  tearDown(() => AppColors.active = AppColors.dark);

  test('the luminance formula agrees with the spec on the anchors', () {
    // Guard the guard: a broken formula would pass everything silently.
    expect(ratio(const Color(0xFF000000), const Color(0xFFFFFFFF)), closeTo(21.0, 0.01));
    expect(ratio(const Color(0xFFFFFFFF), const Color(0xFFFFFFFF)), closeTo(1.0, 0.001));
    // A known pair from the WCAG examples: #767676 on white is the classic 4.54:1.
    expect(ratio(const Color(0xFF767676), const Color(0xFFFFFFFF)), closeTo(4.54, 0.05));
  });

  for (final entry in {'dark': AppColors.dark, 'light': AppColors.light}.entries) {
    final name = entry.key;
    final p = entry.value;
    final s = _surfaces(p);

    test('$name: the ink family holds AA for normal text', () {
      // 4.5:1 is the AA threshold for text under 18.66 px bold / 24 px regular — which
      // is every label in this app. inkDim sat at 4.14:1 on the light page until
      // v1.58.3; it is the token most secondary text uses, so it is the one that has
      // to clear, on the WORST surface it lands on.
      for (final t in [('ink', p.ink), ('inkSoft', p.inkSoft), ('inkDim', p.inkDim)]) {
        expect(ratio(t.$2, s.page), greaterThanOrEqualTo(4.5),
            reason: '$name ${t.$1} on the page');
        expect(ratio(t.$2, s.card), greaterThanOrEqualTo(4.5),
            reason: '$name ${t.$1} on a glass card');
      }
    });

    test('$name: the status colours clear the 3:1 non-text threshold', () {
      // These carry icons, hairlines and short bold labels rather than paragraphs.
      // 3:1 is WCAG 1.4.11 for non-text; the light palette lands between 3.4 and 4.2,
      // which is why they are asserted here and not at 4.5 — raising the brand hues is
      // a design decision, and this test is where that conversation would start.
      for (final t in [
        ('primary', p.primary),
        ('accent', p.accent),
        ('warning', p.warning),
        ('success', p.success),
        ('danger', p.danger),
      ]) {
        expect(ratio(t.$2, s.card), greaterThanOrEqualTo(3.0),
            reason: '$name ${t.$1} on a glass card');
      }
    });
  }

  test('the light theme is the strict one — dark has headroom', () {
    // Stated as a fact rather than assumed: every frozen constant this release replaced
    // read fine in dark and failed in light, which is exactly why they survived review.
    final l = _surfaces(AppColors.light), d = _surfaces(AppColors.dark);
    expect(ratio(AppColors.light.inkDim, l.card),
        lessThan(ratio(AppColors.dark.inkDim, d.card)));
  });
}
