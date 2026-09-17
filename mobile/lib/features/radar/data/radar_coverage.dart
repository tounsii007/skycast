// Which licence-safe radar (if any) covers a point — Dart mirror of web/src/lib/radar/coverage.ts.
//
// Coverage is NOT the providers' bounding boxes: DWD's box reaches Paris and FMI's reaches
// Stockholm, where those composites show nothing but a grey mask. The grids in
// radar_coverage_data.dart are generated from the web registry (each service's own coverage mask,
// eroded by one cell); NOAA MRMS covers the contiguous US outline.
import 'radar_coverage_data.dart';
import 'radar_providers.dart';

class CoverageGrid {
  final double west;
  final double south;
  final double step;
  final int cols;

  /// South → north; each "from-to" run of covered columns, comma-separated.
  final List<String> rows;
  const CoverageGrid({required this.west, required this.south, required this.step, required this.cols, required this.rows});
}

bool gridCovers(CoverageGrid g, double lat, double lon) {
  if (!lat.isFinite || !lon.isFinite) return false;
  final col = ((lon - g.west) / g.step + 1e-9).floor();
  final row = ((lat - g.south) / g.step + 1e-9).floor();
  if (row < 0 || row >= g.rows.length || col < 0 || col >= g.cols) return false;
  final line = g.rows[row];
  if (line.isEmpty) return false;
  for (final run in line.split(',')) {
    final dash = run.indexOf('-');
    final a = int.parse(run.substring(0, dash));
    final b = int.parse(run.substring(dash + 1));
    if (col >= a && col <= b) return true;
  }
  return false;
}

/// Ray-casting point-in-polygon over (lon, lat) vertices.
bool pointInPolygon(List<(double, double)> poly, double lon, double lat) {
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    final (xi, yi) = poly[i];
    final (xj, yj) = poly[j];
    if ((yi > lat) != (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

bool _covers(RadarProviderId id, double lat, double lon) => switch (id) {
      RadarProviderId.dwd => gridCovers(dwdCoverage, lat, lon),
      RadarProviderId.fmi => gridCovers(fmiCoverage, lat, lon),
      RadarProviderId.noaa => lat.isFinite && lon.isFinite && pointInPolygon(conusOutline, lon, lat),
      RadarProviderId.msc => gridCovers(mscCoverage, lat, lon),
    };

/// Order for a point without a country hint (national services first where they overlap).
const _order = [RadarProviderId.dwd, RadarProviderId.fmi, RadarProviderId.noaa, RadarProviderId.msc];

/// The radar for a point, or null. [countryCode] breaks ties toward the national service
/// (Windsor, CA → msc; Detroit, US → noaa) but never grants radar outside real coverage.
RadarProviderId? radarProviderFor(double lat, double lon, [String? countryCode]) {
  final covering = [for (final id in _order) if (_covers(id, lat, lon)) id];
  if (covering.isEmpty) return null;
  final cc = countryCode?.toUpperCase();
  if (cc != null) {
    for (final id in covering) {
      if (radarProviders[id]!.countries.contains(cc)) return id;
    }
  }
  return covering.first;
}
