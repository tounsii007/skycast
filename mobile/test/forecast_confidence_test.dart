import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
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
    Widget host(Widget c) => MaterialApp(home: Scaffold(body: Center(child: c)));

    testWidgets('renders the label for a known level', (tester) async {
      await tester.pumpWidget(host(const ConfidenceChip(level: ForecastConfidence.high, label: 'High confidence')));
      expect(find.text('High confidence'), findsOneWidget);
    });

    testWidgets('renders nothing for unknown', (tester) async {
      await tester.pumpWidget(host(const ConfidenceChip(level: ForecastConfidence.unknown, label: 'x')));
      expect(find.text('x'), findsNothing);
    });
  });
}
