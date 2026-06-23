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
}

class HourPoint {
  final DateTime time;
  final double temperature;
  final int weatherCode;
  final int precipitationProbability;
  final bool isDay;
  final double windSpeed;
  const HourPoint(this.time, this.temperature, this.weatherCode,
      this.precipitationProbability, this.isDay, this.windSpeed);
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
}

class Forecast {
  final double latitude;
  final double longitude;
  final String timezone;
  final CurrentWeather current;
  final List<HourPoint> hourly;
  final List<DayPoint> daily;
  const Forecast({
    required this.latitude,
    required this.longitude,
    required this.timezone,
    required this.current,
    required this.hourly,
    required this.daily,
  });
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
}

class CurrentBrief {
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
