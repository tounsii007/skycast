import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/features/ai/presentation/ai_screen.dart';
import 'package:weathervio_mobile/features/ai/presentation/widgets/activities_panel.dart';
import 'package:weathervio_mobile/features/air_quality/presentation/air_quality_screen.dart';
import 'package:weathervio_mobile/features/air_quality/presentation/pollen_screen.dart';
import 'package:weathervio_mobile/features/cities/data/world_cities.dart';
import 'package:weathervio_mobile/features/cities/presentation/countries_screen.dart';
import 'package:weathervio_mobile/features/compare/presentation/compare_screen.dart';
import 'package:weathervio_mobile/features/flood/data/flood_data.dart';
import 'package:weathervio_mobile/features/flood/domain/flood_analysis.dart';
import 'package:weathervio_mobile/features/flood/presentation/flood_screen.dart';
import 'package:weathervio_mobile/features/severe/presentation/severe_screen.dart';
import 'package:weathervio_mobile/features/home/presentation/home_screen.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';

Forecast _fc() {
  final now = DateTime(2026, 6, 23, 12);
  final cur = CurrentWeather(
    time: now, temperature: 22, apparentTemperature: 22, weatherCode: 1, isDay: true,
    windSpeed: 10, windDirection: 200, windGusts: 18, humidity: 55, pressure: 1015,
    precipitation: 0, cloudCover: 20, uvIndex: 4, visibility: 12000,
  );
  return Forecast(
    latitude: 0, longitude: 0, timezone: 'UTC', current: cur,
    hourly: [for (var i = 0; i < 24; i++) HourPoint(now.add(Duration(hours: i)), 20 + (i % 5), 1, 10, true, 8)],
    daily: [
      for (var i = 0; i < 7; i++)
        DayPoint(
          date: now.add(Duration(days: i)), weatherCode: 1, tempMax: 26, tempMin: 14,
          precipitationProbability: 10, precipitationSum: 0, sunrise: now,
          sunset: now.add(const Duration(hours: 9)), uvIndexMax: 5, windSpeedMax: 20,
        ),
    ],
  );
}

/// A river running very high: the risk band, every stat block and both charts render.
FloodData _flood() {
  final today = DateTime(2026, 6, 23);
  return FloodData(
    lat: 52.5, lon: 13.4, snapDistanceKm: 2.4, units: 'm³/s',
    current: 480, currentDate: today,
    trend7: 18, trend30: 42, trend90: -6,
    longTermMean: 200, seasonalNormal: 210, deviationPct: 128.6, percentile: 97.2,
    histMin: 40, histMax: 620, p10: 90, p50: 190, p90: 380,
    climoStartYear: 1992, climoEndYear: 2024,
    monthlyNormal: [for (var m = 0; m < 12; m++) 150 + m * 8.0],
    monthlyHigh: [for (var m = 0; m < 12; m++) 260 + m * 10.0],
    return2: 380, return5: 440, return20: 470,
    risk: 3, forecastPeak: 505, forecastPeakDate: today.add(const Duration(days: 6)),
    forecastPeakPercentile: 98.5,
    forecast: [
      for (var i = 0; i <= 30; i++)
        FloodForecastDay(
          date: today.add(Duration(days: i)),
          discharge: 480 - i.toDouble(),
          mean: 480 - i.toDouble(), median: 478 - i.toDouble(),
          min: 430 - i.toDouble(), max: 505 - i.toDouble(),
          p25: 460 - i.toDouble(), p75: 495 - i.toDouble(),
        ),
    ],
    past: [
      for (var i = 90; i >= 0; i--)
        FloodPastDay(today.subtract(Duration(days: i)), 300 + (90 - i) * 2.0),
    ],
  );
}

FloodDrivers _drivers() => FloodDrivers(
      soilMoisture: 0.38, soilMoistureMid: 0.36, snowDepth: 0.0,
      rain7: 42, rainMaxDay: 18, rainProbMax: 85, snowfall7: 0,
      days: [
        for (var i = 0; i < 7; i++)
          (date: DateTime(2026, 6, 23).add(Duration(days: i)), mm: 6.0 * i, prob: 60.0),
      ],
    );

AirQuality _aq() => const AirQuality(aqi: 30, pm25: 5, pm10: 8, ozone: 40, no2: 10, so2: 2, co: 100, pollen: {});

Future<void> _pumpScreen(WidgetTester t, Widget screen) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  await t.pumpWidget(ProviderScope(
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      forecastProvider.overrideWith((ref) async => _fc()),
      airQualityProvider.overrideWith((ref) async => _aq()),
    ],
    child: MaterialApp(home: screen),
  ));
  await t.pump(); // resolve the overridden futures
  await t.pump(const Duration(seconds: 1)); // advance entrance animations
  expect(t.takeException(), isNull);
}

void main() {
  testWidgets('HomeScreen renders with a fixture forecast', (t) async {
    await _pumpScreen(t, const HomeScreen());
    expect(find.byType(HomeScreen), findsOneWidget);
  });

  testWidgets('AirQualityScreen renders with fixture data', (t) async {
    await _pumpScreen(t, const AirQualityScreen());
    expect(find.byType(AirQualityScreen), findsOneWidget);
  });

  testWidgets('AiScreen renders with recommendations + activities panels', (t) async {
    await _pumpScreen(t, const AiScreen());
    expect(find.byType(AiScreen), findsOneWidget);
    expect(find.byType(ActivitiesPanel), findsOneWidget);
  });

  testWidgets('CompareScreen renders (only place A set, no fetch)', (t) async {
    await _pumpScreen(t, const CompareScreen());
    expect(find.byType(CompareScreen), findsOneWidget);
  });

  testWidgets('SevereScreen renders with hazard matrix', (t) async {
    await _pumpScreen(t, const SevereScreen());
    expect(find.byType(SevereScreen), findsOneWidget);
  });

  testWidgets('PollenScreen renders with fixture data', (t) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await t.pumpWidget(ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        forecastProvider.overrideWith((ref) async => _fc()),
        airQualityProvider.overrideWith((ref) async =>
            const AirQuality(aqi: 30, pm25: 5, pm10: 8, ozone: 40, no2: 10, so2: 2, co: 100,
                pollen: {'grass': 35, 'birch': 12, 'ragweed': 0})),
        pollenForecastProvider.overrideWith((ref) async => PollenForecast.fromHourly(
              ['2026-06-23T00:00', '2026-06-24T00:00'],
              {'grass': [10, 40], 'birch': [5, 2]},
            )),
      ],
      child: const MaterialApp(home: PollenScreen()),
    ));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    expect(find.byType(PollenScreen), findsOneWidget);
  });

  testWidgets('FloodScreen renders the full hydrology stack', (t) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await t.pumpWidget(ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        forecastProvider.overrideWith((ref) async => _fc()),
        floodProvider.overrideWith((ref) async => FloodBundle(_flood(), _drivers())),
      ],
      child: const MaterialApp(home: FloodScreen()),
    ));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    expect(find.byType(FloodScreen), findsOneWidget);
    // The model-guidance disclaimer is not optional chrome — it must always render.
    expect(find.text('Model guidance — not an official flood warning'), findsOneWidget);
    expect(find.text('Very high'), findsOneWidget);
  });

  testWidgets('FloodScreen says so plainly when there is no river, instead of erroring', (t) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await t.pumpWidget(ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        forecastProvider.overrideWith((ref) async => _fc()),
        floodProvider.overrideWith((ref) async => const FloodBundle(null, null)),
      ],
      child: const MaterialApp(home: FloodScreen()),
    ));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    expect(find.textContaining('no discharge to report'), findsOneWidget);
  });

  testWidgets('CountriesScreen renders with fixture data', (t) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await t.pumpWidget(ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        worldCitiesProvider.overrideWith((ref) async => const [
              City('Berlin', 'DE', 52.5, 13.4, 3600000),
              City('Munich', 'DE', 48.1, 11.6, 1500000),
              City('Paris', 'FR', 48.9, 2.3, 2100000),
            ]),
        countryBriefsProvider.overrideWith((ref) async => const <String, CurrentBrief>{}),
      ],
      child: const MaterialApp(home: CountriesScreen()),
    ));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    expect(find.byType(CountriesScreen), findsOneWidget);
    expect(find.text('Germany'), findsOneWidget);
  });
}
