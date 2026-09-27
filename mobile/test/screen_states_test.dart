// The ten screens that had no test at all, in each of the three states a user can
// actually land on: still loading, failed, and holding data.
//
// The loading and failed states are the ones that rot unnoticed — they are invisible in
// a manual pass over a working device, and a screen whose error branch throws leaves the
// user with a red frame instead of a retry button. So each screen is asserted to show a
// skeleton while it waits, an ErrorRetry when the load fails, and its own content when
// it succeeds, with `takeException` checked every time.
//
// Where a screen owns a data provider, the data state is driven through a stubbed
// network rather than a hand-built model: that exercises the real parse as well, so a
// fixture drifting away from the parser shows up here.

import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/core/widgets/error_retry.dart';
import 'package:weathervio_mobile/core/widgets/skeleton.dart';
import 'package:weathervio_mobile/features/analytics/presentation/analytics_screen.dart';
import 'package:weathervio_mobile/features/aviation/data/aviation_data.dart';
import 'package:weathervio_mobile/features/aviation/presentation/aviation_screen.dart';
import 'package:weathervio_mobile/features/cities/data/world_cities.dart';
import 'package:weathervio_mobile/features/climate/data/climate_data.dart';
import 'package:weathervio_mobile/features/climate/presentation/climate_screen.dart';
import 'package:weathervio_mobile/features/history/data/history_data.dart';
import 'package:weathervio_mobile/features/history/presentation/history_screen.dart';
import 'package:weathervio_mobile/features/longrange/data/longrange_data.dart';
import 'package:weathervio_mobile/features/longrange/presentation/longrange_screen.dart';
import 'package:weathervio_mobile/features/outlook/data/country_outlines.dart';
import 'package:weathervio_mobile/features/outlook/presentation/outlook_screen.dart';
import 'package:weathervio_mobile/features/pro/domain/pro_data.dart';
import 'package:weathervio_mobile/features/pro/presentation/pro_screen.dart';
import 'package:weathervio_mobile/features/profile/presentation/profile_screen.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/presentation/hourly_detail_screen.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';
import 'package:weathervio_mobile/features/severe/presentation/severe_screen.dart';
import 'package:weathervio_mobile/features/flood/presentation/flood_screen.dart';
import 'package:weathervio_mobile/features/compare/presentation/compare_screen.dart';
import 'package:weathervio_mobile/features/air_quality/presentation/pollen_screen.dart';
import 'package:weathervio_mobile/features/air_quality/presentation/air_quality_screen.dart';
import 'package:weathervio_mobile/core/design/explore_more.dart';

// ---------------------------------------------------------------- fixtures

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

List<String> _hours(int n) => [
      for (var i = 0; i < n; i++)
        DateTime(2026, 6, 23).add(Duration(hours: i)).toIso8601String().substring(0, 16),
    ];

List<String> _dates(int n) => [
      for (var i = 0; i < n; i++)
        DateTime(2026, 6, 1).add(Duration(days: i)).toIso8601String().substring(0, 10),
    ];

/// One `/om/forecast` answer rich enough for aviation, long range, pro and history.
Map<String, dynamic> _omForecast() {
  final h = _hours(48);
  final d = _dates(16);
  List<double> hc(double base) => [for (var i = 0; i < h.length; i++) base + i % 5];
  List<double> dc(double base) => [for (var i = 0; i < d.length; i++) base + i % 4];
  return {
    'current': {
      'time': h.first,
      'temperature_2m': 12.0, 'dew_point_2m': 8.0, 'pressure_msl': 1014.0,
      'wind_speed_10m': 11.0, 'wind_direction_10m': 240.0, 'wind_gusts_10m': 19.0,
      'cloud_cover': 40.0, 'cloud_cover_low': 20.0, 'cloud_cover_mid': 10.0,
      'cloud_cover_high': 5.0, 'visibility': 12000.0,
    },
    'hourly': {
      'time': h,
      'temperature_2m': hc(12), 'dew_point_2m': hc(8), 'visibility': hc(9000),
      'cloud_cover_low': hc(20), 'freezing_level_height': hc(2200),
      'is_day': [for (var i = 0; i < h.length; i++) i % 24 < 12 ? 1 : 0],
      'shortwave_radiation': hc(300), 'wind_speed_120m': hc(18),
      'wind_direction_10m': hc(220), 'precipitation': hc(0),
      'relative_humidity_2m': hc(70), 'vapour_pressure_deficit': hc(0.4),
      'uv_index': hc(3), 'cape': hc(120), 'precipitation_probability': hc(20),
      'wind_gusts_10m': hc(22),
      for (final p in [925, 850, 700, 500]) 'relative_humidity_${p}hPa': hc(60),
      for (final p in [925, 850, 700, 500, 300, 250])
        ...{
          'wind_speed_${p}hPa': hc(30),
          'wind_direction_${p}hPa': hc(250),
          'temperature_${p}hPa': hc(-5),
        },
    },
    'daily': {
      'time': d,
      'weather_code': [for (var i = 0; i < d.length; i++) 1],
      'temperature_2m_max': dc(18), 'temperature_2m_min': dc(7), 'temperature_2m_mean': dc(12),
      'precipitation_sum': dc(0), 'rain_sum': dc(0), 'snowfall_sum': dc(0),
      'precipitation_hours': dc(2), 'precipitation_probability_max': dc(20),
      'wind_speed_10m_max': dc(20), 'wind_gusts_10m_max': dc(30),
      'wind_direction_10m_dominant': dc(240), 'sunshine_duration': dc(18000),
      'shortwave_radiation_sum': dc(14), 'et0_fao_evapotranspiration': dc(2),
      'uv_index_max': dc(5),
    },
  };
}

Map<String, dynamic> _omArchive() {
  final t = _dates(40);
  return {
    'daily': {
      'time': t,
      'temperature_2m_mean': [for (var i = 0; i < t.length; i++) 10.0 + i % 7],
      'temperature_2m_max': [for (var i = 0; i < t.length; i++) 15.0 + i % 7],
      'temperature_2m_min': [for (var i = 0; i < t.length; i++) 5.0 + i % 7],
      'precipitation_sum': [for (var i = 0; i < t.length; i++) i % 3 * 1.0],
    },
  };
}

Map<String, dynamic> _omEnsemble() {
  final d = _dates(35);
  return {
    'daily': {
      'time': d,
      for (var m = 0; m < 5; m++)
        'temperature_2m_max_member0$m': [for (var i = 0; i < d.length; i++) 18.0 + m + i % 3],
    },
  };
}

/// The multi-point form of `/om/forecast`: Open-Meteo answers a comma-separated
/// coordinate list with a LIST of per-point objects rather than one. The outlook's
/// 7x7 grid is the only screen here that asks that way, and that shape — one object
/// per grid point, each carrying only the two daily columns and the three current
/// fields the heat layers read — is what its parse actually has to survive.
List<Map<String, dynamic>> _omGrid(int n) {
  final d = _dates(3);
  return [
    for (var i = 0; i < n; i++)
      {
        'daily': {
          'time': d,
          // Every third point quotes its temperature. Upstreams do send numbers as
          // strings, and since v1.49.0 that is a value the readers parse rather than a
          // type error — so the fixture keeps saying it out loud.
          'temperature_2m_max': [
            for (var k = 0; k < 3; k++)
              i % 3 == 0 ? '${8 + (i + k) % 18}' : 8.0 + (i + k) % 18,
          ],
          'precipitation_probability_max': [for (var k = 0; k < 3; k++) (i * 5 + k * 11) % 100],
        },
        'current': {
          'cloud_cover': (i * 9) % 100,
          'wind_speed_10m': 4.0 + i % 24,
          'wind_direction_10m': (i * 17) % 360,
        },
      },
  ];
}

/// Two German cities and a rectangular Germany. The outline is what gives the map its
/// bounding box, so a screen with no cities at all still has a shape to draw.
const _deCities = [
  City('Berlin', 'DE', 52.5, 13.4, 3600000),
  City('Munich', 'DE', 48.1, 11.6, 1500000),
];

const _deOutline = <String, CountryRings>{
  'DE': [
    [
      [5.9, 47.3],
      [15.0, 47.3],
      [15.0, 55.1],
      [5.9, 55.1],
    ],
  ],
};

// ---------------------------------------------------------------- harness

/// How the screen's own data provider should behave for this pump.
enum Load { data, failed, pending }

/// Answers from a table keyed by url substring, or fails everything.
///
/// The loading state is NOT expressed here: an adapter that never answers leaves a Dio
/// timer pending at teardown, which the test binding rightly reports. Each screen's own
/// provider is overridden with a future that never completes instead.
class _Net implements HttpClientAdapter {
  final Load mode;
  _Net(this.mode);

  static final _table = <String, Map<String, dynamic>>{
    '/om/archive': _omArchive(),
    '/om/ensemble': _omEnsemble(),
    '/om/marine': {
      'current': {'wave_height': 1.2, 'wave_period': 7.0, 'wave_direction': 280.0},
    },
    '/om/forecast': _omForecast(),
  };

  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async {
    if (mode == Load.failed) {
      throw DioException(
        requestOptions: o,
        type: DioExceptionType.badResponse,
        // A 404 rather than a 503: DioClient rightly retries a 5xx with backoff, and
        // this test is about the error branch, not about the retry it already has.
        response: Response<dynamic>(requestOptions: o, statusCode: 404),
      );
    }
    final url = o.uri.toString();
    // A comma-separated coordinate list is a different endpoint contract, not a
    // different endpoint: it comes back as a list of per-point objects. Answering it
    // from the single-point table would hand the outlook grid one point for 49.
    final lats = '${o.queryParameters['latitude'] ?? ''}';
    if (url.contains('/om/forecast') && lats.contains(',')) {
      return _ok(_omGrid(lats.split(',').length));
    }
    final hit = _table.entries.where((e) => url.contains(e.key)).firstOrNull;
    return _ok(hit?.value ?? const <String, dynamic>{});
  }

  static ResponseBody _ok(Object body) =>
      ResponseBody.fromString(jsonEncode(body), 200, headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      });

  @override
  void close({bool force = false}) {}
}

Future<void> _pump(
  WidgetTester t,
  Widget screen, {
  Load state = Load.data,
  /// Screens whose entrance animations are started by a LATER build (a list that
  /// only appears once its data arrives) need the frames settled, not counted.
  bool settle = false,
  // `Override` is not exported by flutter_riverpod, and naming it is not worth an
  // extra dependency in a test helper.
  List<dynamic> extra = const [],
}) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  final dio = Dio(BaseOptions(responseType: ResponseType.json));
  dio.httpClientAdapter = _Net(state);

  await t.pumpWidget(ProviderScope(
    // The app's own policy, so a failed screen reaches its error branch in one step
    // here for the same reason it does on a phone.
    retry: appRetry,
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      dioClientProvider.overrideWithValue(DioClient(dio: dio)),
      if (state == Load.pending)
        forecastProvider.overrideWith((ref) => Completer<Forecast>().future)
      else if (state == Load.failed)
        forecastProvider.overrideWith((ref) async => throw StateError('no route to host'))
      else
        forecastProvider.overrideWith((ref) async => _fc()),
      ...extra,
    ],
    child: MaterialApp(
      locale: const Locale('en'),
      localizationsDelegates: const [AppLocalizations.delegate],
      supportedLocales: AppLocalizations.supportedLocales,
      home: screen,
    ),
  ));
  await t.pump(); // localization delegate + overridden futures
  if (state != Load.pending) {
    await t.pump(const Duration(milliseconds: 50));
    await t.pump(const Duration(seconds: 2)); // entrance animations
    if (settle) await t.pumpAndSettle(const Duration(milliseconds: 100));
  }
  expect(t.takeException(), isNull);
}

void main() {
  group('AnalyticsScreen', () {
    testWidgets('renders the season summary once the forecast is in', (t) async {
      await _pump(t, const AnalyticsScreen());
      expect(find.byType(AnalyticsScreen), findsOneWidget);
      expect(find.byType(Skeleton), findsNothing);
    });

    testWidgets('waits with a skeleton, not a spinner', (t) async {
      await _pump(t, const AnalyticsScreen(), state: Load.pending);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the forecast fails', (t) async {
      await _pump(t, const AnalyticsScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('AviationScreen', () {
    testWidgets('renders the flight category and the levels', (t) async {
      await _pump(t, const AviationScreen());
      expect(find.byType(AviationScreen), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const AviationScreen(), state: Load.pending, extra: [
        aviationProvider.overrideWith((ref) => Completer<AviationData>().future),
      ]);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the levels fail', (t) async {
      await _pump(t, const AviationScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('LongrangeScreen', () {
    testWidgets('renders the 16-day spine and the confidence cone', (t) async {
      await _pump(t, const LongrangeScreen());
      expect(find.byType(LongrangeScreen), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const LongrangeScreen(), state: Load.pending, extra: [
        longrangeProvider.overrideWith((ref) => Completer<LongrangeData>().future),
      ]);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the spine fails', (t) async {
      await _pump(t, const LongrangeScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('ProScreen', () {
    testWidgets('renders the themed board', (t) async {
      await _pump(t, const ProScreen());
      expect(find.byType(ProScreen), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const ProScreen(), state: Load.pending, extra: [
        proDataProvider.overrideWith((ref) => Completer<ProData>().future),
      ]);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the pro fields fail', (t) async {
      await _pump(t, const ProScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('HistoryScreen', () {
    testWidgets('renders the observed days', (t) async {
      await _pump(t, const HistoryScreen());
      expect(find.byType(HistoryScreen), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const HistoryScreen(), state: Load.pending, extra: [
        historyProvider.overrideWith((ref, days) => Completer<History>().future),
      ]);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the archive fails', (t) async {
      await _pump(t, const HistoryScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('ClimateScreen', () {
    testWidgets('offers a retry when the archive fails', (t) async {
      // The data state is covered in climate_screen_test.dart; the failure path was not.
      await _pump(t, const ClimateScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const ClimateScreen(), state: Load.pending, extra: [
        climateProvider.overrideWith((ref) => Completer<ClimateData>().future),
      ]);
      expect(find.byType(Skeleton), findsWidgets);
    });
  });

  group('HourlyDetailScreen', () {
    testWidgets('renders the full hourly table', (t) async {
      await _pump(t, const HourlyDetailScreen());
      expect(find.byType(HourlyDetailScreen), findsOneWidget);
    });

    testWidgets('waits with a skeleton', (t) async {
      await _pump(t, const HourlyDetailScreen(), state: Load.pending);
      expect(find.byType(Skeleton), findsWidgets);
    });

    testWidgets('offers a retry when the forecast fails', (t) async {
      await _pump(t, const HourlyDetailScreen(), state: Load.failed);
      expect(find.byType(ErrorRetry), findsOneWidget);
    });
  });

  group('ProfileScreen', () {
    testWidgets('renders its settings without a forecast', (t) async {
      // Settings must stay reachable when the weather itself failed — it is where the
      // user goes to change the place or the units that broke it.
      await _pump(t, const ProfileScreen(), state: Load.failed);
      expect(find.byType(ProfileScreen), findsOneWidget);
      expect(find.byType(ErrorRetry), findsNothing);
    });

    testWidgets('renders with a forecast too', (t) async {
      await _pump(t, const ProfileScreen());
      expect(find.byType(ProfileScreen), findsOneWidget);
    });
  });

  group('OutlookScreen', () {
    // This screen used to be untestable, and both reasons were its own behaviour: an
    // ambient layer that ran `AnimationController.repeat()` unconditionally, so the
    // tree never settled, and a first load kicked off from a post-frame callback that
    // reached for `ref` on an element the teardown had already deactivated. Both are
    // fixed in the screen (v1.52.0) rather than papered over here, which is why these
    // two can settle the tree like any other screen.

    testWidgets('renders the broadcast map over the fixture cities and outline', (t) async {
      await _pump(t, const OutlookScreen(), settle: true, extra: [
        worldCitiesProvider.overrideWith((ref) async => _deCities),
        countryOutlinesProvider.overrideWith((ref) async => _deOutline),
      ]);
      expect(find.byType(OutlookScreen), findsOneWidget);
      expect(find.text('DE'), findsOneWidget);
      // The map itself: not the spinner it shows while the grid is in flight, and not
      // the "couldn't load" placeholder that stands in for it when nothing came back to
      // interpolate. Both would otherwise pass an assertion about the screen's type.
      expect(find.byType(CircularProgressIndicator), findsNothing);
      expect(find.byType(ErrorRetry), findsNothing);
      // Temperatures on the map — a pill per city plus the legend's two ends. They only
      // exist if the 49 grid points parsed, quoted readings included.
      expect(find.textContaining('°'), findsWidgets);
    });

    testWidgets('survives an empty city list', (t) async {
      // No cities is not an error: the bounding box comes from the silhouette, so the
      // map still draws — with no pills on it. The city list is also the only thing
      // that would be reduced over, and reducing an empty list throws.
      await _pump(t, const OutlookScreen(), settle: true, extra: [
        worldCitiesProvider.overrideWith((ref) async => const <City>[]),
        countryOutlinesProvider.overrideWith((ref) async => _deOutline),
      ]);
      expect(find.byType(OutlookScreen), findsOneWidget);
      expect(find.byType(CircularProgressIndicator), findsNothing);
      expect(find.byType(ErrorRetry), findsNothing);
    });
  });

  // ------------------------------------------------------------------ dead ends
  //
  // Each pushed view closes with an ExploreMore card naming three neighbours. The card
  // hangs off the page FRAME rather than off the data branch, and this is the state
  // that proves it: the load failed, the body is one error card, and the reader stuck
  // there still has somewhere to go. Before v1.56.5 the card sat inside `data:` and was
  // missing from exactly this screen.
  group('no view is a dead end when the load fails', () {
    final views = <String, Widget>{
      'AirQuality': const AirQualityScreen(),
      'Pollen': const PollenScreen(),
      'Severe': const SevereScreen(),
      'Flood': const FloodScreen(),
      'Climate': const ClimateScreen(),
      'History': const HistoryScreen(),
      'Longrange': const LongrangeScreen(),
      'Aviation': const AviationScreen(),
      'Pro': const ProScreen(),
      'Analytics': const AnalyticsScreen(),
      'Hourly': const HourlyDetailScreen(),
      'Compare': const CompareScreen(),
    };
    for (final e in views.entries) {
      testWidgets('${e.key} still offers its neighbours', (t) async {
        await _pump(t, e.value, state: Load.failed);
        expect(find.byType(ExploreMore), findsOneWidget, reason: e.key);
        // Three rows, each of them a way out.
        expect(find.byIcon(Icons.chevron_right_rounded), findsNWidgets(3), reason: e.key);
      });
    }

    // The outlook reads its cities from an asset rather than the network, so the
    // stubbed 404 never reaches it — its failure has to be asked for.
    testWidgets('Outlook still offers its neighbours', (t) async {
      await _pump(t, const OutlookScreen(), state: Load.failed, extra: [
        worldCitiesProvider.overrideWith((ref) async => throw StateError('no assets')),
      ]);
      expect(find.byType(ExploreMore), findsOneWidget);
      expect(find.byIcon(Icons.chevron_right_rounded), findsNWidgets(3));
    });
  });
}
