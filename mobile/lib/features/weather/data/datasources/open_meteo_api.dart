import 'package:dio/dio.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/network/upstream.dart';
import '../../domain/entities/weather_entities.dart';

/// Weather client — keyless geocoding, forecast, air quality, ALL via the WEATHERVIO
/// backend passthrough (Upstream.*), never a provider directly.
class OpenMeteoApi {
  final DioClient client;
  OpenMeteoApi(this.client);

  static const _geo = Upstream.geocoding; // == geocoding-api/v1/search
  static const _forecast = Upstream.forecast;
  static const _air = Upstream.airQuality;

  Future<List<GeoPlace>> geocode(String query, {String language = 'en', CancelToken? cancel}) async {
    final q = query.trim();
    if (q.length < 2) return [];
    final data = await client.getJson(_geo, query: {
      'name': q,
      'count': 10,
      'language': language, // localized place names
      'format': 'json',
    }, cancel: cancel);
    final results = (data['results'] as List?) ?? [];
    return results.map((r) {
      final m = r as Map<String, dynamic>;
      return GeoPlace(
        id: m['id'] ?? 0,
        name: m['name'] ?? '',
        latitude: _d(m['latitude']),
        longitude: _d(m['longitude']),
        country: m['country'] ?? '',
        countryCode: m['country_code'] ?? '',
        admin1: m['admin1'],
        timezone: m['timezone'] ?? 'auto',
        population: m['population'],
        featureCode: m['feature_code'],
      );
    }).toList();
  }

  Future<Forecast> getForecast(double lat, double lon, {CancelToken? cancel}) async {
    final data = await client.getJson(_forecast, query: {
      'latitude': lat,
      'longitude': lon,
      'current':
          'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
      'hourly':
          'temperature_2m,weather_code,precipitation_probability,is_day,wind_speed_10m,uv_index,visibility',
      'daily':
          'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
      'timezone': 'auto',
      'forecast_days': 15,
    }, cancel: cancel);

    final c = data['current'] as Map<String, dynamic>;
    final h = data['hourly'] as Map<String, dynamic>;
    final dy = data['daily'] as Map<String, dynamic>;

    final hTimes = (h['time'] as List).cast<String>();
    final nowIdx = _nearestHour(hTimes, c['time'] as String);

    final current = CurrentWeather(
      time: DateTime.parse(c['time']),
      temperature: _d(c['temperature_2m']),
      apparentTemperature: _d(c['apparent_temperature']),
      weatherCode: _i(c['weather_code']),
      isDay: _i(c['is_day']) == 1,
      windSpeed: _d(c['wind_speed_10m']),
      windDirection: _d(c['wind_direction_10m']),
      windGusts: _d(c['wind_gusts_10m']),
      humidity: _i(c['relative_humidity_2m']),
      pressure: _d(c['pressure_msl']),
      precipitation: _d(c['precipitation']),
      cloudCover: _i(c['cloud_cover']),
      uvIndex: _d((h['uv_index'] as List)[nowIdx]),
      visibility: _d((h['visibility'] as List)[nowIdx]),
    );

    final hourly = <HourPoint>[];
    for (var i = 0; i < hTimes.length; i++) {
      hourly.add(HourPoint(
        DateTime.parse(hTimes[i]),
        _d((h['temperature_2m'] as List)[i]),
        _i((h['weather_code'] as List)[i]),
        _i((h['precipitation_probability'] as List)[i]),
        _i((h['is_day'] as List)[i]) == 1,
        _d((h['wind_speed_10m'] as List)[i]),
      ));
    }

    final dTimes = (dy['time'] as List).cast<String>();
    final daily = <DayPoint>[];
    for (var i = 0; i < dTimes.length; i++) {
      daily.add(DayPoint(
        date: DateTime.parse(dTimes[i]),
        weatherCode: _i((dy['weather_code'] as List)[i]),
        tempMax: _d((dy['temperature_2m_max'] as List)[i]),
        tempMin: _d((dy['temperature_2m_min'] as List)[i]),
        precipitationProbability: _i((dy['precipitation_probability_max'] as List)[i]),
        precipitationSum: _d((dy['precipitation_sum'] as List)[i]),
        sunrise: DateTime.parse((dy['sunrise'] as List)[i]),
        sunset: DateTime.parse((dy['sunset'] as List)[i]),
        uvIndexMax: _d((dy['uv_index_max'] as List)[i]),
        windSpeedMax: _d((dy['wind_speed_10m_max'] as List)[i]),
      ));
    }

    return Forecast(
      latitude: _d(data['latitude']),
      longitude: _d(data['longitude']),
      timezone: data['timezone'] ?? 'auto',
      current: current,
      hourly: hourly,
      daily: daily,
    );
  }

  Future<CurrentBrief> getCurrentBrief(double lat, double lon, {CancelToken? cancel}) async {
    final data = await client.getJson(_forecast, query: {
      'latitude': lat,
      'longitude': lon,
      'current': 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m,cloud_cover',
      'daily': 'uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min',
      'timezone': 'auto',
      'forecast_days': 1,
    }, cancel: cancel);
    final c = data['current'] as Map<String, dynamic>;
    final dy = data['daily'] as Map<String, dynamic>;
    return CurrentBrief(
      temperature: _d(c['temperature_2m']),
      apparentTemperature: _d(c['apparent_temperature']),
      weatherCode: _i(c['weather_code']),
      isDay: _i(c['is_day']) == 1,
      windSpeed: _d(c['wind_speed_10m']),
      humidity: _i(c['relative_humidity_2m']),
      uvIndexMax: _d((dy['uv_index_max'] as List)[0]),
      precipProbMax: _i((dy['precipitation_probability_max'] as List)[0]),
      tempMax: _d((dy['temperature_2m_max'] as List)[0]),
      tempMin: _d((dy['temperature_2m_min'] as List)[0]),
      cloudCover: _i(c['cloud_cover']),
    );
  }

  /// Batched current briefs — one HTTP request for many coordinates (Open-Meteo
  /// returns a JSON array when given comma-separated lat/lon). Results align to
  /// [coords] order; an entry that fails to parse becomes null. Used by Explore
  /// and the Cities map to rank/markup many places without N separate requests
  /// (which would quickly hit the free-tier rate limit). Chunk large inputs.
  Future<List<CurrentBrief?>> getCurrentBriefs(List<List<double>> coords, {CancelToken? cancel}) async {
    if (coords.isEmpty) return [];
    final data = await client.getJson(_forecast, query: {
      'latitude': coords.map((c) => c[0].toStringAsFixed(4)).join(','),
      'longitude': coords.map((c) => c[1].toStringAsFixed(4)).join(','),
      'current': 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m,cloud_cover',
      'daily': 'uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min',
      'timezone': 'auto',
      'forecast_days': 1,
    }, cancel: cancel);
    final items = data is List ? data : [data];
    final out = <CurrentBrief?>[];
    for (final raw in items) {
      try {
        final m = raw as Map<String, dynamic>;
        final c = m['current'] as Map<String, dynamic>;
        final dy = m['daily'] as Map<String, dynamic>;
        out.add(CurrentBrief(
          temperature: _d(c['temperature_2m']),
          apparentTemperature: _d(c['apparent_temperature']),
          weatherCode: _i(c['weather_code']),
          isDay: _i(c['is_day']) == 1,
          windSpeed: _d(c['wind_speed_10m']),
          humidity: _i(c['relative_humidity_2m']),
          uvIndexMax: _d((dy['uv_index_max'] as List)[0]),
          precipProbMax: _i((dy['precipitation_probability_max'] as List)[0]),
          tempMax: _d((dy['temperature_2m_max'] as List)[0]),
          tempMin: _d((dy['temperature_2m_min'] as List)[0]),
          cloudCover: _i(c['cloud_cover']),
        ));
      } catch (_) {
        out.add(null);
      }
    }
    while (out.length < coords.length) {
      out.add(null);
    }
    return out;
  }

  Future<AirQuality> getAirQuality(double lat, double lon, {CancelToken? cancel}) async {
    final data = await client.getJson(_air, query: {
      'latitude': lat,
      'longitude': lon,
      'current':
          'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen',
      'timezone': 'auto',
    }, cancel: cancel);
    final c = data['current'] as Map<String, dynamic>;
    final pollen = <String, double>{};
    for (final k in ['alder_pollen', 'birch_pollen', 'grass_pollen', 'mugwort_pollen', 'olive_pollen', 'ragweed_pollen']) {
      final v = c[k];
      if (v != null) pollen[k.replaceAll('_pollen', '')] = _d(v);
    }
    return AirQuality(
      aqi: _d(c['us_aqi']),
      pm25: _d(c['pm2_5']),
      pm10: _d(c['pm10']),
      ozone: _d(c['ozone']),
      no2: _d(c['nitrogen_dioxide']),
      so2: _d(c['sulphur_dioxide']),
      co: _d(c['carbon_monoxide']),
      pollen: pollen,
    );
  }

  /// Multi-day pollen outlook for one location — one cheap request (hourly pollen
  /// reduced to per-day maxima). Used by the dedicated Pollen view's trend strip.
  Future<PollenForecast> getPollenDaily(double lat, double lon, {int days = 4, CancelToken? cancel}) async {
    const keys = ['alder_pollen', 'birch_pollen', 'grass_pollen', 'mugwort_pollen', 'olive_pollen', 'ragweed_pollen'];
    final data = await client.getJson(_air, query: {
      'latitude': lat,
      'longitude': lon,
      'hourly': keys.join(','),
      'timezone': 'auto',
      'forecast_days': days,
    }, cancel: cancel);
    final h = data['hourly'] as Map<String, dynamic>?;
    if (h == null || h['time'] == null) return const PollenForecast(days: [], daily: {});
    final times = (h['time'] as List).map((e) => e.toString()).toList();
    final hourly = <String, List<double>>{};
    for (final k in keys) {
      final arr = h[k];
      if (arr is List) hourly[k.replaceAll('_pollen', '')] = [for (final v in arr) _d(v)];
    }
    return PollenForecast.fromHourly(times, hourly);
  }

  static double _d(dynamic v) => v == null ? 0 : (v is num ? v.toDouble() : double.tryParse('$v') ?? 0);
  static int _i(dynamic v) => v == null ? 0 : (v is num ? v.toInt() : int.tryParse('$v') ?? 0);
  static int _nearestHour(List<String> times, String target) {
    final t = target.length >= 13 ? target.substring(0, 13) : target;
    final idx = times.indexWhere((x) => x.length >= 13 && x.substring(0, 13) == t);
    return idx >= 0 ? idx : 0;
  }
}
