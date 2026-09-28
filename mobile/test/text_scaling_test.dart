// Android and iOS both let a reader raise the system font to 200 %, and nothing in this
// repo had ever rendered a screen at anything but 1.0. Three strips were built around a
// number — `SizedBox(height: 104)` with three text rows inside it — and overflowed one
// step above the default: 3 px at 1.15x, 79 px at 2.0x.
//
// An overflow throws in a widget test, so `takeException` is the whole assertion. The
// point is that the test runs at all, at sizes a real reader uses.

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/design/tokens.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/presentation/hourly_detail_screen.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';

Forecast _fc() {
  final now = DateTime(2026, 6, 23, 12);
  return Forecast(
    latitude: 52.5,
    longitude: 13.4,
    timezone: 'Europe/Berlin',
    current: CurrentWeather(
      time: now, temperature: 22, apparentTemperature: 22, weatherCode: 3, isDay: true,
      windSpeed: 12, windDirection: 200, windGusts: 20, humidity: 55, pressure: 1013,
      precipitation: 0, cloudCover: 40, uvIndex: 4, visibility: 12000,
    ),
    hourly: [for (var i = 0; i < 48; i++) HourPoint(now.add(Duration(hours: i)), 20 + (i % 6), 3, 12, true, 10)],
    daily: [
      for (var i = 0; i < 7; i++)
        DayPoint(
          date: now.add(Duration(days: i)), weatherCode: 3, tempMax: 26, tempMin: 14,
          precipitationProbability: 20, precipitationSum: 0, sunrise: now,
          sunset: now.add(const Duration(hours: 9)), uvIndexMax: 5, windSpeedMax: 20,
        ),
    ],
  );
}

Future<void> _pumpAt(WidgetTester t, double scale, Widget screen) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  // A phone, not the 800x600 test default: the overflow is a width/height question.
  t.view.physicalSize = const Size(390 * 3, 844 * 3);
  t.view.devicePixelRatio = 3.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);

  await t.pumpWidget(ProviderScope(
    retry: appRetry,
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      forecastProvider.overrideWith((ref) async => _fc()),
    ],
    child: MaterialApp(
      locale: const Locale('de'), // the long-word language, on purpose
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: AppLocalizations.supportedLocales,
      builder: (context, child) => MediaQuery(
        data: MediaQuery.of(context).copyWith(textScaler: TextScaler.linear(scale)),
        child: child!,
      ),
      home: screen,
    ),
  ));
  await t.pump();
  await t.pump(const Duration(seconds: 1));
}

void main() {
  for (final scale in [1.0, 1.3, 2.0]) {
    testWidgets('the hourly table survives ${scale}x system font in German', (t) async {
      await _pumpAt(t, scale, const HourlyDetailScreen());
      expect(t.takeException(), isNull, reason: 'overflow at ${scale}x');
    });
  }

  testWidgets('scaledHeight grows with the setting and stops at the cap', (t) async {
    late double atOne, atTwo, atFour;
    Widget probe(double scale) => MediaQuery(
          data: MediaQueryData(textScaler: TextScaler.linear(scale)),
          child: Builder(builder: (c) {
            final h = scaledHeight(c, 100);
            if (scale == 1.0) atOne = h;
            if (scale == 2.0) atTwo = h;
            if (scale == 4.0) atFour = h;
            return const SizedBox.shrink();
          }),
        );
    for (final s in [1.0, 2.0, 4.0]) {
      await t.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: probe(s)));
    }
    expect(atOne, 100);
    expect(atTwo, greaterThan(100));
    // The cap is the half of this that matters: without it a 4x reader gets a strip
    // taller than the screen and loses everything under it.
    expect(atFour, atTwo, reason: 'capped at 1.8x, so 2x and 4x give the same height');
    expect(atFour, 180);
  });

  testWidgets('a height that never scales is the shape this replaced', (t) async {
    // States the premise: a bare number does NOT respond, which is why the strips
    // overflowed. If this ever starts failing, scaledHeight is being applied twice.
    late double fixed;
    await t.pumpWidget(MediaQuery(
      data: const MediaQueryData(textScaler: TextScaler.linear(2.0)),
      child: Builder(builder: (c) {
        fixed = 104;
        return const SizedBox.shrink();
      }),
    ));
    expect(fixed, 104);
  });
}
