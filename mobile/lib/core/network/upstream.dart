import '../config/app_config.dart';
import 'weathervio_api.dart';

/// Backend passthrough URLs. The mobile app routes EVERY provider fetch through the
/// WEATHERVIO backend (never a weather/geocode provider directly), mirroring the web app's
/// `OM` gating in web/src/app/api/_upstream.ts. Derived from [WeathervioApi.base]
/// (AppConfig.weatherApiBase — the VPS `api` container behind the nginx edge, or a
/// WEATHERVIO_ORIGIN / WEATHERVIO_API override).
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
  static const flood = '$_b/om/flood'; // GloFAS river discharge

  // Other keyless providers — /ext/*.
  static const revgeo = '$_b/ext/revgeo';

  /// Per-place forecast-accuracy feedback — the SAME community tally the web app
  /// writes, so a phone vote and a browser vote land in one score. It lives on the
  /// Next origin (`/api/feedback`), NOT under `/api/v1`: the edge deliberately 404s
  /// `/api/v1/(places|push|seo|stats|vitals|feedback)` so those Spring-internal
  /// surfaces are unreachable from outside the compose network (deploy/nginx.conf).
  static const feedback = '${AppConfig.webBase}/api/feedback';

  /// Licence-safe rain radar (DWD, NOAA/NWS MRMS, ECCC/MSC, FMI) — served by the Next origin
  /// exactly as on weathervio.com: `/api/radar?provider=` lists the OBSERVED frames, tiles stream
  /// through its validated WMS proxy (web/src/lib/radar). No third-party radar host is contacted.
  static const radarFrames = '${AppConfig.webBase}/api/radar';
  static const radarTiles = '${AppConfig.webBase}/api/tiles/radar';

  /// Backend tile-streamer base. For flutter_map url templates, encode the fixed
  /// host+path PREFIX and append the raw `{z}/{x}/{y}…` so the placeholders survive
  /// (Spring decodes the encoded prefix back to a valid tile URL on the server).
  static const tileBase = '$_b/tiles';

  /// Wraps a map/radar tile URL so it streams through the backend's allow-listed
  /// tile proxy instead of hitting the tile host directly.
  static String tile(String url) => '$_b/tiles?url=${Uri.encodeComponent(url)}';
}
