// Pixel-level render tests for the animated weather icon.
//
// Unlike the web (headless, requestAnimationFrame paused), Flutter rasterises
// real pixels in `flutter test` via Skia, so we can verify the icon VISUALLY —
// without storing platform-specific golden PNGs (those would diverge between a
// Windows dev box and a Linux CI runner and turn CI red, which we avoid). We
// capture the RepaintBoundary to an image and assert: it draws non-blank
// content, different weather conditions produce visibly different images, and
// the animation changes the pixels between two points in its loop.

import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/widgets/animated_weather_icon.dart';

Future<Uint8List> _capture(
  WidgetTester tester,
  Widget child, {
  Duration at = Duration.zero,
}) async {
  final key = GlobalKey();
  await tester.pumpWidget(
    MaterialApp(
      home: Scaffold(
        body: Center(child: RepaintBoundary(key: key, child: child)),
      ),
    ),
  );
  if (at > Duration.zero) await tester.pump(at);
  final boundary =
      key.currentContext!.findRenderObject()! as RenderRepaintBoundary;
  late Uint8List bytes;
  // toImage() uses real async; run it outside the fake test clock.
  await tester.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: 2);
    final data = await image.toByteData(format: ui.ImageByteFormat.rawRgba);
    bytes = data!.buffer.asUint8List();
    image.dispose();
  });
  return bytes;
}

bool _hasOpaquePixels(Uint8List rgba) {
  for (var i = 3; i < rgba.length; i += 4) {
    if (rgba[i] > 8) return true; // any meaningfully opaque pixel
  }
  return false;
}

int _diff(Uint8List a, Uint8List b) {
  final n = a.length < b.length ? a.length : b.length;
  var d = 0;
  for (var i = 0; i < n; i++) {
    if (a[i] != b[i]) d++;
  }
  return d;
}

void main() {
  group('AnimatedWeatherIcon renders real pixels', () {
    testWidgets('draws non-blank content', (tester) async {
      final px = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 0, isDay: true, size: 96),
      );
      expect(_hasOpaquePixels(px), isTrue);
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('different conditions render visibly different images',
        (tester) async {
      final sun = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 0, isDay: true, size: 96),
      );
      final rain = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 61, isDay: true, size: 96),
      );
      final snow = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 71, isDay: true, size: 96),
      );
      final night = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 0, isDay: false, size: 96),
      );
      expect(_diff(sun, rain), greaterThan(0), reason: 'sun vs rain identical');
      expect(_diff(sun, snow), greaterThan(0), reason: 'sun vs snow identical');
      expect(_diff(rain, snow), greaterThan(0), reason: 'rain vs snow identical');
      expect(_diff(sun, night), greaterThan(0), reason: 'day vs night identical');
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('the animation visibly changes pixels between two frames',
        (tester) async {
      // Same condition, two different points in the 60s loop. The painter is a
      // pure function of elapsed time, so the rasterised output must differ.
      final f1 = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 0, isDay: true, size: 96),
        at: const Duration(seconds: 6),
      );
      final f2 = await _capture(
        tester,
        const AnimatedWeatherIcon(code: 0, isDay: true, size: 96),
        at: const Duration(seconds: 18),
      );
      expect(_diff(f1, f2), greaterThan(0),
          reason: 'animation produced no visible change between frames');
      await tester.pumpWidget(const SizedBox());
    });
  });
}
