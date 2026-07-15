import 'weathervio_api.dart';

/// Backend passthrough URLs. The mobile app routes EVERY provider fetch through the
/// WEATHERVIO backend (never a weather/geocode provider directly), mirroring the web app's
/// `OM` gating in web/src/app/api/_upstream.ts. Derived from [WeathervioApi.base]
/// (WEATHERVIO_API env; default http://localhost:8080/api/v1).
class Upstream {
  Upstream._();

  static const _b = WeathervioApi.base;

  // Open-Meteo family — same-shape passthrough at /om/*.
  static const forecast = '$_b/om/forecast';
  static const airQuality = '$_b/om/air-quality';
  static const geocoding = '$_b/om/geocoding'; // == geocoding-api/v1/search
  static const marine = '$_b/om/marine';
  static const archive = '$_b/om/archive';
  static const ensemble = '$_b/om/ensemble';

  // Other keyless providers — /ext/*.
  static const radarIndex = '$_b/ext/radar';
  static const revgeo = '$_b/ext/revgeo';

  /// Best-effort per-place forecast-accuracy feedback beacon (mirrors web /api/feedback).
  /// A no-op if the backend hasn't deployed the endpoint.
  static const feedback = '$_b/feedback';

  /// Backend tile-streamer base. For flutter_map url templates, encode the fixed
  /// host+path PREFIX and append the raw `{z}/{x}/{y}…` so the placeholders survive
  /// (Spring decodes the encoded prefix back to a valid tile URL on the server).
  static const tileBase = '$_b/tiles';

  /// Wraps a map/radar tile URL so it streams through the backend's allow-listed
  /// tile proxy instead of hitting the tile host directly.
  static String tile(String url) => '$_b/tiles?url=${Uri.encodeComponent(url)}';
}
