// The sheet frame, and the two things it fixes that a source scan cannot see.
//
// The guard in ui_consistency_guard_test only proves that no file opens its own sheet
// any more. It says nothing about whether the frame the seven now share actually keeps
// its content clear of the home indicator and of the keyboard — and those were the two
// real defects: four of the seven had no SafeArea, and six did not pad for the keyboard.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/sheet_scaffold.dart';
import 'package:weathervio_mobile/core/design/tokens.dart';

/// Pumps the frame with a phone's bottom inset, and optionally a keyboard.
Future<Rect> _pump(WidgetTester t, {double keyboard = 0}) async {
  await t.pumpWidget(MaterialApp(
    home: MediaQuery(
      data: MediaQueryData(
        size: const Size(390, 844),
        // A home-indicator phone: 34 px the sheet's last row must not sit under.
        padding: const EdgeInsets.only(bottom: 34),
        viewInsets: EdgeInsets.only(bottom: keyboard),
      ),
      child: Align(
        alignment: Alignment.bottomCenter,
        child: SheetScaffold(
          title: 'Titel',
          children: [SizedBox(key: const Key('last'), height: 20)],
        ),
      ),
    ),
  ));
  return t.getRect(find.byKey(const Key('last')));
}

void main() {
  testWidgets('the last row clears the home indicator', (t) async {
    final last = await _pump(t);
    // 844 minus the 34 px inset is where the safe area ends; the row has to finish
    // above it, with the frame's own bottom padding to spare.
    expect(last.bottom, lessThanOrEqualTo(844 - 34 - Sp.lg));
  });

  testWidgets('the keyboard pushes the sheet up instead of covering it', (t) async {
    final dry = await _pump(t);
    final wet = await _pump(t, keyboard: 300);
    expect(wet.bottom, lessThan(dry.bottom - 250), reason: 'not lifted by the keyboard');
  });

  testWidgets('the lower corners are square, the upper two are not', (t) async {
    await _pump(t);
    // The sheet sits flush against the bottom edge, so rounding the lower pair rounds
    // them against nothing — this is the one place a single radius is wrong.
    final clip = t.widget<ClipRRect>(find.descendant(
      of: find.byType(SheetScaffold),
      matching: find.byType(ClipRRect),
    ).first);
    final br = clip.borderRadius.resolve(TextDirection.ltr);
    expect(br.topLeft.y, Rd.sheet);
    expect(br.topRight.y, Rd.sheet);
    expect(br.bottomLeft, Radius.zero);
    expect(br.bottomRight, Radius.zero);
  });

  testWidgets('a sheet without a title shows no heading', (t) async {
    // The country sheet leads with a flag row of its own; a frame that forced an empty
    // heading on it would put 12 px of nothing above that row.
    await t.pumpWidget(const MaterialApp(
      home: Align(
        alignment: Alignment.bottomCenter,
        child: SheetScaffold(children: [Text('Inhalt')]),
      ),
    ));
    expect(find.text('Inhalt'), findsOneWidget);
    expect(find.byType(Text), findsOneWidget);
  });
}
