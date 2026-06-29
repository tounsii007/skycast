import 'package:dio/dio.dart';
import '../../../../core/network/weathervio_api.dart';
import '../../domain/entities/weather_entities.dart';
import '../../domain/repositories/weather_repository.dart';
import '../datasources/open_meteo_api.dart';

class WeatherRepositoryImpl implements WeatherRepository {
  final OpenMeteoApi api;
  final WeathervioApi backend;
  WeatherRepositoryImpl(this.api, this.backend);

  @override
  Future<List<GeoPlace>> geocode(String query, {String language = 'en', CancelToken? cancel}) async {
    // Prefer the shared backend; fall back to direct Open-Meteo geocoding.
    final viaBackend = await backend.geocode(query);
    if (viaBackend != null && viaBackend.isNotEmpty) return viaBackend;
    return api.geocode(query, language: language, cancel: cancel);
  }

  @override
  Future<Forecast> getForecast(double lat, double lon, {CancelToken? cancel}) async {
    // Prefer the shared WEATHERVIO backend (richer, multi-model); fall back to direct.
    final viaBackend = await backend.forecast(lat, lon);
    return viaBackend ?? await api.getForecast(lat, lon, cancel: cancel);
  }

  @override
  Future<CurrentBrief> getCurrentBrief(double lat, double lon, {CancelToken? cancel}) =>
      api.getCurrentBrief(lat, lon, cancel: cancel);

  @override
  Future<List<CurrentBrief?>> getCurrentBriefs(List<List<double>> coords, {CancelToken? cancel}) =>
      api.getCurrentBriefs(coords, cancel: cancel);

  @override
  Future<AirQuality> getAirQuality(double lat, double lon, {CancelToken? cancel}) async {
    // Prefer the shared backend; fall back to direct Open-Meteo.
    final viaBackend = await backend.airQuality(lat, lon);
    return viaBackend ?? await api.getAirQuality(lat, lon, cancel: cancel);
  }

  @override
  Future<PollenForecast> getPollenDaily(double lat, double lon, {int days = 4, CancelToken? cancel}) =>
      api.getPollenDaily(lat, lon, days: days, cancel: cancel);
}
