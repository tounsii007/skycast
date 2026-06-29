import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/features/weather/data/datasources/open_meteo_api.dart';

// getCurrentBrief blends a multi-model response (graceful single-model fallback).
class _FakeDio extends DioClient {
  _FakeDio(this.body);
  final dynamic body;
  @override
  Future<dynamic> getJson(String url, {Map<String, dynamic>? query, CancelToken? cancel}) async => body;
}

void main() {
  test('getCurrentBrief blends multi-model current + daily', () async {
    final body = {
      'current': {
        'temperature_2m_best_match': 10, 'temperature_2m_ecmwf_ifs025': 12, 'temperature_2m_icon_seamless': 14,
        'weather_code_best_match': 3, 'weather_code_ecmwf_ifs025': 3, 'weather_code_icon_seamless': 95,
        'is_day_best_match': 1, 'wind_speed_10m_best_match': 5,
        'relative_humidity_2m_best_match': 50, 'cloud_cover_best_match': 20, 'apparent_temperature_best_match': 9,
      },
      'daily': {
        'uv_index_max_best_match': [6], 'uv_index_max_ecmwf_ifs025': [8],
        'precipitation_probability_max_best_match': [20], 'precipitation_probability_max_ecmwf_ifs025': [40],
        'temperature_2m_max_best_match': [25], 'temperature_2m_max_ecmwf_ifs025': [27],
        'temperature_2m_min_best_match': [14], 'temperature_2m_min_ecmwf_ifs025': [16],
      },
    };
    final b = await OpenMeteoApi(_FakeDio(body)).getCurrentBrief(0, 0);
    expect(b.temperature, 12); // mean of 10,12,14
    expect(b.weatherCode, 3); // consensus (mode)
    expect(b.uvIndexMax, 7); // mean of 6,8
    expect(b.precipProbMax, 30); // mean of 20,40
    expect(b.tempMax, 26);
    expect(b.tempMin, 15);
  });

  test('getCurrentBrief falls back to a single-model body unchanged', () async {
    final body = {
      'current': {
        'temperature_2m': 11, 'weather_code': 61, 'is_day': 1, 'wind_speed_10m': 5,
        'relative_humidity_2m': 50, 'cloud_cover': 20, 'apparent_temperature': 10,
      },
      'daily': {
        'uv_index_max': [5], 'precipitation_probability_max': [10],
        'temperature_2m_max': [20], 'temperature_2m_min': [12],
      },
    };
    final b = await OpenMeteoApi(_FakeDio(body)).getCurrentBrief(0, 0);
    expect(b.temperature, 11);
    expect(b.weatherCode, 61);
    expect(b.tempMax, 20);
  });
}
