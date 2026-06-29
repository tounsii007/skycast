import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/home_widget/widget_preview.dart';

// The in-app preview renders from the same payload map the native widget uses, so
// a simple pump asserts the user sees place / temp / condition / hi-lo.

Widget _host(Widget child) => MaterialApp(home: Scaffold(body: Center(child: child)));

void main() {
  testWidgets('WidgetPreviewCard shows place, temp, condition and hi/lo', (tester) async {
    await tester.pumpWidget(_host(const WidgetPreviewCard(data: {
      'place': 'Marburg',
      'temp': '21°',
      'condition': 'Gewitter',
      'icon': '⛈️',
      'high': '27°',
      'low': '14°',
      'updated': '09:05',
    })));

    expect(find.text('Marburg'), findsOneWidget);
    expect(find.text('21°'), findsOneWidget);
    expect(find.text('Gewitter'), findsOneWidget);
    expect(find.text('⛈️'), findsOneWidget);
    expect(find.text('↑ 27°   ↓ 14°'), findsOneWidget);
    expect(find.text('⟳ 09:05'), findsOneWidget);
  });

  testWidgets('hides the hi/lo row when absent', (tester) async {
    await tester.pumpWidget(_host(const WidgetPreviewCard(data: {
      'place': 'X',
      'temp': '10°',
      'condition': 'Clear',
      'icon': '☀️',
      'high': '',
      'low': '',
      'updated': '',
    })));
    expect(find.textContaining('↑'), findsNothing);
    expect(find.textContaining('⟳'), findsNothing);
  });
}
