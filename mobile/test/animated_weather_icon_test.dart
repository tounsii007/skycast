// Widget tests for the animated weather icon
// (lib/core/widgets/animated_weather_icon.dart).
//
// The headless web preview pauses requestAnimationFrame, so the equivalent web
// animations can only be checked structurally. On Flutter the test clock is
// deterministic, so here we actually PROVE the icon animates: a repeating
// AnimationController registers a transient frame callback, so a non-zero
// transientCallbackCount means a live ticker is driving real repaints (not a
// frozen first frame). We also drive the full loop across every weather
// condition + the hot / windy / glow variants without throwing, confirm the
// accessible label is exposed, and confirm the controller is disposed cleanly.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/widgets/animated_weather_icon.dart';

Widget _host(Widget child) =>
    MaterialApp(home: Scaffold(body: Center(child: child)));

void main() {
  group('AnimatedWeatherIcon', () {
    testWidgets('renders a CustomPaint surface', (tester) async {
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(code: 61, isDay: true, size: 64)),
      );
      expect(find.byType(AnimatedWeatherIcon), findsOneWidget);
      expect(find.byType(CustomPaint), findsWidgets);
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('runs a live ticker that keeps animating over time',
        (tester) async {
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(code: 0, isDay: true, size: 80)),
      );
      // A repeating AnimationController schedules a transient frame callback;
      // a non-zero count proves the animation is live, not a static frame.
      expect(tester.binding.transientCallbackCount, greaterThan(0));
      await tester.pump(const Duration(milliseconds: 500));
      expect(tester.binding.transientCallbackCount, greaterThan(0));
      await tester.pump(const Duration(seconds: 30)); // half the 60s loop
      expect(tester.binding.transientCallbackCount, greaterThan(0));
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('exposes an accessible label to screen readers',
        (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(
            code: 61, isDay: true, semanticLabel: 'Rain')),
      );
      // The semanticLabel is exposed as a findable semantics node.
      expect(find.bySemanticsLabel('Rain'), findsOneWidget);
      handle.dispose();
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('every weather condition builds and animates without throwing',
        (tester) async {
      // clear-day, clear-night, partly, cloudy, fog, drizzle, rain, heavy
      // rain, snow, thunderstorm.
      const cases = <(int, bool)>[
        (0, true), (0, false), (2, true), (3, true), (45, true),
        (51, true), (61, true), (65, true), (71, true), (95, true),
      ];
      for (final (code, isDay) in cases) {
        await tester.pumpWidget(
          _host(AnimatedWeatherIcon(code: code, isDay: isDay, size: 64)),
        );
        await tester.pump(const Duration(milliseconds: 16));
        await tester.pump(const Duration(seconds: 1));
        expect(tester.takeException(), isNull,
            reason: 'code $code isDay $isDay threw during animation');
      }
      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('hot, windy and glow variants build', (tester) async {
      // Hot sun: clear, day, >= 30 C.
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(
            code: 0, isDay: true, temperature: 34, size: 64)),
      );
      await tester.pump(const Duration(milliseconds: 300));
      expect(tester.takeException(), isNull);

      // Windy overlay: wind >= 26 km/h on a non-thunder condition.
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(
            code: 3, isDay: true, windSpeed: 42, size: 64)),
      );
      await tester.pump(const Duration(milliseconds: 300));
      expect(tester.takeException(), isNull);

      // Glow stacks a blurred copy behind the crisp icon (two painters).
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(
            code: 71, isDay: true, glow: true, size: 64)),
      );
      await tester.pump(const Duration(milliseconds: 300));
      expect(tester.takeException(), isNull);
      expect(find.byType(CustomPaint), findsWidgets);

      await tester.pumpWidget(const SizedBox());
    });

    testWidgets('disposes its controller cleanly (no leaked ticker)',
        (tester) async {
      await tester.pumpWidget(
        _host(const AnimatedWeatherIcon(code: 95, isDay: true)),
      );
      expect(tester.binding.transientCallbackCount, greaterThan(0));
      // Removing the widget must dispose the controller; otherwise the binding
      // would still report a scheduled frame callback here.
      await tester.pumpWidget(const SizedBox());
      expect(tester.binding.transientCallbackCount, 0);
    });
  });
}
