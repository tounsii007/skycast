import 'dio_client.dart';
import '../../features/weather/domain/entities/weather_entities.dart';

/// Client for the shared SKYCAST Spring Boot backend (the same API the web app
/// uses). Every call is best-effort: on any failure the repository falls back to
/// calling the weather providers directly, so the app works with or without it.
class SkycastApi {
  static const base = String.fromEnvironment(
    'SKYCAST_API',
    defaultValue: 'http://localhost:8080/api/v1',
  );

  final DioClient client;
  SkycastApi(this.client);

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
