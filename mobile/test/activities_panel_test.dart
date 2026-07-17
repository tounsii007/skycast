import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_engine.dart';
import 'package:weathervio_mobile/features/ai/presentation/widgets/activities_panel.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CopilotContext _ctx() {
  final now = DateTime(2026, 6, 3, 12);
  return CopilotContext(
    lang: 'en',
    units: UnitSystem.metric,
    place: const GeoPlace(
      id: 1, name: 'Berlin', latitude: 52.52, longitude: 13.40,
      country: 'Germany', countryCode: 'DE', timezone: 'Europe/Berlin',
    ),
    forecast: Forecast(
      latitude: 52.52, longitude: 13.40, timezone: 'Europe/Berlin',
      current: CurrentWeather(
        time: now, temperature: 20, apparentTemperature: 19, weatherCode: 1, isDay: true,
        windSpeed: 8, windDirection: 200, windGusts: 14, humidity: 55, pressure: 1015,
        precipitation: 0, cloudCover: 15, uvIndex: 4, visibility: 12000,
      ),
      hourly: [for (var i = 0; i < 6; i++) HourPoint(now.add(Duration(hours: i)), 20, 1, 5, true, 8)],
      daily: const [],
    ),
  );
}

void main() {
  testWidgets('ActivitiesPanel renders a card per activity with names + scores', (t) async {
    await t.pumpWidget(MaterialApp(
      home: Scaffold(body: SingleChildScrollView(child: ActivitiesPanel(ctx: _ctx()))),
    ));
    await t.pump();
    expect(t.takeException(), isNull);

    // English fallback labels (no AppLocalizations delegate → 'en').
    for (final name in ['Hiking', 'Running', 'Cycling', 'Camping', 'Grilling']) {
      expect(find.text(name), findsOneWidget);
    }
    // Score suffix appears on every card.
    expect(find.text(' /100'), findsNWidgets(5));
  });
}
