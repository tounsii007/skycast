// What the data screens do when the network goes away.
//
// The promise is narrow and testable: a screen that loaded successfully once shows the
// same numbers again offline, and SAYS that it is doing so. A screen that never loaded
// still shows its error — a weather app that invents data it does not have is worse than
// one that admits it has none.
//
// The failures below are mostly a 404 rather than a dropped socket, because
// DioClient retries a dropped socket twice with backoff and that would add real seconds
// to every case here; one dedicated test walks the retry path end to end to prove the
// fallback survives it.

import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/intl.dart' as intl;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/network/json_cache.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/core/widgets/saved_data_banner.dart';
import 'package:weathervio_mobile/features/aviation/data/aviation_data.dart';
import 'package:weathervio_mobile/features/climate/data/climate_data.dart';
import 'package:weathervio_mobile/features/history/data/history_data.dart';
import 'package:weathervio_mobile/features/longrange/data/longrange_data.dart';
import 'package:weathervio_mobile/features/pro/domain/pro_data.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';
import 'package:weathervio_mobile/features/weather/domain/repositories/weather_repository.dart';
import 'package:weathervio_mobile/features/weather/presentation/providers/weather_providers.dart';

// ---------------------------------------------------------------- fixtures

Forecast _forecast({double temp = 22}) {
  final now = DateTime(2026, 6, 23, 12);
  return Forecast(
    latitude: 37.77,
    longitude: -122.42,
    timezone: 'UTC',
    current: CurrentWeather(
      time: now, temperature: temp, apparentTemperature: temp, weatherCode: 1, isDay: true,
      windSpeed: 10, windDirection: 200, windGusts: 18, humidity: 55, pressure: 1015,
      precipitation: 0, cloudCover: 20, uvIndex: 4, visibility: 12000,
    ),
    hourly: [for (var i = 0; i < 24; i++) HourPoint(now.add(Duration(hours: i)), 20, 1, 10, true, 8)],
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

const _air = AirQuality(
  aqi: 42, pm25: 8, pm10: 14, ozone: 60, no2: 12, so2: 3, co: 200,
  pollen: {'grass': 1.0},
);

List<String> _days(int n, {int back = 0}) {
  final start = DateTime(2026, 1, 1).subtract(Duration(days: back));
  return [
    for (var i = 0; i < n; i++)
      start.add(Duration(days: i)).toIso8601String().substring(0, 10),
  ];
}

/// An archive answer wide enough for the trend fit (which needs >= 5 full years).
Map<String, dynamic> _archivePayload() {
  final t = _days(40);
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

/// One forecast answer that satisfies every screen reading `/om/forecast`: the
/// long-range spine, the aviation levels, the pro board and the history table.
Map<String, dynamic> _forecastPayload() {
  final d = _days(16);
  final h = [
    for (var i = 0; i < 48; i++)
      DateTime(2026, 1, 1).add(Duration(hours: i)).toIso8601String().substring(0, 16),
  ];
  List<double> hcol(double base) => [for (var i = 0; i < h.length; i++) base + i % 5];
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
      'temperature_2m': hcol(12), 'dew_point_2m': hcol(8), 'visibility': hcol(9000),
      'cloud_cover_low': hcol(20), 'freezing_level_height': hcol(2200), 'is_day': [
        for (var i = 0; i < h.length; i++) i % 24 < 12 ? 1 : 0,
      ],
      'shortwave_radiation': hcol(300), 'wind_speed_120m': hcol(18),
      'wind_direction_10m': hcol(220), 'precipitation': hcol(0),
      'relative_humidity_2m': hcol(70), 'vapour_pressure_deficit': hcol(0.4),
      'uv_index': hcol(3), 'cape': hcol(120), 'precipitation_probability': hcol(20),
      'wind_gusts_10m': hcol(22),
    },
    'daily': {
      'time': d,
      'weather_code': [for (var i = 0; i < d.length; i++) 1],
      'temperature_2m_max': [for (var i = 0; i < d.length; i++) 18.0 + i % 4],
      'temperature_2m_min': [for (var i = 0; i < d.length; i++) 7.0 + i % 4],
      'temperature_2m_mean': [for (var i = 0; i < d.length; i++) 12.0 + i % 4],
      'precipitation_sum': [for (var i = 0; i < d.length; i++) i % 3 * 1.0],
      'rain_sum': [for (var i = 0; i < d.length; i++) i % 3 * 1.0],
      'snowfall_sum': [for (var i = 0; i < d.length; i++) 0.0],
      'precipitation_hours': [for (var i = 0; i < d.length; i++) 2.0],
      'precipitation_probability_max': [for (var i = 0; i < d.length; i++) 20.0 + i],
      'wind_speed_10m_max': [for (var i = 0; i < d.length; i++) 20.0],
      'wind_gusts_10m_max': [for (var i = 0; i < d.length; i++) 30.0],
      'wind_direction_10m_dominant': [for (var i = 0; i < d.length; i++) 240.0],
      'sunshine_duration': [for (var i = 0; i < d.length; i++) 18000.0],
      'shortwave_radiation_sum': [for (var i = 0; i < d.length; i++) 14.0],
      'et0_fao_evapotranspiration': [for (var i = 0; i < d.length; i++) 2.0],
      'uv_index_max': [for (var i = 0; i < d.length; i++) 5.0],
    },
  };
}

Map<String, dynamic> _ensemblePayload() {
  final d = _days(35);
  return {
    'daily': {
      'time': d,
      for (var m = 0; m < 5; m++)
        'temperature_2m_max_member0$m': [for (var i = 0; i < d.length; i++) 18.0 + m + i % 3],
    },
  };
}

Map<String, dynamic> _marinePayload() => {
      'current': {'wave_height': 1.4, 'wave_period': 8.0, 'wave_direction': 290.0},
    };

// ---------------------------------------------------------------- doubles

/// Answers from a fixed table keyed by url substring, or fails everything at once.
class _Net implements HttpClientAdapter {
  final Map<String, Object> byPath;
  final List<String> requests = [];

  /// When set, every request fails with this instead of answering.
  DioException? failure;

  _Net(this.byPath);

  void goOffline({bool dropped = false}) => failure = DioException(
        requestOptions: RequestOptions(path: '/x'),
        type: dropped ? DioExceptionType.connectionError : DioExceptionType.badResponse,
        response: dropped
            ? null
            : Response<dynamic>(requestOptions: RequestOptions(path: '/x'), statusCode: 404),
      );

  void goOnline() => failure = null;

  @override
  Future<ResponseBody> fetch(RequestOptions options, Stream<Uint8List>? s, Future<void>? c) async {
    requests.add(options.uri.toString());
    if (failure != null) throw failure!;
    final hit = byPath.entries.firstWhere(
      (e) => options.uri.toString().contains(e.key),
      orElse: () => throw DioException(
        requestOptions: options,
        type: DioExceptionType.badResponse,
        response: Response<dynamic>(requestOptions: options, statusCode: 404),
      ),
    );
    return ResponseBody.fromString(jsonEncode(hit.value), 200, headers: {
      Headers.contentTypeHeader: [Headers.jsonContentType],
    });
  }

  @override
  void close({bool force = false}) {}
}

/// A repository whose forecast/air-quality calls are switched by the test.
class _Repo implements WeatherRepository {
  bool offline = false;
  Forecast forecast = _forecast();
  int forecastCalls = 0;

  @override
  Future<Forecast> getForecast(double lat, double lon, {CancelToken? cancel}) async {
    forecastCalls++;
    if (offline) throw StateError('no route to host');
    return forecast;
  }

  @override
  Future<AirQuality> getAirQuality(double lat, double lon, {CancelToken? cancel}) async {
    if (offline) throw StateError('no route to host');
    return _air;
  }

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

Future<SharedPreferences> _prefs() async {
  SharedPreferences.setMockInitialValues({});
  return SharedPreferences.getInstance();
}

ProviderContainer _container({
  required SharedPreferences prefs,
  _Net? net,
  _Repo? repo,
}) {
  final dio = Dio(BaseOptions(responseType: ResponseType.json));
  if (net != null) dio.httpClientAdapter = net;
  final container = ProviderContainer(retry: appRetry, overrides: [
    sharedPreferencesProvider.overrideWithValue(prefs),
    dioClientProvider.overrideWithValue(DioClient(dio: dio)),
    if (repo != null) weatherRepositoryProvider.overrideWithValue(repo),
  ]);
  addTearDown(container.dispose);
  return container;
}

void main() {
  _Net net() => _Net({
        '/om/archive': _archivePayload(),
        '/om/ensemble': _ensemblePayload(),
        '/om/marine': _marinePayload(),
        '/om/forecast': _forecastPayload(),
      });

  group('forecast', () {
    test('a fresh load raises no banner', () async {
      final c = _container(prefs: await _prefs(), repo: _Repo());
      await c.read(forecastProvider.future);

      expect(c.read(offlineStatusProvider), isEmpty);
    });

    test('offline after a success returns the saved forecast and says so', () async {
      final prefs = await _prefs();
      final repo = _Repo();
      final first = _container(prefs: prefs, repo: repo);
      await first.read(forecastProvider.future);

      repo.offline = true;
      final second = _container(prefs: prefs, repo: repo);
      final got = await second.read(forecastProvider.future);

      expect(got.current.temperature, 22);
      expect(second.read(offlineStatusProvider)[forecastTag], isNotNull);
    });

    test('offline with nothing saved surfaces the error, not invented weather', () async {
      final repo = _Repo()..offline = true;
      final c = _container(prefs: await _prefs(), repo: repo);

      await expectLater(c.read(forecastProvider.future), throwsA(isA<StateError>()));
      expect(c.read(offlineStatusProvider), isEmpty);
    });

    test('coming back online clears the banner', () async {
      final prefs = await _prefs();
      final repo = _Repo();
      final warm = _container(prefs: prefs, repo: repo);
      await warm.read(forecastProvider.future);

      repo.offline = true;
      final c = _container(prefs: prefs, repo: repo);
      await c.read(forecastProvider.future);
      expect(c.read(offlineStatusProvider)[forecastTag], isNotNull);

      repo.offline = false;
      c.invalidate(forecastProvider);
      await c.read(forecastProvider.future);
      expect(c.read(offlineStatusProvider)[forecastTag], isNull);
    });

    test('a refreshed forecast replaces the saved copy', () async {
      final prefs = await _prefs();
      final repo = _Repo();
      final warm = _container(prefs: prefs, repo: repo);
      await warm.read(forecastProvider.future);

      repo.forecast = _forecast(temp: 31);
      warm.invalidate(forecastProvider);
      await warm.read(forecastProvider.future);

      repo.offline = true;
      final c = _container(prefs: prefs, repo: repo);
      expect((await c.read(forecastProvider.future)).current.temperature, 31);
    });

    test('air quality has its own banner — one endpoint failing is not the other', () async {
      final prefs = await _prefs();
      final repo = _Repo();
      final warm = _container(prefs: prefs, repo: repo);
      await warm.read(forecastProvider.future);
      await warm.read(airQualityProvider.future);

      repo.offline = true;
      final c = _container(prefs: prefs, repo: repo);
      await c.read(airQualityProvider.future);

      expect(c.read(offlineStatusProvider)[airQualityTag], isNotNull);
      expect(c.read(offlineStatusProvider)[forecastTag], isNull);
    });
  });

  group('data screens', () {
    /// Warms the cache, then reloads the same provider with the network down.
    /// [read] is a closure rather than the provider itself so the helper works for a
    /// plain provider and a family alike.
    Future<(Object?, ProviderContainer)> reloadOffline(
      SharedPreferences prefs,
      _Net adapter,
      Future<Object?> Function(ProviderContainer) read, {
      bool dropped = false,
    }) async {
      final warm = _container(prefs: prefs, net: adapter);
      await read(warm);
      adapter.goOffline(dropped: dropped);
      final c = _container(prefs: prefs, net: adapter);
      return (await read(c), c);
    }

    test('climate serves the saved normals and names the tag', () async {
      final adapter = net();
      final (data, c) = await reloadOffline(await _prefs(), adapter, (c) => c.read(climateProvider.future));

      expect((data as ClimateData).monthlyTempNormal, hasLength(12));
      expect(c.read(offlineStatusProvider)[climateTag], isNotNull);
    });

    test('climate keys ignore the moving date window', () async {
      // The baseline window shifts with the calendar. Keying the cache on it would miss
      // yesterday's copy — precisely on the day the phone has no signal.
      final prefs = await _prefs();
      final c = _container(prefs: prefs, net: net());
      await c.read(climateProvider.future);

      final keys = prefs.getKeys().where((k) => k.startsWith(JsonCache.keyPrefix));
      expect(keys.any((k) => k.contains('climate.baseline')), isTrue);
      expect(keys.every((k) => !RegExp(r'\d{4}-\d{2}-\d{2}').hasMatch(k)), isTrue);
    });

    test('long range serves the saved spine', () async {
      final adapter = net();
      final (data, c) = await reloadOffline(await _prefs(), adapter, (c) => c.read(longrangeProvider.future));

      expect((data as LongrangeData).days, isNotEmpty);
      expect(c.read(offlineStatusProvider)[longrangeTag], isNotNull);
    });

    test('long range keeps its confidence cone offline', () async {
      // The cone is a best-effort second call; a saved copy must still feed it, or the
      // screen would quietly lose a whole chart the moment the signal drops.
      final adapter = net();
      final (data, _) = await reloadOffline(await _prefs(), adapter, (c) => c.read(longrangeProvider.future));
      expect((data as LongrangeData).cone, isNotEmpty);
    });

    test('aviation serves the saved levels', () async {
      final adapter = net();
      final (data, c) = await reloadOffline(await _prefs(), adapter, (c) => c.read(aviationProvider.future));

      expect((data as AviationData).hours, isNotEmpty);
      expect(c.read(offlineStatusProvider)[aviationTag], isNotNull);
    });

    test('the pro board serves saved data, marine reading included', () async {
      final adapter = net();
      final (data, c) = await reloadOffline(await _prefs(), adapter, (c) => c.read(proDataProvider.future));

      expect((data as ProData).waveHeight, 1.4);
      expect(c.read(offlineStatusProvider)[proTag], isNotNull);
    });

    test('history serves the saved days', () async {
      final adapter = net();
      final (data, c) = await reloadOffline(await _prefs(), adapter, (c) => c.read(historyProvider(30).future));

      expect((data as History).days, isNotEmpty);
      expect(c.read(offlineStatusProvider)[historyTag], isNotNull);
    });

    test('each history window is cached separately', () async {
      final prefs = await _prefs();
      final adapter = net();
      final warm = _container(prefs: prefs, net: adapter);
      await warm.read(historyProvider(7).future);

      adapter.goOffline();
      final c = _container(prefs: prefs, net: adapter);
      // 7 days was warmed, 30 was not.
      await expectLater(c.read(historyProvider(30).future), throwsA(isA<DioException>()));
      expect((await c.read(historyProvider(7).future)).days, isNotEmpty);
    });

    test('a dropped socket still ends at the saved copy, retries and all', () async {
      final adapter = net();
      final (data, c) =
          await reloadOffline(await _prefs(), adapter, (c) => c.read(aviationProvider.future), dropped: true);

      expect((data as AviationData).hours, isNotEmpty);
      expect(c.read(offlineStatusProvider)[aviationTag], isNotNull);
    });

    test('a screen that never loaded still shows its error', () async {
      final adapter = net()..goOffline();
      final c = _container(prefs: await _prefs(), net: adapter);

      await expectLater(c.read(climateProvider.future), throwsA(isA<DioException>()));
      expect(c.read(offlineStatusProvider), isEmpty);
    });

    test('every screen keeps its own banner', () async {
      final prefs = await _prefs();
      final adapter = net();
      final warm = _container(prefs: prefs, net: adapter);
      await warm.read(aviationProvider.future);
      await warm.read(historyProvider(30).future);

      adapter.goOffline();
      final c = _container(prefs: prefs, net: adapter);
      await c.read(aviationProvider.future);

      expect(c.read(offlineStatusProvider).keys, [aviationTag]);
    });
  });

  group('appRetry', () {
    test('does not retry a network failure a second time', () {
      // DioClient already retried what was worth retrying, and the cache was already
      // asked. Riverpod's default would spend another ~40 s on it.
      expect(
        appRetry(
            0,
            DioException(
                requestOptions: RequestOptions(path: '/x'),
                type: DioExceptionType.connectionError)),
        isNull,
      );
      expect(
        appRetry(
            0,
            DioException(
                requestOptions: RequestOptions(path: '/x'),
                type: DioExceptionType.badResponse,
                response:
                    Response<dynamic>(requestOptions: RequestOptions(path: '/x'), statusCode: 404))),
        isNull,
      );
    });

    test('never retries a bug in our own code', () {
      expect(appRetry(0, StateError('null check')), isNull);
      expect(appRetry(0, TypeError()), isNull);
    });

    test('keeps a bounded retry for everything else', () {
      final first = appRetry(0, Exception('platform channel not ready'));
      expect(first, isNotNull);
      expect(appRetry(1, Exception('x'))!.compareTo(first!), greaterThan(0));
      expect(appRetry(3, Exception('x')), isNull);
    });
  });

  group('offlineStatusProvider', () {
    test('reporting fresh twice does not churn the state object', () async {
      final c = _container(prefs: await _prefs());
      final before = c.read(offlineStatusProvider);
      c.read(offlineStatusProvider.notifier).report('climate', null);
      expect(identical(c.read(offlineStatusProvider), before), isTrue);
    });

    test('reporting the same timestamp twice does not churn the state object', () async {
      final c = _container(prefs: await _prefs());
      final t = DateTime(2026, 6, 23, 12);
      c.read(offlineStatusProvider.notifier).report('climate', t);
      final after = c.read(offlineStatusProvider);
      c.read(offlineStatusProvider.notifier).report('climate', t);
      expect(identical(c.read(offlineStatusProvider), after), isTrue);
    });

    test('a later report replaces the earlier timestamp', () async {
      final c = _container(prefs: await _prefs());
      final n = c.read(offlineStatusProvider.notifier);
      n.report('climate', DateTime(2026, 6, 23, 12));
      n.report('climate', DateTime(2026, 6, 23, 18));
      expect(c.read(offlineStatusProvider)['climate'], DateTime(2026, 6, 23, 18));
    });

    test('screens do not clear each other', () async {
      final c = _container(prefs: await _prefs());
      final n = c.read(offlineStatusProvider.notifier);
      n.report('climate', DateTime(2026, 6, 23, 12));
      n.report('aviation', null);
      expect(c.read(offlineStatusProvider).keys, ['climate']);
    });
  });

  group('SavedDataNotice', () {
    Widget host(Widget child) => ProviderScope(
          child: MaterialApp(
            locale: const Locale('en'),
            localizationsDelegates: const [AppLocalizations.delegate],
            supportedLocales: AppLocalizations.supportedLocales,
            home: Scaffold(body: child),
          ),
        );

    testWidgets('says that the data is saved', (tester) async {
      await tester.pumpWidget(host(const SavedDataNotice()));
      await tester.pump();
      expect(find.textContaining('saved data'), findsOneWidget);
    });

    testWidgets('a copy from today is stamped with the time only', (tester) async {
      final now = DateTime(2026, 6, 23, 18, 5);
      await tester.pumpWidget(host(SavedDataNotice(savedAt: DateTime(2026, 6, 23, 9, 30), now: now)));
      await tester.pump();

      expect(find.textContaining('9:30'), findsOneWidget);
      expect(find.textContaining('Jun'), findsNothing);
    });

    testWidgets('an older copy is stamped with the date too', (tester) async {
      final now = DateTime(2026, 6, 24, 8);
      await tester.pumpWidget(host(SavedDataNotice(savedAt: DateTime(2026, 6, 23, 9, 30), now: now)));
      await tester.pump();

      expect(find.textContaining('Jun 23'), findsOneWidget);
    });

    testWidgets('the banner is nothing at all while the screen is fresh', (tester) async {
      await tester.pumpWidget(host(const SavedDataBanner(tag: 'climate')));
      await tester.pump();

      expect(find.byType(SavedDataNotice), findsNothing);
      expect(tester.getSize(find.byType(SavedDataBanner)), Size.zero);
    });

    testWidgets('the banner appears for its own screen only', (tester) async {
      final prefs = await _prefs();
      final container = ProviderContainer(
        retry: appRetry,
        overrides: [sharedPreferencesProvider.overrideWithValue(prefs)],
      );
      addTearDown(container.dispose);
      container.read(offlineStatusProvider.notifier).report('climate', DateTime(2026, 6, 23, 9));

      await tester.pumpWidget(UncontrolledProviderScope(
        container: container,
        child: MaterialApp(
          locale: const Locale('en'),
          localizationsDelegates: const [AppLocalizations.delegate],
          supportedLocales: AppLocalizations.supportedLocales,
          home: const Scaffold(
            body: Column(children: [
              SavedDataBanner(tag: 'climate'),
              SavedDataBanner(tag: 'aviation'),
            ]),
          ),
        ),
      ));
      await tester.pump();

      expect(find.byType(SavedDataNotice), findsOneWidget);
    });

    test('a locale with no date symbols yields no stamp, not an exception', () {
      // Losing the timestamp is a cosmetic loss; losing the screen is not.
      final previous = intl.Intl.defaultLocale;
      intl.Intl.defaultLocale = 'zz_ZZ';
      addTearDown(() => intl.Intl.defaultLocale = previous);

      expect(SavedDataNotice.stamp(DateTime(2026, 6, 23, 9), DateTime(2026, 6, 23, 12)), '');
    });
  });
}
