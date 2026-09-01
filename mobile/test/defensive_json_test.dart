// Reading JSON that arrived from somewhere we do not control.
//
// Two rules are under test, and they pull in opposite directions on purpose:
//
//   * a value that cannot be read is MISSING, not fatal — a quoted number, a null in a
//     column, a column shorter than the timestamps, a whole block that never arrived;
//     each of those is something a chart can draw as a gap, and a partial screen beats
//     a red error page for a user whose network is fine;
//   * leniency stops where it would INVENT a reading — an air-quality response with no
//     `current` block is not "AQI 0, perfectly clean air", and saying so names the
//     missing block instead of surfacing a type error from three frames deeper.

import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/core/utils/json.dart';
import 'package:weathervio_mobile/features/aviation/data/aviation_data.dart';
import 'package:weathervio_mobile/features/climate/data/climate_data.dart';
import 'package:weathervio_mobile/features/history/data/history_data.dart';
import 'package:weathervio_mobile/features/longrange/data/longrange_data.dart';
import 'package:weathervio_mobile/features/pro/domain/pro_data.dart';
import 'package:weathervio_mobile/features/weather/data/datasources/open_meteo_api.dart';

/// Answers every request with one payload.
class _One implements HttpClientAdapter {
  Object payload;
  _One(this.payload);

  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async =>
      ResponseBody.fromString(jsonEncode(payload), 200, headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      });

  @override
  void close({bool force = false}) {}
}

DioClient _client(_One adapter) {
  final dio = Dio(BaseOptions(responseType: ResponseType.json));
  dio.httpClientAdapter = adapter;
  return DioClient(dio: dio);
}

Future<ProviderContainer> _container(_One adapter) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  return ProviderContainer(retry: appRetry, overrides: [
    sharedPreferencesProvider.overrideWithValue(prefs),
    dioClientProvider.overrideWithValue(_client(adapter)),
  ]);
}

List<String> _hours(int n) => [
      for (var i = 0; i < n; i++)
        DateTime(2026, 1, 1).add(Duration(hours: i)).toIso8601String().substring(0, 16),
    ];

List<String> _dates(int n) => [
      for (var i = 0; i < n; i++)
        DateTime(2026, 1, 1).add(Duration(days: i)).toIso8601String().substring(0, 10),
    ];

void main() {
  group('jnum', () {
    test('reads every number shape an upstream has ever sent', () {
      expect(jnum(12), 12.0);
      expect(jnum(12.5), 12.5);
      expect(jnum('12.5'), 12.5);
      expect(jnum('-3'), -3.0);
      expect(jnum(true), 1.0);
      expect(jnum(false), 0.0);
    });

    test('anything unreadable becomes the caller\'s idea of absent', () {
      expect(jnum(null), 0.0);
      expect(jnum('n/a'), 0.0);
      expect(jnum(''), 0.0);
      expect(jnum(const {}), 0.0);
      expect(jnum(const []), 0.0);
      expect(jnum(null, or: double.nan).isNaN, isTrue);
      expect(jnum('n/a', or: -1), -1.0);
    });

    test('a literal infinity is absent, not a value', () {
      // Infinity propagates silently through means, sums and chart scales, and what it
      // finally draws is nothing at all.
      expect(jnum(double.infinity), 0.0);
      expect(jnum(double.negativeInfinity, or: -1), -1.0);
      expect(jnum(double.nan), 0.0);
    });

    test('a NaN sentinel survives when NaN is what absent means', () {
      // The archive series WANT NaN for a missing day, so the reader must not
      // second-guess a caller that asked for it.
      expect(jnum(double.nan, or: double.nan).isNaN, isTrue);
      expect(jnum(null, or: double.nan).isNaN, isTrue);
    });
  });

  group('jint', () {
    test('rounds rather than truncates', () {
      expect(jint(61), 61);
      expect(jint(61.0), 61);
      expect(jint(60.6), 61);
      expect(jint('61'), 61);
      expect(jint('61.4'), 61);
    });

    test('falls back where there is nothing to read', () {
      expect(jint(null), 0);
      expect(jint('sunny'), 0);
      expect(jint(double.nan, or: -1), -1);
      expect(jint(double.infinity, or: -1), -1);
      expect(jint(true), 1);
    });
  });

  group('jmap / jlist / jstr / jstrs / jat / jdate', () {
    test('a block that never arrived reads as a block with no fields', () {
      expect(jmap(null), isEmpty);
      expect(jmap('current'), isEmpty);
      expect(jmap(const [1, 2]), isEmpty);
      expect(jmap(const {'a': 1}), {'a': 1});
    });

    test('a map with non-string keys is still readable', () {
      expect(jmap(<dynamic, dynamic>{1: 'a'}), {'1': 'a'});
    });

    test('a column that never arrived reads as an empty column', () {
      expect(jlist(null), isEmpty);
      expect(jlist(const {}), isEmpty);
      expect(jlist(const [1]), [1]);
    });

    test('a ragged column is short, not an exception', () {
      expect(jat(const [1, 2], 5), isNull);
      expect(jat(const [1, 2], -1), isNull);
      expect(jat(const [1, 2], 1), 2);
    });

    test('timestamps keep their positions so the series stay aligned', () {
      expect(jstrs(const ['a', 1, null]), ['a', '1', '']);
      expect(jstrs(null), isEmpty);
      expect(jstr(null, or: '—'), '—');
      expect(jstr(7), '7');
    });

    test('an unparseable timestamp is null, so the caller decides', () {
      expect(jdate('2026-06-23T12:00'), DateTime(2026, 6, 23, 12));
      expect(jdate('yesterday'), isNull);
      expect(jdate(''), isNull);
      expect(jdate(null), isNull);
      expect(jdate(12), isNull);
    });
  });

  group('jrequire', () {
    test('names the block that is missing', () {
      expect(
        () => jrequire(null, 'current'),
        throwsA(isA<FormatException>().having((e) => e.message, 'message', contains('current'))),
      );
      expect(() => jrequire(const {}, 'hourly'), throwsA(isA<FormatException>()));
    });

    test('passes a block that is there', () {
      expect(jrequire(const {'a': 1}, 'current'), {'a': 1});
    });
  });

  group('the forecast parser', () {
    Map<String, dynamic> payload({
      Object? current,
      Object? hourly,
      Object? daily,
      Object? minutely,
    }) =>
        {
          'current': current ??
              {
                'time': _hours(1).first,
                'temperature_2m': 12,
                'apparent_temperature': 11,
                'weather_code': 1,
                'is_day': 1,
                'wind_speed_10m': 9,
                'wind_direction_10m': 200,
                'wind_gusts_10m': 15,
                'relative_humidity_2m': 60,
                'pressure_msl': 1012,
                'precipitation': 0,
                'cloud_cover': 30,
                'uv_index': 3,
                'visibility': 12000,
              },
          'hourly': hourly ??
              {
                'time': _hours(24),
                'temperature_2m': [for (var i = 0; i < 24; i++) 12],
                'weather_code': [for (var i = 0; i < 24; i++) 1],
                'precipitation_probability': [for (var i = 0; i < 24; i++) 10],
                'precipitation': [for (var i = 0; i < 24; i++) 0],
                'is_day': [for (var i = 0; i < 24; i++) 1],
                'wind_speed_10m': [for (var i = 0; i < 24; i++) 9],
                'uv_index': [for (var i = 0; i < 24; i++) 3],
                'visibility': [for (var i = 0; i < 24; i++) 12000],
              },
          'daily': daily ??
              {
                'time': _dates(7),
                'weather_code': [for (var i = 0; i < 7; i++) 1],
                'temperature_2m_max': [for (var i = 0; i < 7; i++) 18],
                'temperature_2m_min': [for (var i = 0; i < 7; i++) 8],
                'sunrise': [for (final d in _dates(7)) '${d}T06:00'],
                'sunset': [for (final d in _dates(7)) '${d}T21:00'],
                'uv_index_max': [for (var i = 0; i < 7; i++) 5],
                'precipitation_probability_max': [for (var i = 0; i < 7; i++) 20],
                'precipitation_sum': [for (var i = 0; i < 7; i++) 0],
                'wind_speed_10m_max': [for (var i = 0; i < 7; i++) 20],
              },
          'minutely_15': ?minutely,
        };

    test('parses a well-formed answer', () async {
      final api = OpenMeteoApi(_client(_One(payload())));
      final f = await api.getForecast(52.5, 13.4);

      expect(f.current.temperature, 12);
      expect(f.hourly, hasLength(24));
      expect(f.daily, hasLength(7));
    });

    test('reads quoted numbers rather than crashing on them', () async {
      final api = OpenMeteoApi(_client(_One(payload(current: {
        'time': _hours(1).first,
        'temperature_2m': '12.5',
        'weather_code': '1',
        'is_day': '1',
        'wind_speed_10m': '9',
        'relative_humidity_2m': '60',
      }))));

      expect((await api.getForecast(52.5, 13.4)).current.temperature, 12.5);
    });

    test('a null inside a column does not take the hour down', () async {
      final api = OpenMeteoApi(_client(_One(payload(hourly: {
        'time': _hours(4),
        'temperature_2m': [12, null, 14, null],
        'weather_code': [1, 1, null, 1],
        'is_day': [1, 1, 1, 1],
      }))));

      final f = await api.getForecast(52.5, 13.4);
      expect(f.hourly, hasLength(4));
    });

    test('a column shorter than the timestamps is short, not fatal', () async {
      final api = OpenMeteoApi(_client(_One(payload(hourly: {
        'time': _hours(12),
        'temperature_2m': [12, 13],
        'is_day': [1],
      }))));

      expect((await api.getForecast(52.5, 13.4)).hourly, hasLength(12));
    });

    test('an unparseable current time falls back instead of throwing', () async {
      final api = OpenMeteoApi(_client(_One(payload(current: {
        'time': 'just now',
        'temperature_2m': 12,
      }))));

      expect((await api.getForecast(52.5, 13.4)).current.time, isA<DateTime>());
    });

    test('a minutely block of the wrong shape is ignored', () async {
      final api = OpenMeteoApi(_client(_One(payload(minutely: 'unavailable'))));
      expect((await api.getForecast(52.5, 13.4)).hourly, isNotEmpty);
    });

    test('a missing block is named, not turned into a type error', () async {
      final api = OpenMeteoApi(_client(_One({'hourly': <String, dynamic>{}, 'daily': <String, dynamic>{}})));

      await expectLater(
        api.getForecast(52.5, 13.4),
        throwsA(isA<FormatException>().having((e) => e.message, 'message', contains('current'))),
      );
    });
  });

  group('the air-quality parser', () {
    test('reads quoted numbers', () async {
      final api = OpenMeteoApi(_client(_One({
        'current': {'us_aqi': '42', 'pm2_5': '8.5', 'grass_pollen': '3'},
      })));
      final a = await api.getAirQuality(52.5, 13.4);

      expect(a.aqi, 42);
      expect(a.pm25, 8.5);
      expect(a.pollen['grass'], 3);
    });

    test('no current block is a broken response, not clean air', () async {
      final api = OpenMeteoApi(_client(_One({'hourly': <String, dynamic>{}})));
      await expectLater(api.getAirQuality(52.5, 13.4), throwsA(isA<FormatException>()));
    });

    test('a pollen outlook with no hourly block is empty, not an error', () async {
      final api = OpenMeteoApi(_client(_One({'latitude': 52.5})));
      expect((await api.getPollenDaily(52.5, 13.4)).days, isEmpty);
    });
  });

  group('the history parser', () {
    test('drops a row whose timestamp cannot be read, keeps the rest', () {
      final h = History.parse({
        'daily': {
          'time': [..._dates(2), 'someday'],
          'temperature_2m_max': [18, 19, 20],
          'temperature_2m_min': [8, 9, 10],
          'precipitation_sum': [0, 1, 2],
        },
      }, DateTime(2026, 12, 31));

      expect(h.days, hasLength(2));
    });

    test('a missing reading stays a gap rather than becoming a zero', () {
      // Zero would be read as "it was 0 mm / 0 km/h that day" by every total and by
      // the wind rose. NaN is the only honest answer for an observation that is absent.
      final h = History.parse({
        'daily': {
          'time': _dates(2),
          'temperature_2m_max': [18, 19],
          'temperature_2m_min': [8, null],
          'wind_direction_10m_dominant': [240, null],
        },
      }, DateTime(2026, 12, 31));

      expect(h.days[1].tempMin.isNaN, isTrue);
      expect(h.days[1].windDirection.isNaN, isTrue);
    });

    test('a day with no maximum temperature is dropped — there is nothing to plot', () {
      final h = History.parse({
        'daily': {
          'time': _dates(2),
          'temperature_2m_max': [18, null],
        },
      }, DateTime(2026, 12, 31));

      expect(h.days, hasLength(1));
    });

    test('a weather code that arrives quoted is still a weather code', () {
      final h = History.parse({
        'daily': {
          'time': _dates(1),
          'weather_code': ['61'],
          'temperature_2m_max': [18],
        },
      }, DateTime(2026, 12, 31));

      expect(h.days.single.weatherCode, 61);
    });

    test('a response with no daily block yields no days', () {
      expect(History.parse(const {}, DateTime(2026, 12, 31)).days, isEmpty);
      expect(History.parse(const {'daily': 'none'}, DateTime(2026, 12, 31)).days, isEmpty);
    });
  });

  group('the pro parser', () {
    test('survives a response with nothing in it', () {
      final d = ProData.parse(const {});
      expect(d.hourly, isEmpty);
    });

    test('reads quoted numbers and ragged columns', () {
      final d = ProData.parse({
        'hourly': {
          'time': _hours(3),
          'shortwave_radiation': ['300', '310'],
          'temperature_2m': [12, 13, 14],
        },
      });

      expect(d.hourly, hasLength(3));
      expect(d.hourly[0].shortwave, 300);
      expect(d.hourly[2].shortwave, 0);
    });
  });

  group('whole screens against a malformed answer', () {
    /// Every screen provider reading `/om/*`, driven by one deliberately broken payload.
    final broken = {
      'current': 'unavailable',
      'hourly': ['not', 'a', 'map'],
      'daily': {
        'time': 'not a list',
        'temperature_2m_max': null,
      },
    };

    test('climate degrades instead of throwing', () async {
      final c = await _container(_One(broken));
      addTearDown(c.dispose);
      final data = await c.read(climateProvider.future);

      expect(data.monthlyTempNormal, hasLength(12));
      expect(data.refYearDays, 0);
    });

    test('long range degrades instead of throwing', () async {
      final c = await _container(_One(broken));
      addTearDown(c.dispose);
      expect((await c.read(longrangeProvider.future)).days, isEmpty);
    });

    test('aviation degrades instead of throwing', () async {
      final c = await _container(_One(broken));
      addTearDown(c.dispose);
      expect((await c.read(aviationProvider.future)).hours, isEmpty);
    });

    test('the pro board degrades instead of throwing', () async {
      final c = await _container(_One(broken));
      addTearDown(c.dispose);
      expect((await c.read(proDataProvider.future)).hourly, isEmpty);
    });

    test('history degrades instead of throwing', () async {
      final c = await _container(_One(broken));
      addTearDown(c.dispose);
      expect((await c.read(historyProvider(30).future)).days, isEmpty);
    });

    test('an answer that is a list where a map belongs is still survivable', () async {
      final c = await _container(_One([1, 2, 3]));
      addTearDown(c.dispose);
      expect((await c.read(aviationProvider.future)).hours, isEmpty);
    });
  });
}
