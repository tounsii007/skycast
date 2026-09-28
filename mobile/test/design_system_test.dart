import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/design/icon_tile.dart';
import 'package:weathervio_mobile/core/design/metric_tile.dart';
import 'package:weathervio_mobile/core/design/notice.dart';
import 'package:weathervio_mobile/core/design/pill.dart';
import 'package:weathervio_mobile/core/design/section_heading.dart';
import 'package:weathervio_mobile/core/design/segmented_row.dart';
import 'package:weathervio_mobile/core/design/select_chip.dart';
import 'package:weathervio_mobile/core/design/tokens.dart';
import 'package:weathervio_mobile/core/design/view_scaffold.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';

void _noop() {}

Widget _host(Widget child) => MaterialApp(
      home: Scaffold(body: Padding(padding: const EdgeInsets.all(16), child: child)),
    );

void main() {
  // AppColors.active is global mutable state — never leave it flipped.
  tearDown(() => AppColors.active = AppColors.dark);

  group('IconTile', () {
    testWidgets('the five size steps grow strictly', (t) async {
      final sizes = <double>[];
      for (final s in IconTileSize.values) {
        await t.pumpWidget(_host(IconTile(Icons.air_rounded, size: s)));
        sizes.add(t.getSize(find.byType(IconTile)).width);
      }
      for (var i = 1; i < sizes.length; i++) {
        expect(sizes[i], greaterThan(sizes[i - 1]), reason: 'step $i must be larger');
      }
      // Square, so a tile never reads as a pill or a banner.
      await t.pumpWidget(_host(const IconTile(Icons.air_rounded)));
      final box = t.getSize(find.byType(IconTile));
      expect(box.width, box.height);
    });

    testWidgets('carries the tint on the glyph, and white when solid', (t) async {
      await t.pumpWidget(_host(IconTile(Icons.warning_amber_rounded, tint: AppColors.danger)));
      expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.danger);

      await t.pumpWidget(
        _host(IconTile(Icons.warning_amber_rounded, tint: AppColors.danger, solid: true)),
      );
      expect(t.widget<Icon>(find.byType(Icon)).color, Colors.white);
    });

    testWidgets('the brand variant carries the gradient and a white glyph', (t) async {
      // Three files built this by hand — the copilot head, the insight card, the
      // profile avatar — each with its own size and radius. It is the same mark the
      // nav bar's centre button carries.
      await t.pumpWidget(_host(const IconTile(Icons.auto_awesome, brand: true)));
      final box = t.widget<Container>(find.byType(Container)).decoration as BoxDecoration;
      expect(box.gradient, isNotNull);
      expect(box.color, isNull, reason: 'a gradient and a fill would fight');
      expect(box.border, isNull);
      expect(t.widget<Icon>(find.byType(Icon)).color, Colors.white);
    });

    testWidgets('only the large brand tiles glow', (t) async {
      await t.pumpWidget(_host(const IconTile(Icons.auto_awesome, brand: true)));
      final small = t.widget<Container>(find.byType(Container)).decoration as BoxDecoration;
      expect(small.boxShadow, isNull, reason: 'a 36 px tile with a 16 px glow is a smudge');

      await t.pumpWidget(
        _host(const IconTile(Icons.auto_awesome, size: IconTileSize.lg, brand: true)),
      );
      final large = t.widget<Container>(find.byType(Container)).decoration as BoxDecoration;
      expect(large.boxShadow, isNotNull);
    });

    testWidgets('adds no semantics of its own — the label next to it speaks', (t) async {
      final handle = t.ensureSemantics();
      await t.pumpWidget(_host(const IconTile(Icons.air_rounded)));
      expect(find.bySemanticsLabel('air'), findsNothing);
      handle.dispose();
    });
  });

  group('IconAction', () {
    testWidgets('the touch target reaches the platform minimum', (t) async {
      await t.pumpWidget(_host(Align(
        child: IconAction(Icons.search_rounded, label: 'Search a place', onTap: () {}),
      )));
      final target = t.getSize(find.byType(InkWell));
      expect(target.width, greaterThanOrEqualTo(44));
      expect(target.height, greaterThanOrEqualTo(44));
      // The tile itself stays the size it looks; only the target around it grows.
      expect(t.getSize(find.byType(IconTile)).width, lessThan(target.width));
    });

    testWidgets('names itself as a button for a screen reader', (t) async {
      final handle = t.ensureSemantics();
      await t.pumpWidget(_host(Align(
        child: IconAction(Icons.share_rounded, label: 'Share', onTap: () {}),
      )));
      expect(find.bySemanticsLabel('Share'), findsWidgets);
      handle.dispose();
    });

    testWidgets('taps through', (t) async {
      var taps = 0;
      await t.pumpWidget(_host(Align(
        child: IconAction(Icons.share_rounded, label: 'Share', onTap: () => taps++),
      )));
      await t.tap(find.byType(IconAction));
      expect(taps, 1);
    });

    testWidgets('outlined sits on the surface, not on a tint', (t) async {
      await t.pumpWidget(_host(const IconTile(Icons.search_rounded, outlined: true)));
      final box = t.widget<Container>(find.byType(Container)).decoration as BoxDecoration;
      expect(box.color, AppColors.surface);
      expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.inkSoft);
    });
  });

  group('SectionHeading', () {
    testWidgets('prints the text as given — no capitals pass', (t) async {
      await t.pumpWidget(_host(const SectionHeading('Air quality')));
      expect(find.text('Air quality'), findsOneWidget);
      expect(find.text('AIR QUALITY'), findsNothing);
    });

    testWidgets('announces itself as a heading', (t) async {
      final handle = t.ensureSemantics();
      await t.pumpWidget(_host(const SectionHeading('Pollutants')));
      expect(t.getSemantics(find.text('Pollutants')), isSemantics(isHeader: true));
      handle.dispose();
    });

    testWidgets('holds a trailing action on the same line', (t) async {
      await t.pumpWidget(_host(SectionHeading(
        'Pollen',
        trailing: TextButton(onPressed: () {}, child: const Text('Details')),
      )));
      final heading = t.getRect(find.text('Pollen'));
      final action = t.getRect(find.text('Details'));
      expect((heading.center.dy - action.center.dy).abs(), lessThan(heading.height));
    });

    testWidgets('sub line renders under the heading', (t) async {
      await t.pumpWidget(_host(const SectionHeading('Records', sub: 'Since 1940')));
      expect(t.getRect(find.text('Since 1940')).top,
          greaterThan(t.getRect(find.text('Records')).top));
    });
  });

  group('SegmentedRow', () {
    Widget row(int value, void Function(int) onChanged) => _host(SegmentedRow<int>(
          value: value,
          onChanged: onChanged,
          segments: const [Segment(14, label: '14'), Segment(21, label: '21'), Segment(30, label: '30')],
        ));

    testWidgets('picking a segment reports it once, and re-picking reports nothing',
        (t) async {
      final picked = <int>[];
      await t.pumpWidget(row(14, picked.add));
      await t.tap(find.text('21'));
      expect(picked, [21]);
      // Tapping what is already chosen is not a change; firing again would make a
      // caller that re-fetches on every change fetch for nothing.
      await t.tap(find.text('14'));
      expect(picked, [21]);
    });

    testWidgets('the chosen segment is the only one tinted', (t) async {
      await t.pumpWidget(row(21, (_) {}));
      Color? colorOf(String s) => t.widget<Text>(find.text(s)).style?.color;
      expect(colorOf('21'), AppColors.primary);
      expect(colorOf('14'), AppColors.inkDim);
      expect(colorOf('30'), AppColors.inkDim);
    });

    testWidgets('every segment clears the platform touch minimum', (t) async {
      await t.pumpWidget(row(14, (_) {}));
      for (var i = 0; i < 3; i++) {
        expect(t.getSize(find.byType(InkWell).at(i)).height, greaterThanOrEqualTo(38));
      }
    });

    testWidgets('it lays out beside something else, where there is no width to share',
        (t) async {
      // An Expanded child in an unbounded Row cannot be laid out at all, which is what
      // a segmented row next to a Spacer would be. `expanded: false` sizes each
      // segment to its own label instead.
      await t.pumpWidget(_host(Row(children: [
        const Text('country'),
        const Spacer(),
        SegmentedRow<int>(
          value: 0,
          expanded: false,
          onChanged: (_) {},
          segments: const [Segment(0, label: 'Today'), Segment(1, label: 'Tomorrow')],
        ),
      ])));
      expect(t.takeException(), isNull);
      expect(find.text('Tomorrow'), findsOneWidget);
    });

    testWidgets('an icon-only segment still names itself', (t) async {
      final handle = t.ensureSemantics();
      await t.pumpWidget(_host(SegmentedRow<String>(
        value: 'temp',
        onChanged: (_) {},
        segments: const [
          Segment('temp', icon: Icons.thermostat_rounded, semanticLabel: 'Temperature'),
          Segment('wind', icon: Icons.air_rounded, semanticLabel: 'Wind'),
        ],
      )));
      expect(find.bySemanticsLabel('Temperature'), findsOneWidget);
      expect(find.bySemanticsLabel('Wind'), findsOneWidget);
      handle.dispose();
    });
  });

  group('SelectChip', () {
    testWidgets('a chip takes a tap and says it is chosen', (t) async {
      final handle = t.ensureSemantics();
      var taps = 0;
      await t.pumpWidget(_host(Align(
        child: SelectChip(label: 'Beaches', selected: true, onTap: () => taps++),
      )));
      await t.tap(find.text('Beaches'));
      expect(taps, 1);
      // The node hangs below the SelectChip element, so find it by what it says.
      expect(t.getSemantics(find.bySemanticsLabel('Beaches')),
          isSemantics(isSelected: true, isButton: true, label: 'Beaches'));
      handle.dispose();
    });

    testWidgets('it clears the touch minimum even with a one-word label', (t) async {
      await t.pumpWidget(_host(const Align(
        child: SelectChip(label: 'Ski', selected: false, onTap: _noop),
      )));
      expect(t.getSize(find.byType(InkWell)).height, greaterThanOrEqualTo(40));
    });

    testWidgets('an unchosen chip sits on the surface, a chosen one in its tint',
        (t) async {
      await t.pumpWidget(_host(const Align(
        child: SelectChip(label: 'Ski', selected: false, onTap: _noop),
      )));
      expect(t.widget<Text>(find.text('Ski')).style?.color, AppColors.inkSoft);

      await t.pumpWidget(_host(Align(
        child: SelectChip(label: 'Ski', selected: true, tint: AppColors.accent, onTap: _noop),
      )));
      await t.pumpAndSettle();
      expect(t.widget<Text>(find.text('Ski')).style?.color, AppColors.accent);
    });
  });

  group('Pill', () {
    testWidgets('the tint carries the meaning — fill and label share it', (t) async {
      await t.pumpWidget(_host(Align(child: Pill('Warning', tint: AppColors.danger))));
      expect(t.widget<Text>(find.text('Warning')).style?.color, AppColors.danger);
      final box = t.widget<Container>(find.byType(Container).first).decoration as BoxDecoration;
      expect(box.color, AppColors.danger.withValues(alpha: 0.16));
      expect(box.border, isNull, reason: 'a tinted pill needs no frame as well');
    });

    testWidgets('neutral sits on the surface, with a hairline instead', (t) async {
      await t.pumpWidget(_host(const Align(child: Pill('Birch 12', neutral: true))));
      final box = t.widget<Container>(find.byType(Container).first).decoration as BoxDecoration;
      expect(box.border, isNotNull);
      expect(t.widget<Text>(find.text('Birch 12')).style?.color, AppColors.inkSoft);
    });

    testWidgets('a dot or a glyph can lead, but never both by accident', (t) async {
      await t.pumpWidget(_host(Align(child: Pill('Warmer', tint: AppColors.hot, dot: true))));
      expect(find.byType(Icon), findsNothing);

      await t.pumpWidget(_host(Align(
        child: Pill('Gale', tint: AppColors.warning, icon: Icons.warning_amber_rounded),
      )));
      expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.warning);
    });

    testWidgets('it stays as narrow as its text', (t) async {
      await t.pumpWidget(_host(const Align(child: Pill('Hi'))));
      expect(t.getSize(find.byType(Pill)).width, lessThan(80));
    });
  });

  group('Notice', () {
    testWidgets('each tone picks its own colour', (t) async {
      final seen = <NoticeTone, Color?>{};
      for (final tone in NoticeTone.values) {
        await t.pumpWidget(_host(Notice('Something happened', tone: tone)));
        seen[tone] = t.widget<Icon>(find.byType(Icon)).color;
      }
      expect(seen.values.toSet().length, NoticeTone.values.length,
          reason: 'four tones, four colours');
      expect(seen[NoticeTone.warn], AppColors.warning);
      expect(seen[NoticeTone.danger], AppColors.danger);
    });

    testWidgets('a paragraph is set in ink, a compact banner in its tone', (t) async {
      await t.pumpWidget(_host(const Notice('A longer explanation of the caveat.')));
      expect(t.widget<Text>(find.text('A longer explanation of the caveat.')).style?.color,
          AppColors.ink);

      await t.pumpWidget(_host(const Notice('Saved data', tone: NoticeTone.warn, compact: true)));
      expect(t.widget<Text>(find.text('Saved data')).style?.color, AppColors.warning);
    });

    testWidgets('title sits above the body', (t) async {
      await t.pumpWidget(_host(const Notice('Body text', title: 'Heads up')));
      expect(t.getRect(find.text('Body text')).top,
          greaterThan(t.getRect(find.text('Heads up')).top));
    });

    testWidgets('follows the palette when the theme flips', (t) async {
      AppColors.active = AppColors.light;
      await t.pumpWidget(_host(const Notice('Light', tone: NoticeTone.info)));
      expect(t.widget<Icon>(find.byType(Icon)).color, AppColors.light.primary);
    });
  });

  group('MetricGrid', () {
    Widget tile(String label, String value) => MetricTile(label: label, value: value);

    testWidgets('lays two tiles to a row', (t) async {
      await t.pumpWidget(_host(MetricGrid([
        tile('PM2.5', '12'),
        tile('PM10', '20'),
        tile('Ozone', '55'),
        tile('NO2', '9'),
      ])));
      final a = t.getRect(find.byType(MetricTile).at(0));
      final b = t.getRect(find.byType(MetricTile).at(1));
      final c = t.getRect(find.byType(MetricTile).at(2));
      expect(b.top, a.top, reason: 'first two share a row');
      expect(c.top, greaterThan(a.bottom), reason: 'third starts a new row');
    });

    testWidgets('an odd last tile takes the whole width, leaving no hole', (t) async {
      await t.pumpWidget(_host(MetricGrid([
        tile('A', '1'),
        tile('B', '2'),
        tile('C', '3'),
      ])));
      final first = t.getRect(find.byType(MetricTile).at(0));
      final last = t.getRect(find.byType(MetricTile).at(2));
      expect(last.width, greaterThan(first.width * 1.8));
    });

    testWidgets('siblings in a row end on the same line', (t) async {
      await t.pumpWidget(_host(MetricGrid([
        MetricTile(label: 'With a foot', value: '3', foot: 'and a second line'),
        const MetricTile(label: 'Bare', value: '4'),
      ])));
      final a = t.getRect(find.byType(MetricTile).at(0));
      final b = t.getRect(find.byType(MetricTile).at(1));
      expect(b.height, a.height);
    });

    testWidgets('empty grid renders nothing', (t) async {
      await t.pumpWidget(_host(const MetricGrid([])));
      expect(find.byType(MetricTile), findsNothing);
    });

    testWidgets('the value and its unit are one accessible reading', (t) async {
      final handle = t.ensureSemantics();
      await t.pumpWidget(_host(const MetricTile(label: 'Wind', value: '18', unit: 'km/h')));
      expect(find.bySemanticsLabel('Wind: 18 km/h'), findsOneWidget);
      handle.dispose();
    });
  });

  group('ViewScaffold', () {
    Widget view({int items = 24}) => MaterialApp(
          home: ViewScaffold(
            icon: Icons.eco_rounded,
            title: 'Air quality',
            description: 'What the air over this place is carrying right now.',
            children: [
              for (var i = 0; i < items; i++)
                SizedBox(height: 80, child: Center(child: Text('row $i'))),
            ],
          ),
        );

    double barOpacity(WidgetTester t) => t
        .widgetList<AnimatedOpacity>(find.byType(AnimatedOpacity))
        .map((w) => w.opacity)
        .fold<double>(0, math.max);

    testWidgets('shows the head, and keeps the bar title hidden until scrolled', (t) async {
      await t.pumpWidget(view());
      await t.pump();
      expect(find.byType(ViewHeader), findsOneWidget);
      expect(find.text('What the air over this place is carrying right now.'), findsOneWidget);
      expect(barOpacity(t), 0, reason: 'nothing is behind the bar yet');

      await t.drag(find.byType(CustomScrollView), const Offset(0, -260));
      await t.pumpAndSettle();
      expect(barOpacity(t), 1, reason: 'the big title has scrolled away');

      await t.drag(find.byType(CustomScrollView), const Offset(0, 400));
      await t.pumpAndSettle();
      expect(barOpacity(t), 0, reason: 'and back again at the top');
    });

    testWidgets('a horizontal strip inside the page does not flip the bar', (t) async {
      await t.pumpWidget(MaterialApp(
        home: ViewScaffold(
          icon: Icons.eco_rounded,
          title: 'Air quality',
          children: [
            SizedBox(
              height: 90,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [for (var i = 0; i < 20; i++) const SizedBox(width: 120)],
              ),
            ),
            for (var i = 0; i < 20; i++) const SizedBox(height: 80),
          ],
        ),
      ));
      await t.pump();
      await t.drag(find.byType(ListView), const Offset(-300, 0));
      await t.pumpAndSettle();
      expect(barOpacity(t), 0);
    });

    testWidgets('the footer and the note survive an empty body, in that order', (t) async {
      // The state that matters: the load failed, so `children` is one error card. A
      // reader stuck there is the one who most needs somewhere else to go, which is
      // why the way out hangs off the frame and not off the data branch.
      await t.pumpWidget(MaterialApp(
        home: ViewScaffold(
          icon: Icons.eco_rounded,
          title: 'Air quality',
          footer: const Text('where to next'),
          note: const Text('data from somewhere'),
          children: const [Text('could not load')],
        ),
      ));
      await t.pump();
      expect(find.text('where to next'), findsOneWidget);
      expect(t.getRect(find.text('where to next')).top,
          greaterThan(t.getRect(find.text('could not load')).top));
      expect(t.getRect(find.text('data from somewhere')).top,
          greaterThan(t.getRect(find.text('where to next')).top),
          reason: 'the colophon closes the page, after the way out');
    });

    testWidgets('the back button pops the route', (t) async {
      var popped = false;
      await t.pumpWidget(MaterialApp(
        home: Builder(
          builder: (c) => Scaffold(
            body: TextButton(
              onPressed: () => Navigator.of(c)
                  .push(MaterialPageRoute<void>(
                      builder: (_) => const ViewScaffold(
                            icon: Icons.eco_rounded,
                            title: 'Pushed',
                            children: [SizedBox(height: 40)],
                          )))
                  .then((_) => popped = true),
              child: const Text('open'),
            ),
          ),
        ),
      ));
      await t.tap(find.text('open'));
      await t.pumpAndSettle();
      expect(find.text('Pushed'), findsWidgets);
      await t.tap(find.byIcon(Icons.arrow_back_rounded));
      await t.pumpAndSettle();
      expect(popped, isTrue);
    });

    testWidgets('pull-to-refresh is wired only when a handler is given', (t) async {
      await t.pumpWidget(view());
      await t.pump();
      expect(find.byType(RefreshIndicator), findsNothing);

      var refreshed = false;
      await t.pumpWidget(MaterialApp(
        home: ViewScaffold(
          icon: Icons.eco_rounded,
          title: 'Air quality',
          onRefresh: () async => refreshed = true,
          children: [for (var i = 0; i < 20; i++) const SizedBox(height: 80)],
        ),
      ));
      await t.pump();
      expect(find.byType(RefreshIndicator), findsOneWidget);
      await t.fling(find.byType(CustomScrollView), const Offset(0, 320), 1200);
      await t.pumpAndSettle();
      expect(refreshed, isTrue);
    });
  });

  test('the layout scale is ordered and the gutter matches the card gap family', () {
    expect([Sp.xs, Sp.sm, Sp.md, Sp.lg, Sp.xl, Sp.xxl],
        [4.0, 8.0, 12.0, 16.0, 20.0, 28.0]);
    expect(Sp.gutter, Sp.lg);
    expect(Rd.chip, lessThan(Rd.tile));
    expect(Rd.tile, lessThan(Rd.card));
  });
}
