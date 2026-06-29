import 'package:flutter/foundation.dart' show kReleaseMode;
import 'dio_client.dart';
import '../utils/log.dart';
import '../../features/weather/domain/entities/weather_entities.dart';

/// True when a release build would talk cleartext HTTP to the backend — a
/// misconfiguration. Set WEATHERVIO_API to an https:// URL for production
/// (cleartext is also blocked by the Android network-security config except for
/// local dev hosts). Pure + unit-tested.
bool cleartextBaseInRelease(String base, {required bool release}) =>
    release && base.startsWith('http://');

/// Client for the shared WEATHERVIO Spring Boot backend (the same API the web app
/// uses). Every call is best-effort: on any failure the repository falls back to
/// calling the weather providers directly, so the app works with or without it.
class WeathervioApi {
  static const base = String.fromEnvironment(
    'WEATHERVIO_API',
    defaultValue: 'http://localhost:8080/api/v1',
  );

  final DioClient client;
  WeathervioApi(this.client) {
    if (!_warned && cleartextBaseInRelease(base, release: kReleaseMode)) {
      _warned = true;
      logError('WeathervioApi', 'release build pointed at a cleartext base ($base) — set WEATHERVIO_API to an https:// URL');
    }
  }
  static bool _warned = false;

  /// Aggregated forecast from the backend (Open-Meteo + MET Norway consensus),
  /// or null if the backend is unreachable.
  Future<Forecast?> forecast(double lat, double lon) async {
    try {
      final data = await client
          .getJson('$base/forecast', query: {'lat': lat, 'lon': lon})
          .timeout(const Duration(seconds: 4));
      return _parse(data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  /// Air quality from the backend (same endpoint the web uses), or null on any
  /// failure so the repository can fall back to Open-Meteo directly.
  Future<AirQuality?> airQuality(double lat, double lon) async {
    try {
      final data = await client
          .getJson('$base/air-quality', query: {'lat': lat, 'lon': lon})
          .timeout(const Duration(seconds: 4));
      final m = data as Map<String, dynamic>;
      double dbl(dynamic v) => v == null ? 0 : (v as num).toDouble();
      final pollen = <String, double>{};
      (m['pollen'] as Map?)?.forEach((k, v) {
        if (v != null) pollen['$k'] = dbl(v);
      });
      return AirQuality(
        aqi: dbl(m['aqi']),
        pm25: dbl(m['pm25']),
        pm10: dbl(m['pm10']),
        ozone: dbl(m['ozone']),
        no2: dbl(m['no2']),
        so2: dbl(m['so2']),
        co: dbl(m['co']),
        pollen: pollen,
      );
    } catch (_) {
      return null;
    }
  }

  /// Place search via the backend, or null on failure (→ Open-Meteo fallback).
  /// The backend returns the same camelCase GeoPlace shape the app persists.
  Future<List<GeoPlace>?> geocode(String q) async {
    try {
      final data = await client
          .getJson('$base/geocode', query: {'q': q})
          .timeout(const Duration(seconds: 4));
      return (data as List).map((e) => GeoPlace.fromJson(e as Map<String, dynamic>)).toList();
    } catch (_) {
      return null;
    }
  }

  Forecast _parse(Map<String, dynamic> d) {
    final c = d['current'] as Map<String, dynamic>;
    double dbl(dynamic v) => v == null ? 0 : (v as num).toDouble();
    int integer(dynamic v) => v == null ? 0 : (v as num).toInt();

    final current = CurrentWeather(
      time: DateTime.parse(c['time'] as String),
      temperature: dbl(c['temperature']),
      apparentTemperature: dbl(c['apparentTemperature']),
      weatherCode: integer(c['weatherCode']),
      isDay: c['isDay'] == true,
      windSpeed: dbl(c['windSpeed']),
      windDirection: dbl(c['windDirection']),
      windGusts: dbl(c['windGusts']),
      humidity: integer(c['humidity']),
      pressure: dbl(c['pressure']),
      precipitation: dbl(c['precipitation']),
      cloudCover: integer(c['cloudCover']),
      uvIndex: dbl(c['uvIndex']),
      visibility: dbl(c['visibility']),
    );

    final hourly = (d['hourly'] as List).map((h) {
      final m = h as Map<String, dynamic>;
      return HourPoint(DateTime.parse(m['time'] as String), dbl(m['temperature']),
          integer(m['weatherCode']), integer(m['precipitationProbability']),
          m['isDay'] == true, dbl(m['windSpeed']));
    }).toList();

    final daily = (d['daily'] as List).map((day) {
      final m = day as Map<String, dynamic>;
      return DayPoint(
        date: DateTime.parse(m['date'] as String),
        weatherCode: integer(m['weatherCode']),
        tempMax: dbl(m['tempMax']),
        tempMin: dbl(m['tempMin']),
        precipitationProbability: integer(m['precipitationProbability']),
        precipitationSum: dbl(m['precipitationSum']),
        sunrise: DateTime.parse(m['sunrise'] as String),
        sunset: DateTime.parse(m['sunset'] as String),
        uvIndexMax: dbl(m['uvIndexMax']),
        windSpeedMax: dbl(m['windSpeedMax']),
      );
    }).toList();

    return Forecast(
      latitude: dbl(d['latitude']),
      longitude: dbl(d['longitude']),
      timezone: d['timezone'] as String? ?? 'auto',
      current: current,
      hourly: hourly,
      daily: daily,
    );
  }
}
