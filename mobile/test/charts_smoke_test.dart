import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/widgets/charts.dart';

Future<void> _pump(WidgetTester t, Widget child) async {
  await t.pumpWidget(MaterialApp(home: Scaffold(body: Center(child: child))));
  await t.pump(const Duration(seconds: 1)); // let any reveal animation advance
  expect(t.takeException(), isNull);
}

Color _blue(double v) => Colors.blue;

void main() {
  group('Sparkline', () {
    testWidgets('renders with data', (t) async {
      await _pump(t, const Sparkline(values: [1, 4, 2, 8, 5, 9, 3]));
    });
    testWidgets('survives empty data', (t) async {
      await _pump(t, const Sparkline(values: []));
    });
  });

  group('HeatStrip', () {
    testWidgets('renders with data', (t) async {
      await _pump(t, HeatStrip(values: const [1, 2, 3, 4, 5], colorFor: _blue));
    });
    testWidgets('survives empty data', (t) async {
      await _pump(t, HeatStrip(values: const [], colorFor: _blue));
    });
  });

  group('BarSeries', () {
    testWidgets('renders with data', (t) async {
      await _pump(t, const BarSeries(values: [3, 1, 4, 1, 5, 9, 2]));
    });
    testWidgets('survives empty data', (t) async {
      await _pump(t, const BarSeries(values: []));
    });
  });

  group('WindRose', () {
    testWidgets('renders 16 sectors', (t) async {
      final rose = [for (var i = 0; i < 16; i++) RoseSector(i / 16, 10.0)];
      await _pump(t, WindRose(rose: rose, colorFor: _blue));
    });
    testWidgets('survives all-calm (zero frequency) sectors', (t) async {
      final rose = [for (var i = 0; i < 16; i++) const RoseSector(0, 0)];
      await _pump(t, WindRose(rose: rose, colorFor: _blue));
    });
  });
}
