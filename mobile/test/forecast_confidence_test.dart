import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/theme/app_colors.dart';
import 'package:weathervio_mobile/features/weather/domain/forecast_confidence.dart';
import 'package:weathervio_mobile/features/weather/presentation/widgets/confidence_chip.dart';

void main() {
  group('confidenceFromSpread', () {
    test('classifies the model temperature spread', () {
      expect(confidenceFromSpread(0), ForecastConfidence.unknown); // no multi-model signal
      expect(confidenceFromSpread(0.8), ForecastConfidence.high);
      expect(confidenceFromSpread(1.5), ForecastConfidence.medium); // boundary
      expect(confidenceFromSpread(2.9), ForecastConfidence.medium);
      expect(confidenceFromSpread(3.5), ForecastConfidence.low); // boundary
      expect(confidenceFromSpread(6.0), ForecastConfidence.low);
    });
    test('maps each level to an l10n key', () {
      expect(confidenceLabelKey(ForecastConfidence.high), 'conf.high');
      expect(confidenceLabelKey(ForecastConfidence.low), 'conf.low');
    });
  });

  group('ConfidenceChip', () {
    // The chip gets at most [width] — the hero leaves 284 dp for it on a 360-dp phone.
    Widget host(Widget c, {double width = 400}) => MaterialApp(
          home: Scaffold(
            body: Center(
              child: SizedBox(width: width, child: Align(alignment: AlignmentDirectional.centerStart, child: c)),
            ),
          ),
        );

    testWidgets('renders title and level on one line when they fit', (tester) async {
      await tester.pumpWidget(host(const ConfidenceChip(
        level: ForecastConfidence.high,
        title: 'Model agreement',
        label: 'High confidence',
      ), width: 600));
      expect(find.text('Model agreement · High confidence'), findsOneWidget);
    });

    testWidgets('stacks title and level instead of splitting a phrase when the row is narrow', (tester) async {
      await tester.pumpWidget(host(const ConfidenceChip(
        level: ForecastConfidence.medium,
        title: 'Model agreement',
        label: 'Moderate confidence',
      ), width: 200));
      expect(find.text('Model agreement · Moderate confidence'), findsNothing);
      expect(find.text('Model agreement'), findsOneWidget);
      expect(find.text('Moderate confidence'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('never overflows, even when one part alone is wider than the row', (tester) async {
      // The longest pair of the 34 locales (vi). Before, a Row without Flexible overflowed here.
      await tester.pumpWidget(host(const ConfidenceChip(
        level: ForecastConfidence.medium,
        title: 'Mức đồng thuận giữa các mô hình',
        label: 'Độ tin cậy vừa phải',
      ), width: 284));
      expect(tester.takeException(), isNull);
      expect(find.text('Mức đồng thuận giữa các mô hình'), findsOneWidget);
    });

    testWidgets('renders nothing for unknown', (tester) async {
      await tester.pumpWidget(host(const ConfidenceChip(level: ForecastConfidence.unknown, title: 'x', label: 'y')));
      expect(find.text('x · y'), findsNothing);
      expect(find.text('x'), findsNothing);
    });

    double contrast(Color a, Color b) {
      final la = a.computeLuminance();
      final lb = b.computeLuminance();
      return (la > lb ? la + 0.05 : lb + 0.05) / (la > lb ? lb + 0.05 : la + 0.05);
    }

    for (final palette in [AppColors.light, AppColors.dark]) {
      test('holds WCAG AA on the ${palette.brightness.name} theme chip', () {
        // Light used AppColors.success/danger and a fixed #FF9F43 on a 16 % tint: 3.39 / 1.83 / 3.91 : 1.
        final light = palette.brightness == Brightness.light;
        for (final level in [ForecastConfidence.high, ForecastConfidence.medium, ForecastConfidence.low]) {
          final text = ConfidenceChip.tone(level, light: light);
          final ratio = contrast(text, ConfidenceChip.fill(text, palette.surface));
          expect(ratio, greaterThanOrEqualTo(4.5), reason: '$level: ${ratio.toStringAsFixed(2)} : 1');
        }
      });
    }
  });
}
