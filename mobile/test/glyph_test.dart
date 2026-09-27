// The emoji keys stay in the domain — they are the fixture the web app is compared
// against — and the view translates them. Which means the translation table has to
// stay complete, and that is not something a widget test can notice: a missing entry
// renders a perfectly plausible warning triangle. So the table is checked against the
// source that produces the keys.

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/glyph.dart';
import 'package:weathervio_mobile/core/design/icon_tile.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';

/// Pictographs in a source file, minus variation selectors.
final _emoji = RegExp(
  r'[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]',
  unicode: true,
);

/// The files that mint icon keys: the copilot's recommendations, the derived severe
/// alerts, and the default for a warning arriving from the official feed.
const _keySources = [
  'lib/features/ai/domain/copilot_engine.dart',
  'lib/features/severe/domain/alerts.dart',
  'lib/features/severe/domain/official_warning.dart',
];

Set<String> _keysInSource() {
  final out = <String>{};
  for (final path in _keySources) {
    final f = File(path);
    if (!f.existsSync()) continue;
    for (final ln in f.readAsStringSync().split('\n')) {
      if (ln.trimLeft().startsWith('//')) continue;
      for (final m in _emoji.allMatches(ln)) {
        out.add(m.group(0)!);
      }
    }
  }
  return out;
}

Widget _host(Widget child) => MaterialApp(home: Scaffold(body: child));

void main() {
  tearDown(() => AppColors.active = AppColors.dark);

  test('every icon key the domain mints has a glyph', () {
    final keys = _keysInSource();
    expect(keys, isNotEmpty, reason: 'the scan found no keys — has the source moved?');
    final missing = [for (final k in keys) if (!hasGlyph(k)) k];
    expect(
      missing,
      isEmpty,
      reason: 'Add these to _glyphs in core/design/glyph.dart — without an entry the '
          'row silently shows a warning triangle: ${missing.join(' ')}',
    );
  });

  test('an unknown key falls back to a warning rather than to nothing', () {
    final g = glyphFor('🫠');
    expect(g.icon, Icons.warning_amber_rounded);
    expect(g.tint, AppColors.warning);
    expect(hasGlyph('🫠'), isFalse);
  });

  test('variation selectors and joiners do not make a second key', () {
    expect(glyphFor('☀').icon, glyphFor('☀️').icon);
    expect(glyphFor('⛈️').icon, Icons.thunderstorm_rounded);
    expect(hasGlyph('🏛️'), isTrue);
  });

  test('the tone says what kind of thing it is', () {
    expect(glyphFor('🥶').tint, AppColors.cold);
    expect(glyphFor('🔥').tint, AppColors.hot);
    expect(glyphFor('✅').tint, AppColors.success);
    expect(glyphFor('🤧').tint, AppColors.danger);
  });

  test('the tone follows the active palette, it is not baked in', () {
    AppColors.active = AppColors.light;
    expect(glyphFor('😷').tint, AppColors.light.warning);
    AppColors.active = AppColors.dark;
    expect(glyphFor('😷').tint, AppColors.dark.warning);
  });

  testWidgets('GlyphTile draws the key as an IconTile', (t) async {
    await t.pumpWidget(_host(const GlyphTile('🏊')));
    expect(find.byType(IconTile), findsOneWidget);
    expect(t.widget<Icon>(find.byType(Icon)).icon, Icons.pool_rounded);
    expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.accent);
  });

  testWidgets('an explicit tint wins — a severe row is one colour throughout', (t) async {
    await t.pumpWidget(_host(GlyphTile('🌊', tint: AppColors.danger)));
    expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.danger);
  });

  testWidgets('no glyph is rendered in the system emoji font any more', (t) async {
    await t.pumpWidget(_host(const GlyphTile('🔥')));
    // If any emoji reached a Text the tile would be painting the old way.
    for (final w in t.widgetList<Text>(find.byType(Text))) {
      expect(_emoji.hasMatch(w.data ?? ''), isFalse, reason: w.data);
    }
  });
}
