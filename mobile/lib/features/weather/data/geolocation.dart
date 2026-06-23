import 'package:dio/dio.dart';
import '../../../core/network/upstream.dart';
import 'package:geolocator/geolocator.dart';
import '../../../core/network/dio_client.dart';
import '../domain/entities/weather_entities.dart';

/// Detects the device's precise current position and reverse-geocodes it to the
/// nearest well-known city/district. Returns null if permission is denied or it
/// fails (caller keeps the existing place).
Future<GeoPlace?> detectCurrentPlace(DioClient client, {String lang = 'en'}) async {
  try {
    if (!await Geolocator.isLocationServiceEnabled()) return null;
    var perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied) perm = await Geolocator.requestPermission();
    if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
      return null;
    }

    // City-level accuracy is enough for weather and matches the COARSE-only
    // permission (data minimization) — no precise GPS needed.
    final pos = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.medium),
    );

    final geo = await reverseGeocode(client, pos.latitude, pos.longitude, lang: lang);

    return GeoPlace(
      id: (pos.latitude * 1000 + pos.longitude).round(),
      name: geo?.name ?? 'Current location',
      latitude: pos.latitude,
      longitude: pos.longitude,
      country: geo?.country ?? '',
      countryCode: geo?.countryCode ?? '',
      admin1: geo?.admin1,
      timezone: 'auto',
    );
  } catch (_) {
    return null;
  }
}

/// One reverse-geocoding hit from BigDataCloud: the place's name/region/country
/// localized to the requested language.
class ReverseGeo {
  final String name;
  final String? admin1;
  final String country;
  final String countryCode;
  const ReverseGeo({
    required this.name,
    required this.admin1,
    required this.country,
    required this.countryCode,
  });
}

/// Reverse-geocodes [latitude]/[longitude] to the nearest well-known
/// city/district via BigDataCloud (keyless), with names returned in [lang].
/// Returns null on any failure so callers can fall back to existing values.
Future<ReverseGeo?> reverseGeocode(
  DioClient client,
  double latitude,
  double longitude, {
  String lang = 'en',
  CancelToken? cancel,
}) async {
  try {
    final j = await client.getJson(
      Upstream.revgeo,
      query: {'latitude': latitude, 'longitude': longitude, 'localityLanguage': lang},
      cancel: cancel,
    ) as Map<String, dynamic>;
    // Prefer the recognizable city; fall back to locality / district / region.
    final name = (j['city'] ?? j['locality'] ?? j['principalSubdivision']) as String?;
    if (name == null || name.isEmpty) return null;
    return ReverseGeo(
      name: name,
      admin1: j['principalSubdivision'] as String?,
      country: (j['countryName'] ?? '') as String,
      countryCode: (j['countryCode'] ?? '') as String,
    );
  } catch (_) {
    return null;
  }
}

/// Re-fetches [place]'s name/region/country in [lang] by reverse-geocoding its
/// coordinates. Robust to the script the place is currently stored in (e.g.
/// Greek or Cyrillic): looking up by lat/lon localizes correctly where a forward
/// search by the stale name would fail. Preserves id/coordinates/timezone so the
/// active forecast and place identity never change, and returns [place]
/// unchanged on any failure.
Future<GeoPlace> reverseLocalizePlace(DioClient client, GeoPlace place, String lang) async {
  final geo = await reverseGeocode(client, place.latitude, place.longitude, lang: lang);
  if (geo == null) return place;
  return GeoPlace(
    id: place.id,
    name: geo.name,
    latitude: place.latitude,
    longitude: place.longitude,
    country: geo.country.isNotEmpty ? geo.country : place.country,
    countryCode: geo.countryCode.isNotEmpty ? geo.countryCode : place.countryCode,
    admin1: geo.admin1 ?? place.admin1,
    timezone: place.timezone,
    population: place.population,
    featureCode: place.featureCode,
  );
}
