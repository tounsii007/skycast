import 'package:dio/dio.dart';
import '../entities/weather_entities.dart';

abstract class WeatherRepository {
  Future<List<GeoPlace>> geocode(String query, {String language, CancelToken? cancel});
  Future<Forecast> getForecast(double lat, double lon, {CancelToken? cancel});
  Future<CurrentBrief> getCurrentBrief(double lat, double lon, {CancelToken? cancel});
  Future<List<CurrentBrief?>> getCurrentBriefs(List<List<double>> coords, {CancelToken? cancel});
  Future<AirQuality> getAirQuality(double lat, double lon, {CancelToken? cancel});
  Future<PollenForecast> getPollenDaily(double lat, double lon, {int days, CancelToken? cancel});
}
