// The page head, measured rather than looked at.
//
// v1.58.7 gave ViewHeader a `trailing` slot and the copilot tab a badge to put in it. The
// badge's text was `sec.outdoor` — "Outdoor conditions", a SECTION HEADING — and because
// the slot was an ordinary non-flex child it took whatever width that text asked for: 278
// of the row's 358 px. The title got 1.5 px, wrapped to one character per line, and the
// head grew to 777 px tall, which pushed 158 px of the screen off the bottom.
//
// Nothing about that is visible in a source scan and nothing about it throws, which is
// why it shipped. A width assertion catches it in one line.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/pill.dart';
import 'package:weathervio_mobile/core/design/view_scaffold.dart';

Future<Size> _pumpHead(WidgetTester t, {Widget? trailing, String? description}) async {
  t.view.physicalSize = const Size(390 * 3, 844 * 3);
  t.view.devicePixelRatio = 3.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);

  await t.pumpWidget(MaterialApp(
    home: Scaffold(
      body: Padding(
        // The gutter every view's head sits in.
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: Column(
          children: [
            ViewHeader(
              icon: Icons.auto_awesome,
              title: 'Weather Copilot',
              description: description,
              trailing: trailing,
            ),
            // An Expanded sibling is what the copilot tab has, and it is what turns a
            // too-tall head into an overflow instead of a scroll.
            const Expanded(child: SizedBox.shrink()),
          ],
        ),
      ),
    ),
  ));
  await t.pump();
  return t.getSize(find.byType(ViewHeader));
}

void main() {
  testWidgets('a bare head is one row tall', (t) async {
    final size = await _pumpHead(t);
    expect(size.height, lessThan(80), reason: 'the tile is 56; the title fits beside it');
    expect(t.takeException(), isNull);
  });

  testWidgets('a long badge cannot starve the title', (t) async {
    // The exact string that broke it, in the language where it is longest.
    final size = await _pumpHead(
      t,
      trailing: const Pill('Outdoor-Bedingungen 72'),
      description: 'Frag nach dem Wetter, bekomme Antworten',
    );
    // The broken head was 777 px on an 844 px phone. A head that takes more than a third
    // of the screen is not a head any more, whatever its contents.
    expect(size.height, lessThan(281), reason: 'the title wrapped one character per line');
    // And the title has to keep a readable share of the row: 358 px gutter to gutter, less
    // the 56 px tile, its 14 px gap, the 8 px gap and the badge's 120 px cap. Note the
    // test font is fixed-width, so these widths are wider than a real device's.
    final title = t.getSize(find.text('Weather Copilot'));
    expect(title.width, greaterThan(140));
    expect(t.takeException(), isNull);
  });

  testWidgets('the badge itself is capped, and ellipsises inside the cap', (t) async {
    await _pumpHead(t, trailing: const Pill('Outdoor-Bedingungen 72'));
    expect(t.getSize(find.byType(Pill)).width, lessThanOrEqualTo(120));
    expect(t.takeException(), isNull);
  });

  testWidgets('a short badge takes only the width it needs', (t) async {
    // The cap is a ceiling, not a reserved column: a short badge must come out narrower
    // than a long one rather than being padded out to 120 px. Compared, not measured
    // against a number, because the test font is fixed-width and its absolute widths mean
    // nothing on a device.
    await _pumpHead(t, trailing: const Pill('72 · Gut'));
    final short = t.getSize(find.byType(Pill)).width;
    await _pumpHead(t, trailing: const Pill('Outdoor-Bedingungen 72'));
    final long = t.getSize(find.byType(Pill)).width;
    expect(short, lessThan(long));
    expect(short, lessThan(120));
    expect(t.takeException(), isNull);
  });
}
