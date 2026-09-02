// A ratchet over the tickers, not over a ticker.
//
// `late final AnimationController _c = AnimationController(vsync: this, ...)` reads
// fine and is wrong. `late` runs the initialiser at the FIRST READ, and for a widget
// that animates only under a condition there is a path where the first read is
// dispose(): initState skips the guard, build returns before the AnimatedBuilder, and
// `_c.dispose()` is what finally constructs the controller. Constructing one calls
// createTicker -> TickerMode.getValuesNotifier(context), an ancestor lookup on an
// element that StatefulElement.unmount() has already marked defunct — so the
// framework throws "Looking up a deactivated widget's ancestor is unsafe."
//
// Two widgets shipped that way, both on the branch nobody demos: the outlook heatmap
// on its DEFAULT temperature layer (fixed in v1.52.0) and the map overlay whenever the
// weather is calm. The fix is one line — declare the field without an initialiser,
// assign it in initState — but it is invisible in review, and finding the second one
// only because someone went looking for the first is the argument for a scan.
//
// The scan reads the source rather than the widget tree on purpose: the rule is about
// a shape every animated widget must have, and stating it once covers the widgets
// that do not exist yet. Same argument as the screen error-branch guard.

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/weather_codes.dart';
import 'package:weathervio_mobile/core/widgets/map_weather_fx.dart';

/// Every Dart source file in the app.
List<({String path, String code})> _sources() => [
      for (final f in Directory('lib').listSync(recursive: true).whereType<File>())
        if (f.path.endsWith('.dart'))
          (path: f.path.replaceAll(r'\', '/'), code: f.readAsStringSync()),
    ]..sort((a, b) => a.path.compareTo(b.path));

/// `late final AnimationController _x =` — with or without `final`, and with the
/// initialiser wrapped onto the next line, which is how it first slipped through.
final _lazyController =
    RegExp(r'late\s+(?:final\s+)?AnimationController\s+\w+\s*=');

/// Replacing the subtree unmounts whatever was there, which is what runs dispose().
Future<void> _unmount(WidgetTester t) =>
    t.pumpWidget(const MaterialApp(home: Scaffold(body: SizedBox())));

Finder _paintedBy<T extends Widget>() =>
    find.descendant(of: find.byType(T), matching: find.byType(CustomPaint));

/// The ladder a real platform walks: resumed <-> inactive <-> hidden <-> paused.
/// AppLifecycleListener asserts on shortcuts, so a test that jumps straight from paused
/// back to resumed proves only that it skipped two rungs.
const _ladder = [
  AppLifecycleState.resumed,
  AppLifecycleState.inactive,
  AppLifecycleState.hidden,
  AppLifecycleState.paused,
];

Future<void> _sendToBackground(WidgetTester t) async => _walk(t, _ladder.skip(1));
Future<void> _bringToForeground(WidgetTester t) async =>
    _walk(t, _ladder.reversed.skip(1));

Future<void> _walk(WidgetTester t, Iterable<AppLifecycleState> states) async {
  for (final s in states) {
    t.binding.handleAppLifecycleStateChanged(s);
    await t.pump();
  }
}

void main() {
  final sources = _sources();

  test('the scan actually found the app source', () {
    // A guard that silently matches nothing is worse than no guard.
    expect(sources.length, greaterThanOrEqualTo(50));
    expect(
      sources.map((s) => s.path),
      contains('lib/core/widgets/map_weather_fx.dart'),
    );
  });

  test('no AnimationController is created lazily', () {
    final offenders = [
      for (final s in sources)
        if (_lazyController.hasMatch(s.code)) s.path,
    ];
    expect(
      offenders,
      isEmpty,
      reason: 'These declare an AnimationController with a `late` initialiser:\n'
          '  ${offenders.join('\n  ')}\n'
          'If the widget ever skips reading the field — a guard in initState, an '
          'early return in build — dispose() becomes the first read, and building '
          'an AnimationController from dispose() looks up TickerMode on a defunct '
          'element. Declare it as `late final AnimationController _c;` and assign '
          'it in initState.',
    );
  });

  group('a widget that is not animating still disposes cleanly', () {
    // The calm kinds: MapWeatherFx._active() is false, so nothing reads `_c` until
    // dispose() does.
    //
    // These mount ONCE and then unmount. That is not incidental — it is the whole
    // window. didUpdateWidget reads `_c` on every path, so a single rebuild of the
    // same widget constructs the controller while the element is still active and
    // hides the defect completely. The crash needs a mount and an unmount with no
    // rebuild in between: open the map on calm weather, leave before the next
    // forecast tick.
    for (final kind in [WeatherKind.clear, WeatherKind.partly, WeatherKind.cloudy]) {
      testWidgets('MapWeatherFx draws nothing for ${kind.name} and unmounts quietly',
          (t) async {
        await t.pumpWidget(MaterialApp(home: Scaffold(body: MapWeatherFx(kind: kind))));
        expect(_paintedBy<MapWeatherFx>(), findsNothing);
        await _unmount(t);
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('and the animated kinds still paint and still unmount quietly',
        (t) async {
      await t.pumpWidget(
        const MaterialApp(home: Scaffold(body: MapWeatherFx(kind: WeatherKind.rain))),
      );
      expect(_paintedBy<MapWeatherFx>(), findsOneWidget);
      await t.pump(const Duration(milliseconds: 200));
      await _unmount(t);
      expect(t.takeException(), isNull);
    });

    testWidgets('a kind that goes calm mid-life stops painting and disposes quietly',
        (t) async {
      await t.pumpWidget(
        const MaterialApp(home: Scaffold(body: MapWeatherFx(kind: WeatherKind.snow))),
      );
      await t.pump(const Duration(milliseconds: 200));
      await t.pumpWidget(
        const MaterialApp(home: Scaffold(body: MapWeatherFx(kind: WeatherKind.clear))),
      );
      expect(_paintedBy<MapWeatherFx>(), findsNothing);
      await _unmount(t);
      expect(t.takeException(), isNull);
    });
  });

  group('an endless ticker runs only while someone is looking', () {
    // Rain, snow and fog have no bounded entrance animation to run out — they repeat
    // for ever. A transient frame callback is the observable proof that a ticker is
    // scheduled, so this asserts the ticker itself rather than the pixels.
    testWidgets('MapWeatherFx stops while the app is off screen and resumes after',
        (t) async {
      await t.pumpWidget(
        const MaterialApp(home: Scaffold(body: MapWeatherFx(kind: WeatherKind.rain))),
      );
      await t.pump(const Duration(milliseconds: 100));
      expect(t.binding.transientCallbackCount, greaterThan(0));

      await _sendToBackground(t);
      expect(
        t.binding.transientCallbackCount,
        0,
        reason: 'A backgrounded app has no viewer. A tree with an endless ticker never '
            'settles, and 120 unseen particles are spent battery.',
      );

      await _bringToForeground(t);
      expect(t.binding.transientCallbackCount, greaterThan(0));

      await _unmount(t);
      expect(t.takeException(), isNull);
    });

    testWidgets('a calm kind never starts one, on screen or off', (t) async {
      await t.pumpWidget(
        const MaterialApp(home: Scaffold(body: MapWeatherFx(kind: WeatherKind.clear))),
      );
      await t.pump(const Duration(milliseconds: 100));
      expect(t.binding.transientCallbackCount, 0);

      await _sendToBackground(t);
      await _bringToForeground(t);
      expect(t.binding.transientCallbackCount, 0);

      await _unmount(t);
      expect(t.takeException(), isNull);
    });
  });
}
