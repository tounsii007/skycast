// A ratchet over the screens, not over a screen.
//
// Twice now the same defect shipped: a screen read only the DATA case of an async value,
// so a failed load and a still-loading one looked identical and neither offered a way
// out — the hourly table and the severe screen both span for ever on a dead network.
// A widget test catches that per screen; this catches it for screens that do not exist
// yet, which is the only way a rule like this survives.
//
// These read the source rather than the widget tree on purpose. The rule is about a
// shape every screen must have, and a source scan states it once instead of once per
// screen — the same argument as the typography guard in the web app.

import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// Every screen in the app, as source.
List<({String name, String path, String code})> _screens() {
  final dir = Directory('lib/features');
  return [
    for (final f in dir.listSync(recursive: true).whereType<File>())
      if (f.path.replaceAll(r'\', '/').endsWith('_screen.dart'))
        (
          name: f.uri.pathSegments.last,
          path: f.path.replaceAll(r'\', '/'),
          code: f.readAsStringSync(),
        ),
  ]..sort((a, b) => a.name.compareTo(b.name));
}

/// Screens with no data of their own: nothing can fail, so nothing needs a retry.
const _noDataOfTheirOwn = {
  // Settings. Deliberately reachable when the weather failed — it is where the user
  // goes to change the place or the units that broke it.
  'profile_screen.dart',
};

/// Screens whose wait is not list-shaped, so a list skeleton would be a worse answer
/// than a spinner: two of them wait for a MAP to have something to draw, and one is a
/// conversation. Named rather than silently excluded — adding to this list should feel
/// like a decision.
const _waitIsNotAList = {
  'ai_screen.dart',
  'cities_screen.dart',
  'outlook_screen.dart',
};

void main() {
  final screens = _screens();

  test('the scan actually found the screens', () {
    // A guard that silently matches nothing is worse than no guard.
    expect(screens.length, greaterThanOrEqualTo(15));
    expect(screens.map((s) => s.name), contains('home_screen.dart'));
  });

  group('every screen can fail out loud', () {
    for (final s in screens) {
      if (_noDataOfTheirOwn.contains(s.name)) continue;

      test('${s.name} offers a way out when its data fails', () {
        // Either the shared ErrorRetry, or the screen's own error state with a retry.
        final hasErrorState =
            s.code.contains('ErrorRetry') || RegExp(r'_error\(').hasMatch(s.code);
        expect(
          hasErrorState,
          isTrue,
          reason: '${s.path} renders no error state. A screen whose load fails must say '
              'so and offer a retry, not sit on a spinner.',
        );
      });

      test('${s.name} reads the error case wherever it reads the data case', () {
        // `.when(` is the honest form: the analyzer forces all three branches. The trap
        // is `asData?.value`, which silently collapses "failed" into "still loading" —
        // legal, and the source of both spinner-for-ever bugs. Using it is fine as long
        // as the screen ALSO looks at hasError somewhere.
        final collapsesAsyncValue = s.code.contains('asData?.value');
        if (!collapsesAsyncValue) return;
        expect(
          s.code.contains('hasError') || s.code.contains('.when('),
          isTrue,
          reason: '${s.path} reads asData?.value without ever looking at hasError. A '
              'failed load then looks exactly like one that is still loading.',
        );
      });
    }
  });

  group('every async branch is complete', () {
    for (final s in screens) {
      test('${s.name} gives every .when( a loading AND an error branch', () {
        final whens = 'when('.allMatches(s.code).length -
            'maybeWhen('.allMatches(s.code).length;
        if (whens == 0) return;
        expect(
          'loading:'.allMatches(s.code).length,
          greaterThanOrEqualTo(whens),
          reason: '${s.path} has a .when( without a loading branch.',
        );
        expect(
          'error:'.allMatches(s.code).length,
          greaterThanOrEqualTo(whens),
          reason: '${s.path} has a .when( without an error branch.',
        );
      });
    }
  });

  group('waiting looks the same everywhere', () {
    for (final s in screens) {
      if (_waitIsNotAList.contains(s.name)) continue;

      test('${s.name} waits with a skeleton in its .when( loading branch', () {
        // A bare CircularProgressIndicator as a whole-screen wait is the pre-skeleton
        // style; the app settled on SkeletonList, which shows the shape of what is
        // coming. Inline spinners inside a card are a different thing and stay allowed.
        final wholeScreenSpinner =
            RegExp(r'loading: \(\) => const Center\(child: CircularProgressIndicator')
                .hasMatch(s.code);
        expect(
          wholeScreenSpinner,
          isFalse,
          reason: '${s.path} waits with a bare spinner. Use SkeletonList so the wait '
              'shows the shape of what is coming, like every other screen.',
        );
      });
    }
  });
}
