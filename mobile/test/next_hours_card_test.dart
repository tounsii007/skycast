import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/core/widgets/charts.dart';
import 'package:weathervio_mobile/features/home/presentation/widgets/next_hours_card.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentWeather _cur(DateTime now) => CurrentWeather(
      time: now, temperature: 20, apparentTemperature: 20, weatherCode: 1, isDay: true,
      windSpeed: 10, windDirection: 200, windGusts: 15, humidity: 55, pressure: 1015,
      precipitation: 0, cloudCover: 20, uvIndex: 4, visibility: 12000,
    );

Forecast _fc(DateTime now, {required bool withRain}) => Forecast(
      latitude: 0, longitude: 0, timezone: 'UTC', current: _cur(now),
      hourly: [
        for (var i = 0; i < 48; i++)
          HourPoint(now.add(Duration(hours: i)), 18 + (i % 6).toDouble(), 1,
              withRain ? (i % 3 == 0 ? 60 : 10) : 0, true, 8),
      ],
      daily: const [],
    );

Future<void> _pump(WidgetTester t, Forecast fc) async {
  await t.pumpWidget(MaterialApp(
    home: Scaffold(body: NextHoursCard(forecast: fc, units: UnitSystem.metric)),
  ));
  await t.pump(const Duration(seconds: 1));
  expect(t.takeException(), isNull);
}

void main() {
  final now = DateTime(2026, 6, 29, 9);

  testWidgets('renders the 48h temperature ribbon', (t) async {
    await _pump(t, _fc(now, withRain: false));
    expect(find.byType(NextHoursCard), findsOneWidget);
    expect(find.byType(HeatStrip), findsOneWidget);
  });

  testWidgets('shows the precip-probability bars when rain is expected', (t) async {
    await _pump(t, _fc(now, withRain: true));
    expect(find.byType(BarSeries), findsOneWidget);
  });

  testWidgets('hides the precip bars when no rain', (t) async {
    await _pump(t, _fc(now, withRain: false));
    expect(find.byType(BarSeries), findsNothing);
  });
}
