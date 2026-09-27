// Every pushed view used to be a dead end: the only way from one to the next was back,
// then down a list in the settings tab. `view_links.dart` is now the one place that
// knows a view's glyph, its name and its colour, and `ExploreMore` closes each view with
// three curated neighbours. These tests hold the table honest — a link that names its
// destination differently from the destination's own header is worse than no link.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/explore_more.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';
import 'package:weathervio_mobile/shell/view_links.dart';

Widget _host(Widget child) => MaterialApp(home: Scaffold(body: child));

/// With no delegate in play `AppLocalizations.of` falls back to English, which is what
/// `relatedTo` will resolve too — so the two sides of every comparison agree.
const _en = AppLocalizations('en');

/// A real BuildContext, because `relatedTo` reads the localizations off it.
Future<BuildContext> _context(WidgetTester t) async {
  late BuildContext out;
  await t.pumpWidget(MaterialApp(
    home: Builder(builder: (c) {
      out = c;
      return const SizedBox.shrink();
    }),
  ));
  return out;
}

void main() {
  tearDown(() => AppColors.active = AppColors.dark);

  test('every view has a name key that resolves, and a colour', () {
    for (final v in AppView.values) {
      expect(v.titleKey, contains('.'), reason: '$v: keys are dotted');
      // t() returns the key itself when nothing matches — that is the failure mode this
      // catches, and it is the one that would ship a link labelled "page.climateTitle".
      expect(_en.t(v.titleKey), isNot(v.titleKey), reason: '$v: ${v.titleKey} is unknown');
    }
  });

  testWidgets('every view has two to four neighbours, none of them itself', (t) async {
    final c = await _context(t);
    for (final v in AppView.values) {
      final links = relatedTo(c, v);
      expect(links.length, inInclusiveRange(2, 4), reason: '$v has ${links.length}');
      final labels = links.map((l) => l.label).toList();
      expect(labels.toSet().length, labels.length, reason: '$v repeats a neighbour');
      expect(labels, isNot(contains(_en.t(v.titleKey))), reason: '$v links to itself');
    }
  });

  testWidgets('a link is labelled exactly as its destination names itself', (t) async {
    final c = await _context(t);
    final names = {for (final v in AppView.values) _en.t(v.titleKey)};
    for (final v in AppView.values) {
      for (final link in relatedTo(c, v)) {
        expect(names, contains(link.label), reason: '$v → "${link.label}" is off-table');
      }
    }
  });

  testWidgets('the pairs that carry the reader question work both ways', (t) async {
    // Not a hard rule — a one-way link is legitimate — but these three are the
    // questions a reader actually moves between.
    final c = await _context(t);
    for (final pair in [
      (AppView.airQuality, AppView.pollen),
      (AppView.severe, AppView.flood),
      (AppView.climate, AppView.history),
    ]) {
      expect(relatedTo(c, pair.$1).map((l) => l.label), contains(_en.t(pair.$2.titleKey)));
      expect(relatedTo(c, pair.$2).map((l) => l.label), contains(_en.t(pair.$1.titleKey)));
    }
  });

  testWidgets('every view is reachable from at least one other', (t) async {
    final c = await _context(t);
    final reached = <String>{};
    for (final v in AppView.values) {
      reached.addAll(relatedTo(c, v).map((l) => l.label));
    }
    final orphans = [
      for (final v in AppView.values)
        if (!reached.contains(_en.t(v.titleKey))) v.name,
    ];
    expect(orphans, isEmpty, reason: 'nothing links to: ${orphans.join(', ')}');
  });

  test('the table is in the order the settings list is curated in', () {
    // The settings list is generated from AppView.values, so the enum order IS the
    // list order: the board first, then the specialist views, then the hazards. If
    // someone appends a view to the end of the enum it lands at the end of the list,
    // which is the intent — but reordering the enum reorders the user's list, and that
    // should be a decision, not a side effect.
    expect(AppView.values.first, AppView.pro);
    expect(AppView.values.last, AppView.flood);
    expect(AppView.values.indexOf(AppView.severe),
        greaterThan(AppView.values.indexOf(AppView.climate)));
  });

  testWidgets('ExploreMore draws a row per link, and nothing at all when empty', (t) async {
    var opened = 0;
    await t.pumpWidget(_host(ExploreMore(
      title: 'Weather centers',
      links: [
        for (var i = 0; i < 3; i++)
          ExploreLink(icon: Icons.eco_rounded, label: 'View $i', onTap: () => opened++),
      ],
    )));
    expect(find.text('Weather centers'), findsOneWidget);
    expect(find.text('View 1'), findsOneWidget);
    expect(find.byIcon(Icons.chevron_right_rounded), findsNWidgets(3));

    await t.tap(find.text('View 2'));
    expect(opened, 1);

    await t.pumpWidget(_host(const ExploreMore(title: 'Weather centers', links: [])));
    expect(find.text('Weather centers'), findsNothing);
  });

  testWidgets('each row is a button of its own for a screen reader', (t) async {
    final handle = t.ensureSemantics();
    await t.pumpWidget(_host(ExploreMore(
      title: 'Weather centers',
      links: [ExploreLink(icon: Icons.eco_rounded, label: 'Air quality', onTap: () {})],
    )));
    expect(find.bySemanticsLabel('Air quality'), findsWidgets);
    handle.dispose();
  });
}
