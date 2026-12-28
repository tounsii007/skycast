import 'package:dio/dio.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/network/upstream.dart';
import '../../../../core/utils/json.dart';
import '../../../../core/utils/wind_vector.dart';
import '../../domain/entities/weather_entities.dart';
import 'forecast_blend.dart';
import 'nowcast_blend.dart';

/// Weather client — keyless geocoding, forecast, air quality, ALL via the WEATHERVIO
/// backend passthrough (Upstream.*), never a provider directly.
class OpenMeteoApi {
  final DioClient client;
  OpenMeteoApi(this.client);

  static const _geo = Upstream.geocoding; // == geocoding-api/v1/search
  static const _forecast = Upstream.forecast;
  static const _air = Upstream.airQuality;

  /// Global models blended for accuracy. `best_match` is kept FIRST so every
  /// variable is always available (uv/visibility aren't in every model) and so
  /// weather-code ties favour it; the others (ECMWF/ICON/GFS/GEM) cancel each
  /// model's idiosyncratic error. One request — multi-model costs no extra calls.
  static const _models = ['best_match', 'ecmwf_ifs025', 'icon_seamless', 'gfs_seamless', 'gem_seamless'];
  static const _modelsParam = 'best_match,ecmwf_ifs025,icon_seamless,gfs_seamless,gem_seamless';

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
          'temperature_2m,weather_code,precipitation,precipitation_probability,is_day,wind_speed_10m,uv_index,visibility',
      'minutely_15': 'precipitation,precipitation_probability', // radar nowcast (supported regions)
      'daily':
          'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
      'models': _modelsParam, // multi-model blend (see _models) — gracefully single when absent
      'timezone': 'auto',
      'forecast_days': 15,
    }, cancel: cancel);

    return _parseBlended(jmap(data));
  }

  /// Parses a (possibly multi-model) forecast response, blending per-model values
  /// for accuracy. Every read goes through the blend helpers, which fall back to
  /// the plain base key when no per-model keys exist — so a single-model response
  /// parses identically to before (no regression).
  Forecast _parseBlended(Map<String, dynamic> data) {
    final c = jrequire(data['current'], 'current');
    final h = jrequire(data['hourly'], 'hourly');
    final dy = jrequire(data['daily'], 'daily');

    // Blend the hourly series once, then index them.
    final hTimes = jstrs(h['time']);
    final hTemp = blendSeries(h, 'temperature_2m', _models);
    final hCode = blendCodeSeries(h, 'weather_code', _models);
    final hPop = blendSeries(h, 'precipitation_probability', _models);
    var hPrecip = blendSeries(h, 'precipitation', _models);
    final hIsDay = firstListOf(h, 'is_day', _models);
    final hWind = blendSeries(h, 'wind_speed_10m', _models);
    final hUv = blendSeries(h, 'uv_index', _models);
    final hVis = blendSeries(h, 'visibility', _models);
    double at(List<double> a, int i) => i >= 0 && i < a.length ? a[i] : 0;
    bool dayAt(int i) => i >= 0 && i < hIsDay.length ? _i(hIsDay[i]) == 1 : true;

    final nowIdx = _nearestHour(hTimes, jstr(c['time']));

    // Radar-nowcast: blend minutely_15 precip into the near-term hourly precip (no-op
    // where no minutely coverage exists) + surface the compact minutely series.
    final nowcastPts = extractNowcast(data);
    final m15 = data['minutely_15'];
    if (m15 is Map && hPrecip.isNotEmpty) {
      final m15t = (m15['time'] as List?)?.map((e) => '$e').toList() ?? const <String>[];
      final m15p = (m15['precipitation'] as List?) ?? const [];
      if (m15t.isNotEmpty) {
        final aligned = alignMinutely15(hTimes, m15t, m15p);
        hPrecip = blendNowcastPrecip(hPrecip, aligned, nowIdx);
      }
    }

    final current = CurrentWeather(
      time: jdate(c['time']) ?? DateTime.now(),
      temperature: blendScalar(c, 'temperature_2m', _models),
      apparentTemperature: blendScalar(c, 'apparent_temperature', _models),
      weatherCode: blendCodeScalar(c, 'weather_code', _models),
      isDay: _i(firstOf(c, 'is_day', _models)) == 1,
      windSpeed: blendScalar(c, 'wind_speed_10m', _models),
      windDirection: _d(firstOf(c, 'wind_direction_10m', _models)), // circular → take a model, don't average
      windGusts: blendScalar(c, 'wind_gusts_10m', _models),
      humidity: blendScalar(c, 'relative_humidity_2m', _models).round(),
      pressure: blendScalar(c, 'pressure_msl', _models),
      precipitation: blendScalar(c, 'precipitation', _models),
      cloudCover: blendScalar(c, 'cloud_cover', _models).round(),
      uvIndex: at(hUv, nowIdx),
      visibility: at(hVis, nowIdx),
    );

    final hourly = <HourPoint>[];
    for (var i = 0; i < hTimes.length; i++) {
      final when = jdate(hTimes[i]);
      if (when == null) continue; // one unreadable hour, not a lost forecast
      hourly.add(HourPoint(
        when,
        at(hTemp, i),
        i < hCode.length ? hCode[i] : 0,
        at(hPop, i).round(),
        dayAt(i),
        at(hWind, i),
        at(hPrecip, i),
      ));
    }

    final dTimes = jstrs(dy['time']);
    final dCode = blendCodeSeries(dy, 'weather_code', _models);
    final dMax = blendSeries(dy, 'temperature_2m_max', _models);
    final dMin = blendSeries(dy, 'temperature_2m_min', _models);
    final dPop = blendSeries(dy, 'precipitation_probability_max', _models);
    final dSum = blendSeries(dy, 'precipitation_sum', _models);
    final dUv = blendSeries(dy, 'uv_index_max', _models);
    final dWind = blendSeries(dy, 'wind_speed_10m_max', _models);
    final dSunrise = firstListOf(dy, 'sunrise', _models);
    final dSunset = firstListOf(dy, 'sunset', _models);

    final daily = <DayPoint>[];
    for (var i = 0; i < dTimes.length; i++) {
      final date = jdate(dTimes[i]);
      if (date == null) continue;
      daily.add(DayPoint(
        date: date,
        weatherCode: i < dCode.length ? dCode[i] : 0,
        tempMax: at(dMax, i),
        tempMin: at(dMin, i),
        precipitationProbability: at(dPop, i).round(),
        precipitationSum: at(dSum, i),
        // Sun times missing for a day fall back to the day itself rather than
        // taking the whole week down; the sun cards read that as "unknown".
        sunrise: jdate(jstr(jat(dSunrise, i))) ?? date,
        sunset: jdate(jstr(jat(dSunset, i))) ?? date,
        uvIndexMax: at(dUv, i),
        windSpeedMax: at(dWind, i),
      ));
    }

    return Forecast(
      latitude: _d(data['latitude']),
      longitude: _d(data['longitude']),
      timezone: data['timezone'] ?? 'auto',
      current: current,
      hourly: hourly,
      daily: daily,
      // Model disagreement on the current temperature → a confidence signal.
      tempSpread: modelSpread(c, 'temperature_2m', _models),
      nowcast: nowcastPts,
    );
  }

  Future<CurrentBrief> getCurrentBrief(double lat, double lon, {CancelToken? cancel}) async {
    final data = await client.getJson(_forecast, query: {
      'latitude': lat,
      'longitude': lon,
      'current': 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m,relative_humidity_2m,cloud_cover',
      'daily': 'uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min',
      'models': _modelsParam, // single-location brief → multi-model blend (graceful fallback)
      'timezone': 'auto',
      'forecast_days': 1,
    }, cancel: cancel);
    final c = jrequire(data['current'], 'current');
    final dy = jrequire(data['daily'], 'daily');
    double d0(String name) {
      final s = blendSeries(dy, name, _models);
      return s.isNotEmpty ? s[0] : 0;
    }

    return CurrentBrief(
      windDirection: parseWindDirection(firstOf(c, 'wind_direction_10m', _models)),
      temperature: blendScalar(c, 'temperature_2m', _models),
      apparentTemperature: blendScalar(c, 'apparent_temperature', _models),
      weatherCode: blendCodeScalar(c, 'weather_code', _models),
      isDay: _i(firstOf(c, 'is_day', _models)) == 1,
      windSpeed: blendScalar(c, 'wind_speed_10m', _models),
      humidity: blendScalar(c, 'relative_humidity_2m', _models).round(),
      uvIndexMax: d0('uv_index_max'),
      precipProbMax: d0('precipitation_probability_max').round(),
      tempMax: d0('temperature_2m_max'),
      tempMin: d0('temperature_2m_min'),
      cloudCover: blendScalar(c, 'cloud_cover', _models).round(),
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
      'current': 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m,relative_humidity_2m,cloud_cover',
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
          windDirection: parseWindDirection(c['wind_direction_10m']),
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
    // No `current` block is a broken response, not clean air — see [jrequire].
    final c = jrequire(data['current'], 'current');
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
    final h = jmap(data['hourly']);
    if (h['time'] == null) return const PollenForecast(days: [], daily: {});
    final times = jstrs(h['time']);
    final hourly = <String, List<double>>{};
    for (final k in keys) {
      final arr = h[k];
      if (arr is List) hourly[k.replaceAll('_pollen', '')] = [for (final v in arr) _d(v)];
    }
    return PollenForecast.fromHourly(times, hourly);
  }

  static double _d(dynamic v) => jnum(v);
  static int _i(dynamic v) => jint(v);
  static int _nearestHour(List<String> times, String target) {
    final t = target.length >= 13 ? target.substring(0, 13) : target;
    final idx = times.indexWhere((x) => x.length >= 13 && x.substring(0, 13) == t);
    return idx >= 0 ? idx : 0;
  }
}
