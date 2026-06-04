import 'package:dio/dio.dart';
import '../../../../core/network/skycast_api.dart';
import '../../domain/entities/weather_entities.dart';
import '../../domain/repositories/weather_repository.dart';
import '../datasources/open_meteo_api.dart';

class WeatherRepositoryImpl implements WeatherRepository {
  final OpenMeteoApi api;
  final SkycastApi backend;
  WeatherRepositoryImpl(this.api, this.backend);

  @override
  Future<List<GeoPlace>> geocode(String query, {String language = 'en', CancelToken? cancel}) =>
      api.geocode(query, language: language, cancel: cancel);

  @override
  Future<Forecast> getForecast(double lat, double lon, {CancelToken? cancel}) async {
    // Prefer the shared SKYCAST backend (richer, multi-model); fall back to direct.
    final viaBackend = await backend.forecast(lat, lon);
    return viaBackend ?? await api.getForecast(lat, lon, cancel: cancel);
  }

  @override
  Future<CurrentBrief> getCurrentBrief(double lat, double lon, {CancelToken? cancel}) =>
      api.getCurrentBrief(lat, lon, cancel: cancel);

  @override
  Future<AirQuality> getAirQuality(double lat, double lon, {CancelToken? cancel}) =>
      api.getAirQuality(lat, lon, cancel: cancel);
}
