import 'package:equatable/equatable.dart';

class GeoPlace extends Equatable {
  final int id;
  final String name;
  final double latitude;
  final double longitude;
  final String country;
  final String countryCode;
  final String? admin1;
  final String timezone;
  final int? population;
  final String? featureCode;

  const GeoPlace({
    required this.id,
    required this.name,
    required this.latitude,
    required this.longitude,
    required this.country,
    required this.countryCode,
    this.admin1,
    required this.timezone,
    this.population,
    this.featureCode,
  });

  String get subtitle => [admin1, country].where((e) => e != null && e.isNotEmpty).join(', ');

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'latitude': latitude,
        'longitude': longitude,
        'country': country,
        'countryCode': countryCode,
        'admin1': admin1,
        'timezone': timezone,
        'population': population,
        'featureCode': featureCode,
      };

  factory GeoPlace.fromJson(Map<String, dynamic> j) => GeoPlace(
        id: j['id'] ?? 0,
        name: j['name'] ?? '',
        latitude: (j['latitude'] as num).toDouble(),
        longitude: (j['longitude'] as num).toDouble(),
        country: j['country'] ?? '',
        countryCode: j['countryCode'] ?? '',
        admin1: j['admin1'],
        timezone: j['timezone'] ?? 'auto',
        population: j['population'],
        featureCode: j['featureCode'],
      );

  @override
  List<Object?> get props => [id, latitude, longitude];
}

class CurrentWeather {
  final DateTime time;
  final double temperature;
  final double apparentTemperature;
  final int weatherCode;
  final bool isDay;
  final double windSpeed;
  final double windDirection;
  final double windGusts;
  final int humidity;
  final double pressure;
  final double precipitation;
  final int cloudCover;
  final double uvIndex;
  final double visibility;

  const CurrentWeather({
    required this.time,
    required this.temperature,
    required this.apparentTemperature,
    required this.weatherCode,
    required this.isDay,
    required this.windSpeed,
    required this.windDirection,
    required this.windGusts,
    required this.humidity,
    required this.pressure,
    required this.precipitation,
    required this.cloudCover,
    required this.uvIndex,
    required this.visibility,
  });

  Map<String, dynamic> toJson() => {
        'time': time.toIso8601String(),
        'temperature': temperature,
        'apparentTemperature': apparentTemperature,
        'weatherCode': weatherCode,
        'isDay': isDay,
        'windSpeed': windSpeed,
        'windDirection': windDirection,
        'windGusts': windGusts,
        'humidity': humidity,
        'pressure': pressure,
        'precipitation': precipitation,
        'cloudCover': cloudCover,
        'uvIndex': uvIndex,
        'visibility': visibility,
      };

  factory CurrentWeather.fromJson(Map<String, dynamic> j) => CurrentWeather(
        time: DateTime.parse(j['time'] as String),
        temperature: (j['temperature'] as num).toDouble(),
        apparentTemperature: (j['apparentTemperature'] as num).toDouble(),
        weatherCode: j['weatherCode'] as int,
        isDay: j['isDay'] as bool,
        windSpeed: (j['windSpeed'] as num).toDouble(),
        windDirection: (j['windDirection'] as num).toDouble(),
        windGusts: (j['windGusts'] as num).toDouble(),
        humidity: j['humidity'] as int,
        pressure: (j['pressure'] as num).toDouble(),
        precipitation: (j['precipitation'] as num).toDouble(),
        cloudCover: j['cloudCover'] as int,
        uvIndex: (j['uvIndex'] as num).toDouble(),
        visibility: (j['visibility'] as num).toDouble(),
      );
}

/// A single minutely radar-nowcast bucket (next ~2h, 15-min steps) surfaced by the
/// dedicated nowcast card. See data/datasources/nowcast_blend.dart.
class NowcastPoint {
  final DateTime time;
  final double precipitation; // mm in the 15-min bucket
  final int precipitationProbability; // %
  const NowcastPoint(this.time, this.precipitation, this.precipitationProbability);

  Map<String, dynamic> toJson() => {
        'time': time.toIso8601String(),
        'precipitation': precipitation,
        'precipitationProbability': precipitationProbability,
      };

  factory NowcastPoint.fromJson(Map<String, dynamic> j) => NowcastPoint(
        DateTime.parse(j['time'] as String),
        (j['precipitation'] as num).toDouble(),
        j['precipitationProbability'] as int,
      );
}

class HourPoint {
  final DateTime time;
  final double temperature;
  final int weatherCode;
  final int precipitationProbability;
  final bool isDay;
  final double windSpeed;
  final double precipitation; // mm — near-term hours carry the radar-nowcast blend
  const HourPoint(this.time, this.temperature, this.weatherCode,
      this.precipitationProbability, this.isDay, this.windSpeed,
      [this.precipitation = 0]);

  Map<String, dynamic> toJson() => {
        'time': time.toIso8601String(),
        'temperature': temperature,
        'weatherCode': weatherCode,
        'precipitationProbability': precipitationProbability,
        'isDay': isDay,
        'windSpeed': windSpeed,
        'precipitation': precipitation,
      };

  factory HourPoint.fromJson(Map<String, dynamic> j) => HourPoint(
        DateTime.parse(j['time'] as String),
        (j['temperature'] as num).toDouble(),
        j['weatherCode'] as int,
        j['precipitationProbability'] as int,
        j['isDay'] as bool,
        (j['windSpeed'] as num).toDouble(),
        (j['precipitation'] as num?)?.toDouble() ?? 0,
      );
}

class DayPoint {
  final DateTime date;
  final int weatherCode;
  final double tempMax;
  final double tempMin;
  final int precipitationProbability;
  final double precipitationSum;
  final DateTime sunrise;
  final DateTime sunset;
  final double uvIndexMax;
  final double windSpeedMax;
  const DayPoint({
    required this.date,
    required this.weatherCode,
    required this.tempMax,
    required this.tempMin,
    required this.precipitationProbability,
    required this.precipitationSum,
    required this.sunrise,
    required this.sunset,
    required this.uvIndexMax,
    required this.windSpeedMax,
  });

  Map<String, dynamic> toJson() => {
        'date': date.toIso8601String(),
        'weatherCode': weatherCode,
        'tempMax': tempMax,
        'tempMin': tempMin,
        'precipitationProbability': precipitationProbability,
        'precipitationSum': precipitationSum,
        'sunrise': sunrise.toIso8601String(),
        'sunset': sunset.toIso8601String(),
        'uvIndexMax': uvIndexMax,
        'windSpeedMax': windSpeedMax,
      };

  factory DayPoint.fromJson(Map<String, dynamic> j) => DayPoint(
        date: DateTime.parse(j['date'] as String),
        weatherCode: j['weatherCode'] as int,
        tempMax: (j['tempMax'] as num).toDouble(),
        tempMin: (j['tempMin'] as num).toDouble(),
        precipitationProbability: j['precipitationProbability'] as int,
        precipitationSum: (j['precipitationSum'] as num).toDouble(),
        sunrise: DateTime.parse(j['sunrise'] as String),
        sunset: DateTime.parse(j['sunset'] as String),
        uvIndexMax: (j['uvIndexMax'] as num).toDouble(),
        windSpeedMax: (j['windSpeedMax'] as num).toDouble(),
      );
}

class Forecast {
  final double latitude;
  final double longitude;
  final String timezone;
  final CurrentWeather current;
  final List<HourPoint> hourly;
  final List<DayPoint> daily;

  /// Spread (°C) between the blended models' current temperature — a confidence
  /// signal (small = models agree = high confidence). 0 when unknown (single-model
  /// response or the backend consensus path). See forecast_confidence.dart.
  final double tempSpread;

  /// Minutely radar-nowcast (next ~2h, 15-min steps). Empty where no minutely
  /// coverage exists (most regions / MET Norway fallback) — the UI hides the card.
  final List<NowcastPoint> nowcast;

  const Forecast({
    required this.latitude,
    required this.longitude,
    required this.timezone,
    required this.current,
    required this.hourly,
    required this.daily,
    this.tempSpread = 0,
    this.nowcast = const [],
  });

  Map<String, dynamic> toJson() => {
        'latitude': latitude,
        'longitude': longitude,
        'timezone': timezone,
        'tempSpread': tempSpread,
        'current': current.toJson(),
        'hourly': [for (final h in hourly) h.toJson()],
        'daily': [for (final d in daily) d.toJson()],
        'nowcast': [for (final n in nowcast) n.toJson()],
      };

  factory Forecast.fromJson(Map<String, dynamic> j) => Forecast(
        latitude: (j['latitude'] as num).toDouble(),
        longitude: (j['longitude'] as num).toDouble(),
        timezone: j['timezone'] as String,
        tempSpread: (j['tempSpread'] as num?)?.toDouble() ?? 0,
        current: CurrentWeather.fromJson(j['current'] as Map<String, dynamic>),
        hourly: [for (final h in (j['hourly'] as List)) HourPoint.fromJson(h as Map<String, dynamic>)],
        daily: [for (final d in (j['daily'] as List)) DayPoint.fromJson(d as Map<String, dynamic>)],
        nowcast: [for (final n in (j['nowcast'] as List? ?? const [])) NowcastPoint.fromJson(n as Map<String, dynamic>)],
      );
}

class AirQuality {
  final double aqi;
  final double pm25;
  final double pm10;
  final double ozone;
  final double no2;
  final double so2;
  final double co;
  final Map<String, double> pollen;
  const AirQuality({
    required this.aqi,
    required this.pm25,
    required this.pm10,
    required this.ozone,
    required this.no2,
    required this.so2,
    required this.co,
    required this.pollen,
  });

  Map<String, dynamic> toJson() => {
        'aqi': aqi,
        'pm25': pm25,
        'pm10': pm10,
        'ozone': ozone,
        'no2': no2,
        'so2': so2,
        'co': co,
        'pollen': pollen,
      };

  factory AirQuality.fromJson(Map<String, dynamic> j) => AirQuality(
        aqi: (j['aqi'] as num).toDouble(),
        pm25: (j['pm25'] as num).toDouble(),
        pm10: (j['pm10'] as num).toDouble(),
        ozone: (j['ozone'] as num).toDouble(),
        no2: (j['no2'] as num).toDouble(),
        so2: (j['so2'] as num).toDouble(),
        co: (j['co'] as num).toDouble(),
        pollen: {
          for (final e in (j['pollen'] as Map).entries) e.key as String: (e.value as num).toDouble(),
        },
      );
}

/// Multi-day pollen outlook: the daily maximum per allergen over the next few
/// days, reduced from the Open-Meteo hourly pollen series.
class PollenForecast {
  final List<DateTime> days;
  final Map<String, List<double>> daily; // allergen key -> per-day max (aligned to [days])
  const PollenForecast({required this.days, required this.daily});

  bool get isEmpty => days.isEmpty;

  /// Reduces hourly series (ISO times + allergen->hourly values) to per-day maxima.
  factory PollenForecast.fromHourly(List<String> times, Map<String, List<double>> hourly) {
    final dayKeys = <String>[];
    final idxByDay = <String, List<int>>{};
    for (var i = 0; i < times.length; i++) {
      final k = times[i].length >= 10 ? times[i].substring(0, 10) : times[i];
      if (!idxByDay.containsKey(k)) {
        dayKeys.add(k);
        idxByDay[k] = [];
      }
      idxByDay[k]!.add(i);
    }
    final days = [for (final k in dayKeys) DateTime.tryParse('${k}T00:00') ?? DateTime(1970)];
    final daily = <String, List<double>>{};
    hourly.forEach((allergen, vals) {
      daily[allergen] = [
        for (final k in dayKeys)
          idxByDay[k]!.fold<double>(0, (m, i) => (i < vals.length && vals[i].isFinite && vals[i] > m) ? vals[i] : m),
      ];
    });
    return PollenForecast(days: days, daily: daily);
  }
}

class CurrentBrief {
  /// Meteorological direction (degrees FROM); null when the source omits it.
  final double? windDirection;
  final double temperature;
  final double apparentTemperature;
  final int weatherCode;
  final bool isDay;
  final double windSpeed;
  final int humidity;
  final double uvIndexMax;
  final int precipProbMax;
  final double tempMax;
  final double tempMin;
  final int cloudCover; // % — drives the "sunniest" travel sort + clouds field
  const CurrentBrief({
    this.windDirection,
    required this.temperature,
    required this.apparentTemperature,
    required this.weatherCode,
    required this.isDay,
    required this.windSpeed,
    required this.humidity,
    required this.uvIndexMax,
    required this.precipProbMax,
    required this.tempMax,
    required this.tempMin,
    this.cloudCover = 0,
  });
}
