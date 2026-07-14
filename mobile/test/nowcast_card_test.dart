import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/widgets/charts.dart';
import 'package:weathervio_mobile/features/home/presentation/widgets/nowcast_card.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentWeather _cur() => CurrentWeather(
      time: DateTime(2026, 6, 29, 9), temperature: 18, apparentTemperature: 18,
      weatherCode: 61, isDay: true, windSpeed: 10, windDirection: 200, windGusts: 15,
      humidity: 80, pressure: 1010, precipitation: 0.4, cloudCover: 90, uvIndex: 2, visibility: 8000,
    );

Forecast _fc(List<NowcastPoint> nc) => Forecast(
      latitude: 0, longitude: 0, timezone: 'UTC', current: _cur(),
      hourly: const [], daily: const [], nowcast: nc,
    );

Future<void> _pump(WidgetTester t, Forecast fc) async {
  await t.pumpWidget(MaterialApp(home: Scaffold(body: NowcastCard(forecast: fc))));
  await t.pump(const Duration(seconds: 1));
  expect(t.takeException(), isNull);
}

void main() {
  testWidgets('renders headline + bar chart when nowcast has points', (t) async {
    final base = DateTime(2026, 6, 29, 9);
    final nc = [for (var i = 0; i < 8; i++) NowcastPoint(base.add(Duration(minutes: 15 * i)), i < 2 ? 0.5 : 0, 60)];
    await _pump(t, _fc(nc));
    expect(find.byType(NowcastCard), findsOneWidget);
    expect(find.byType(BarSeries), findsOneWidget);
    expect(find.textContaining('Rain'), findsWidgets); // English fallback headline
  });

  testWidgets('renders nothing when nowcast is empty', (t) async {
    await _pump(t, _fc(const []));
    expect(find.byType(BarSeries), findsNothing);
  });
}
