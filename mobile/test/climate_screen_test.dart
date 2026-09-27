import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/features/climate/data/climate_data.dart';
import 'package:weathervio_mobile/features/climate/presentation/climate_screen.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';

ClimateData _climate() {
  final now = DateTime(2026, 6, 23);
  return ClimateData(
    // A northern-hemisphere seasonal curve → mid-year months score best.
    monthlyTempNormal: const [1, 2, 6, 11, 16, 20, 22, 21, 17, 11, 6, 2],
    monthlyPrecipNormal: const [45, 40, 42, 40, 55, 60, 65, 60, 50, 55, 60, 50],
    anomaly: 1.2,
    refMean: 11.5,
    baselineMean: 10.3,
    hdd: 2600,
    cdd: 120,
    gdd: 1400,
    frost: 60,
    ice: 12,
    summer: 30,
    hot: 4,
    tropical: 0,
    warmest: ClimateRecord(now, 36),
    coldest: ClimateRecord(now, -14),
    wettest: ClimateRecord(now, 48),
    warmestNight: ClimateRecord(now, 21),
    coldestDay: ClimateRecord(now, -8),
    biggestSwing: ClimateRecord(now, 19),
    baselineStartYear: 2016,
    baselineEndYear: 2025,
    refYearDays: 365,
    trend: null,
  );
}

Forecast _fc() {
  final now = DateTime(2026, 6, 23, 12);
  return Forecast(
    latitude: 52.5, longitude: 13.4, timezone: 'Europe/Berlin',
    current: CurrentWeather(
      time: now, temperature: 21, apparentTemperature: 21, weatherCode: 1, isDay: true,
      windSpeed: 9, windDirection: 200, windGusts: 15, humidity: 55, pressure: 1015,
      precipitation: 0, cloudCover: 20, uvIndex: 5, visibility: 12000,
    ),
    hourly: const [], daily: const [],
  );
}

void main() {
  testWidgets('ClimateScreen renders normals + best-time section from a fixture', (t) async {
    // Tall viewport so the lazy ListView builds every section (incl. best-time).
    t.view.physicalSize = const Size(1200, 4200);
    t.view.devicePixelRatio = 1.0;
    addTearDown(t.view.resetPhysicalSize);
    addTearDown(t.view.resetDevicePixelRatio);
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await t.pumpWidget(ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        forecastProvider.overrideWith((ref) async => _fc()),
        climateProvider.overrideWith((ref) async => _climate()),
      ],
      child: const MaterialApp(home: ClimateScreen()),
    ));
    await t.pump();
    await t.pump(const Duration(seconds: 1));
    expect(t.takeException(), isNull);
    expect(find.byType(ClimateScreen), findsOneWidget);
    // The best-time section builds and shows its localized heading. CardHeading sets
    // it as written — the capitals went with SectionLabel in v1.55; with no delegate,
    // l10n falls to the 'en' string.
    expect(find.text('Month-by-month weather'), findsOneWidget);
  });
}
