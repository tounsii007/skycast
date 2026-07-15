import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/features/feedback/presentation/feedback_providers.dart';
import 'package:weathervio_mobile/features/feedback/presentation/forecast_feedback_card.dart';

// No-op beacon so the vote doesn't fire a real network timer during the widget test.
class _NoBeaconDio extends DioClient {
  @override
  Future<void> beacon(String url, Object body) async {}
}

Future<ProviderContainer> _pump(WidgetTester t) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  final container = ProviderContainer(overrides: [
    sharedPreferencesProvider.overrideWithValue(prefs),
    dioClientProvider.overrideWithValue(_NoBeaconDio()),
  ]);
  await t.pumpWidget(UncontrolledProviderScope(
    container: container,
    child: const MaterialApp(
      home: Scaffold(body: ForecastFeedbackCard(lat: 12.34, lon: 56.78, countryCode: 'DE')),
    ),
  ));
  return container;
}

void main() {
  testWidgets('shows the question before voting', (t) async {
    await _pump(t);
    expect(find.textContaining('accurate'), findsWidgets); // "Is today's forecast accurate?"
    expect(find.byIcon(Icons.thumb_up_alt_outlined), findsOneWidget);
  });

  testWidgets('tapping a vote records it and shows the thank-you', (t) async {
    final container = await _pump(t);
    await t.tap(find.byIcon(Icons.thumb_up_alt_outlined));
    await t.pump();
    // Vote persisted for this place/day.
    final store = container.read(feedbackStoreProvider);
    expect(store.tally().accurate, 1);
    // The vote buttons are gone; the thank-you state is shown.
    expect(find.byIcon(Icons.thumb_up_alt_outlined), findsNothing);
    expect(find.textContaining('Thanks'), findsWidgets);
  });
}
