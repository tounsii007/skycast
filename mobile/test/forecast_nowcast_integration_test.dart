import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/features/weather/data/datasources/open_meteo_api.dart';

// End-to-end wiring: getForecast must surface the minutely nowcast AND blend it into the
// near-term hourly precipitation (single-model body → base keys, no model suffixes).
class _FakeDio extends DioClient {
  _FakeDio(this.body);
  final dynamic body;
  @override
  Future<dynamic> getJson(String url, {Map<String, dynamic>? query, CancelToken? cancel}) async => body;
}

Map<String, dynamic> _body() => {
      'latitude': 0, 'longitude': 0, 'timezone': 'UTC',
      'current': {
        'time': '2026-06-29T09:00', 'temperature_2m': 18, 'apparent_temperature': 18,
        'weather_code': 61, 'is_day': 1, 'wind_speed_10m': 10, 'wind_direction_10m': 200,
        'wind_gusts_10m': 15, 'relative_humidity_2m': 80, 'pressure_msl': 1010,
        'precipitation': 0.5, 'cloud_cover': 90,
      },
      'hourly': {
        'time': ['2026-06-29T09:00', '2026-06-29T10:00', '2026-06-29T11:00'],
        'temperature_2m': [18, 19, 20],
        'weather_code': [61, 61, 3],
        'precipitation': [5.0, 5.0, 5.0],
        'precipitation_probability': [80, 60, 20],
        'is_day': [1, 1, 1],
        'wind_speed_10m': [10, 11, 12],
        'uv_index': [2, 3, 4],
        'visibility': [8000, 9000, 10000],
      },
      'minutely_15': {
        'time': [
          '2026-06-29T09:00', '2026-06-29T09:15', '2026-06-29T09:30', '2026-06-29T09:45',
          '2026-06-29T10:00', '2026-06-29T10:15', '2026-06-29T10:30', '2026-06-29T10:45',
        ],
        'precipitation': [0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5],
        'precipitation_probability': [90, 85, 60, 40, 30, 20, 10, 5],
      },
      'daily': {
        'time': ['2026-06-29'],
        'weather_code': [61], 'temperature_2m_max': [22], 'temperature_2m_min': [14],
        'sunrise': ['2026-06-29T06:00'], 'sunset': ['2026-06-29T21:00'],
        'uv_index_max': [5], 'precipitation_probability_max': [80],
        'precipitation_sum': [3], 'wind_speed_10m_max': [20],
      },
    };

void main() {
  test('getForecast surfaces the minutely nowcast series', () async {
    final f = await OpenMeteoApi(_FakeDio(_body())).getForecast(0, 0);
    expect(f.nowcast, isNotEmpty);
    expect(f.nowcast.length, 8);
    expect(f.nowcast.first.precipitationProbability, 90);
  });

  test('getForecast blends the nowcast into near-term hourly precip', () async {
    final f = await OpenMeteoApi(_FakeDio(_body())).getForecast(0, 0);
    // Hour 0 (now): nowcast bucket sum = 1.0 mm, weight 1 → replaces model 5.0.
    expect(f.hourly[0].precipitation, closeTo(1.0, 1e-6));
    // Hour 1 (+1h): 0.5*(2.0 nowcast) + 0.5*(5.0 model) = 3.5.
    expect(f.hourly[1].precipitation, closeTo(3.5, 1e-6));
    // Hour 2 (+2h): outside the 2h window → untouched model value.
    expect(f.hourly[2].precipitation, 5.0);
  });

  test('no minutely_15 → hourly precip untouched, nowcast empty', () async {
    final body = _body()..remove('minutely_15');
    final f = await OpenMeteoApi(_FakeDio(body)).getForecast(0, 0);
    expect(f.nowcast, isEmpty);
    expect(f.hourly[0].precipitation, 5.0);
  });
}
