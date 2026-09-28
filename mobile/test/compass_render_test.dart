// The rose, on screen.
//
// compass_rose_test proves the tables. This proves the app reaches them: the wind card's
// direction label was the surface a reader actually sees, and it printed `N` in all
// thirty-four languages. A table can be perfect and still unused — that is exactly what
// happened to the eight-point rose inside severe_screen, which stayed English for months
// beside a sixteen-point one nobody had localised either.
//
// The two canvas dials cannot be asserted this way: a TextPainter leaves no widget and no
// semantics node behind. They are covered by the table tests plus the source rule in
// ui_consistency_guard_test that forbids a fifth hardcoded rose.

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/home/presentation/widgets/metric_tiles.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

/// A forecast whose wind blows from 45° — north-east, a point that differs in every
/// localised rose (English NE, German NO, Greek ΒΑ, Hungarian ÉK, Japanese 北東).
Forecast _fc() {
  final now = DateTime(2026, 6, 23, 12);
  return Forecast(
    latitude: 52.5,
    longitude: 13.4,
    timezone: 'Europe/Berlin',
    current: CurrentWeather(
      time: now, temperature: 22, apparentTemperature: 22, weatherCode: 3, isDay: true,
      windSpeed: 12, windDirection: 45, windGusts: 20, humidity: 55, pressure: 1013,
      precipitation: 0, cloudCover: 40, uvIndex: 4, visibility: 12000,
    ),
    hourly: const [],
    daily: const [],
  );
}

Future<void> _pump(WidgetTester t, String lang) async {
  await t.pumpWidget(MaterialApp(
    locale: Locale(lang),
    localizationsDelegates: const [
      AppLocalizations.delegate,
      GlobalMaterialLocalizations.delegate,
      GlobalWidgetsLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    supportedLocales: AppLocalizations.supportedLocales,
    home: Scaffold(
      body: WindCompassCard(forecast: _fc(), units: UnitSystem.metric),
    ),
  ));
  await t.pump(const Duration(milliseconds: 100));
}

void main() {
  for (final (lang, token) in [
    ('en', 'NE'),
    ('de', 'NO'), // Nordost
    ('el', 'ΒΑ'), // βορειοανατολικά — Greek letters, not Latin BA
    ('hu', 'ÉK'),
    ('ja', '北東'),
    ('cs', 'SV'), // severovýchod: S is NORTH here
  ]) {
    testWidgets('the wind card names 45° "$token" in $lang', (t) async {
      await _pump(t, lang);
      expect(find.text(token), findsOneWidget);
      if (lang != 'en') {
        expect(find.text('NE'), findsNothing, reason: 'still printing the English token');
      }
    });
  }

  testWidgets('Czech SV is north-east, and is not the English S', (t) async {
    // The collision worth a test of its own: Czech S is sever, NORTH. A reader who sees
    // the English S at the top of a rose reads north — which is right by accident — but
    // at 180° the English S means south while the Czech one still says north.
    await _pump(t, 'cs');
    expect(compass(180, 'cs'), 'J'); // jih
    expect(compass(0, 'cs'), 'S'); // sever
    expect(compass(0, 'en'), 'N');
  });

  testWidgets('a language that keeps English keeps it here too', (t) async {
    // Not a gap: IPMA publishes the English rose in Portuguese text, and pt-PT/pt-BR
    // would need different tokens anyway. The point is that it is the same decision on
    // screen as in the table.
    await _pump(t, 'pt');
    expect(find.text('NE'), findsOneWidget);
  });
}
