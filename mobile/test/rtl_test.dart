// The app ships Arabic and Farsi, and until v1.58.2 not one widget test had ever run
// under `TextDirection.rtl`. That is why a whole class of defect sat in the code
// unnoticed: the chart axis mirrored while the chart it labelled did not, and the three
// places that carefully asked `Directionality.of(context)` were the ones pointing the
// wrong way, because the Material glyphs they chose between already mirror themselves.
//
// These tests pump the real widgets in both directions and compare. They are cheap and
// they are the only thing standing between ar/fa and the next silent mirror bug.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/explore_more.dart';
import 'package:weathervio_mobile/core/widgets/charts.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';

Widget _in(TextDirection d, Widget child) => MaterialApp(
      home: Directionality(
        textDirection: d,
        child: Scaffold(body: Center(child: SizedBox(width: 360, child: child))),
      ),
    );

/// The x of each tick label, left to right on the screen.
List<double> _tickXs(WidgetTester t, List<String> labels) =>
    [for (final s in labels) t.getCenter(find.text(s)).dx];

void main() {
  tearDown(() => AppColors.active = AppColors.dark);

  group('chart axis', () {
    final labels = [for (var i = 0; i < 6; i++) 'M$i'];
    Widget strip() => HeatStrip(
          values: const [0, 1, 2, 3, 4, 5],
          colorFor: (v) => AppColors.primary,
          tickEvery: 1,
          tickLabel: (i) => 'M$i',
          height: 30,
        );

    testWidgets('labels keep the painter order in RTL, not the reading order', (t) async {
      await t.pumpWidget(_in(TextDirection.ltr, strip()));
      final ltr = _tickXs(t, labels);
      await t.pumpWidget(_in(TextDirection.rtl, strip()));
      final rtl = _tickXs(t, labels);

      // The painter is physical: cell 0 is drawn at x=0 in both directions. Before the
      // fix the label row mirrored on its own and every label sat over the wrong cell.
      expect(rtl, ltr, reason: 'tick order must not flip — the cells do not');
      expect(ltr.first, lessThan(ltr.last), reason: 'M0 left of M5');
    });

    testWidgets('a bar series labels the same way', (t) async {
      Widget bars() => BarSeries(
            values: const [1, 2, 3, 4, 5, 6],
            color: AppColors.accent,
            tickEvery: 1,
            tickLabel: (i) => 'M$i',
            height: 40,
          );
      await t.pumpWidget(_in(TextDirection.ltr, bars()));
      final ltr = _tickXs(t, labels);
      await t.pumpWidget(_in(TextDirection.rtl, bars()));
      expect(_tickXs(t, labels), ltr);
    });
  });

  group('mirrored glyphs', () {
    /// Where a mirrored icon actually points on screen: the glyph plus the flip that
    /// `matchTextDirection` applies. Choosing the other glyph AND letting Flutter flip
    /// it cancels out — which is the bug this catches.
    Future<bool> pointsRight(WidgetTester t, TextDirection d, Widget w) async {
      await t.pumpWidget(_in(d, w));
      final icon = t.widget<Icon>(find.byType(Icon).last);
      final mirrored = d == TextDirection.rtl && (icon.icon?.matchTextDirection ?? false);
      final glyphPointsRight = icon.icon == Icons.chevron_right_rounded ||
          icon.icon == Icons.arrow_forward_rounded;
      return mirrored ? !glyphPointsRight : glyphPointsRight;
    }

    testWidgets('the explore row chevron points the way out in both directions',
        (t) async {
      Widget row() => ExploreMore(
            title: 'Weather centers',
            links: [ExploreLink(icon: Icons.eco_rounded, label: 'Air quality', onTap: () {})],
          );
      expect(await pointsRight(t, TextDirection.ltr, row()), isTrue);
      expect(await pointsRight(t, TextDirection.rtl, row()), isFalse,
          reason: 'in RTL "onwards" is to the left');
    });
  });

  group('directional padding', () {
    testWidgets('EdgeInsetsDirectional actually swaps sides', (t) async {
      // A guard-rail for the fix itself: if someone "simplifies" a Directional inset
      // back to a physical one, this is the shape that stops telling the truth.
      const marker = Key('marker');
      Widget box() => const Padding(
            padding: EdgeInsetsDirectional.only(start: 40),
            child: SizedBox(key: marker, width: 20, height: 20),
          );
      await t.pumpWidget(_in(TextDirection.ltr, box()));
      final ltr = t.getTopLeft(find.byKey(marker)).dx;
      await t.pumpWidget(_in(TextDirection.rtl, box()));
      final rtl = t.getTopLeft(find.byKey(marker)).dx;
      expect(rtl, lessThan(ltr), reason: 'start: is on the right in RTL');
    });
  });
}
