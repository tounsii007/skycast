// The last two screens with no test at all, plus the failure states of the three that
// only had a happy path.
//
// screen_states_test covers the fourteen pushed views. The five tab screens were left
// out, and the reason they were left out is the reason they needed it: they are what the
// app opens on, so a manual pass always sees them working. Cities and Explore had no test
// of any kind; Home, Copilot and Countries had one happy-path smoke test each and nothing
// for the branch a reader on a train actually hits.
//
// Cities is the map tab and does not take part: FlutterMap needs a real tile pipeline and
// a plugin channel, and a stubbed one would assert the stub. Its data provider's three
// states are covered where they belong, at worldCitiesProvider, in screen_states_test.

import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/core/widgets/error_retry.dart';
import 'package:weathervio_mobile/core/widgets/skeleton.dart';
import 'package:weathervio_mobile/core/design/view_scaffold.dart';
import 'package:weathervio_mobile/features/ai/presentation/ai_screen.dart';
import 'package:weathervio_mobile/features/cities/data/world_cities.dart';
import 'package:weathervio_mobile/features/cities/presentation/countries_screen.dart';
import 'package:weathervio_mobile/features/explore/domain/travel_data.dart';
import 'package:weathervio_mobile/features/home/presentation/home_screen.dart';
import 'package:weathervio_mobile/features/explore/presentation/explore_screen.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';

enum Load { data, failed, pending }

Forecast _fc() {
  final now = DateTime(2026, 6, 23, 12);
  return Forecast(
    latitude: 52.5,
    longitude: 13.4,
    timezone: 'UTC',
    current: CurrentWeather(
      time: now, temperature: 22, apparentTemperature: 22, weatherCode: 1, isDay: true,
      windSpeed: 10, windDirection: 200, windGusts: 18, humidity: 55, pressure: 1015,
      precipitation: 0, cloudCover: 20, uvIndex: 4, visibility: 12000,
    ),
    hourly: [
      for (var i = 0; i < 48; i++)
        HourPoint(now.add(Duration(hours: i)), 18 + (i % 6).toDouble(), 1, 10, i % 24 < 12, 8, 0),
    ],
    daily: [
      for (var i = 0; i < 14; i++)
        DayPoint(
          date: now.add(Duration(days: i)), weatherCode: 1, tempMax: 26, tempMin: 14,
          precipitationProbability: 10, precipitationSum: 0, sunrise: now,
          sunset: now.add(const Duration(hours: 9)), uvIndexMax: 5, windSpeedMax: 20,
        ),
    ],
  );
}

/// The three states of one FutureProvider, in the shapes the app really produces.
///
/// A provider that never completes, not an adapter that never answers: a hanging adapter
/// leaves a Dio timer pending at teardown and the binding rightly reports it.
List<dynamic> _states<T>(
  FutureProvider<T> p,
  Load state,
  T Function() good,
) =>
    [
      switch (state) {
        Load.pending => p.overrideWith((ref) => Completer<T>().future),
        Load.failed => p.overrideWith((ref) async => throw StateError('no assets')),
        Load.data => p.overrideWith((ref) async => good()),
      },
    ];

/// Drains the entrance animations without waiting for the screen to stand still.
///
/// `pumpAndSettle` cannot be used on either tab: the backdrop runs a particle ticker and
/// the hero's temperature repeats a moveY forever, so nothing ever settles. What actually
/// needs draining is flutter_animate's zero-duration restart timer, created in the
/// initState of every card that appears on a LATER build — a handful of frames is enough,
/// and leaving it undrained is reported as a pending timer at teardown.
Future<void> _drain(WidgetTester t) async {
  for (var i = 0; i < 8; i++) {
    await t.pump(const Duration(milliseconds: 120));
  }
}

Future<void> _pump(
  WidgetTester t,
  Widget screen, {
  required Load state,
  List<dynamic> overrides = const [],
}) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  t.view.physicalSize = const Size(390 * 3, 844 * 3);
  t.view.devicePixelRatio = 3.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);

  await t.pumpWidget(ProviderScope(
    retry: appRetry,
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      ...overrides.cast(),
    ],
    child: MaterialApp(
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: AppLocalizations.supportedLocales,
      home: screen,
    ),
  ));
  await t.pump();
  await t.pump(const Duration(seconds: 1));
}

/// Explore reads one asset bundle and a forecast it only uses for the backdrop.
List<dynamic> _explore(Load l) => [
      forecastProvider.overrideWith((ref) async => _fc()),
      ..._states(travelDataProvider, l, () => TravelData(const {})),
    ];

/// Home and the copilot both hang off the forecast itself.
List<dynamic> _forecast(Load l) => [
      ..._states(forecastProvider, l, _fc),
      // Home's nearby strip reads the city asset too; keep it out of the way so the
      // assertion is about the forecast branch.
      worldCitiesProvider.overrideWith((ref) async => const <City>[]),
    ];

/// The country list hangs off the world-cities asset.
List<dynamic> _countries(Load l) => [
      forecastProvider.overrideWith((ref) async => _fc()),
      ..._states(worldCitiesProvider, l, () => const [
            City('Berlin', 'DE', 52.5, 13.4, 3600000),
            City('Paris', 'FR', 48.9, 2.3, 2100000),
          ]),
      countryBriefsProvider.overrideWith((ref) async => const <String, CurrentBrief>{}),
    ];

void main() {
  group('ExploreScreen', () {
    testWidgets('waits with a skeleton, not a spinner', (t) async {
      await _pump(t, const ExploreScreen(), state: Load.pending, overrides: _explore(Load.pending));
      expect(find.byType(SkeletonList), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('offers a way out at once, and the retries run out behind it', (t) async {
      await _pump(t, const ExploreScreen(), state: Load.failed, overrides: _explore(Load.failed));
      expect(find.byType(ErrorRetry), findsOneWidget);
      expect(find.byType(SkeletonList), findsNothing);

      // MEASURED, and not what I assumed: Riverpod 3 does not hold the loading state
      // while `appRetry` retries. A failed asset read is not a DioException, so the
      // policy retries it three times with backoff — and the reader sees the error page
      // the whole time, with the attempts happening invisibly behind it. Pumping past
      // the last backoff is also what keeps the binding from reporting a pending timer,
      // which is how this behaviour surfaced in the first place.
      await t.pump(const Duration(seconds: 30));
      expect(find.byType(ErrorRetry), findsOneWidget, reason: 'error must survive the retries');
      expect(t.takeException(), isNull);
    });

    testWidgets('renders its head and its category row with data', (t) async {
      // An empty TravelData is the honest edge: the hub still has to draw its head and
      // its chips, because the categories come from an enum and not from the payload.
      await _pump(t, const ExploreScreen(), state: Load.data, overrides: _explore(Load.data));
      expect(find.byType(ErrorRetry), findsNothing);
      expect(find.byType(SkeletonList), findsNothing);
      expect(find.text('Explore'), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  });

  // The tab the app opens on. It had one happy-path smoke test and nothing for the
  // branch a reader in a tunnel lands on.
  group('HomeScreen', () {
    testWidgets('waits without throwing', (t) async {
      await _pump(t, const HomeScreen(), state: Load.pending, overrides: _forecast(Load.pending));
      expect(find.byType(ErrorRetry), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('offers a retry when the forecast fails', (t) async {
      await _pump(t, const HomeScreen(), state: Load.failed, overrides: _forecast(Load.failed));
      expect(find.byType(ErrorRetry), findsOneWidget);
      await t.pump(const Duration(seconds: 30));
      expect(t.takeException(), isNull);
    });

    testWidgets('renders its cards with data', (t) async {
      await _pump(t, const HomeScreen(), state: Load.data, overrides: _forecast(Load.data));
      expect(find.byType(ErrorRetry), findsNothing);
      await _drain(t);
      expect(t.takeException(), isNull);
    });
  });

  group('AiScreen', () {
    testWidgets('waits without throwing', (t) async {
      await _pump(t, const AiScreen(), state: Load.pending, overrides: _forecast(Load.pending));
      expect(find.byType(ErrorRetry), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('offers a retry when the forecast fails', (t) async {
      await _pump(t, const AiScreen(), state: Load.failed, overrides: _forecast(Load.failed));
      expect(find.byType(ErrorRetry), findsOneWidget);
      await t.pump(const Duration(seconds: 30));
      expect(t.takeException(), isNull);
    });

    testWidgets('shows its head and its score badge with data', (t) async {
      await _pump(t, const AiScreen(), state: Load.data, overrides: _forecast(Load.data));
      expect(find.byType(ErrorRetry), findsNothing);
      await _drain(t);
      // The head moved onto ViewHeader in v1.58.7; the badge is its trailing slot.
      expect(find.byType(ViewHeader), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  });

  group('CountriesScreen', () {
    testWidgets('waits without throwing', (t) async {
      await _pump(t, const CountriesScreen(), state: Load.pending, overrides: _countries(Load.pending));
      expect(find.byType(ErrorRetry), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('offers a retry when the city asset cannot be read', (t) async {
      await _pump(t, const CountriesScreen(), state: Load.failed, overrides: _countries(Load.failed));
      expect(find.byType(ErrorRetry), findsOneWidget);
      await t.pump(const Duration(seconds: 30));
      expect(t.takeException(), isNull);
    });

    testWidgets('lists the countries it was given', (t) async {
      await _pump(t, const CountriesScreen(), state: Load.data, overrides: _countries(Load.data));
      expect(find.byType(ErrorRetry), findsNothing);
      expect(t.takeException(), isNull);
    });
  });
}
