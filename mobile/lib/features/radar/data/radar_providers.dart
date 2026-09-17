// Licence-safe RAIN RADAR providers — Dart mirror of web/src/lib/radar/providers.ts + timeline.ts.
//
// The former radar source's free API forbids commercial use, so the map's precipitation overlay
// shows the national weather services' composites instead, exactly like weathervio.com:
//   dwd  Deutscher Wetterdienst (CC BY 4.0)          noaa NOAA/NWS MRMS (public domain)
//   msc  ECCC MSC GeoMet (ECCC licence)              fmi  Finnish Meteorological Institute (CC BY 4.0)
// The app never talks to those services: frame lists come from the web origin's /api/radar
// (OBSERVED frames only, last ~2 h) and tiles from its validated, edge-cached WMS proxy
// /api/tiles/radar/<provider>/<time>/<z>/<x>/<y>.png, which also strips the grey no-coverage mask.
import 'dart:ui';

enum RadarProviderId { dwd, noaa, msc, fmi }

class RadarProvider {
  final RadarProviderId id;

  /// ISO 3166 codes this is THE national service for (tie-break where coverages overlap).
  final List<String> countries;

  /// Coarse box of the composite (west, south, east, north): the tile proxy rejects anything outside.
  final (double, double, double, double) bounds;

  /// Deepest zoom the proxy serves; deeper map zooms overzoom this level (1-km composites).
  final int maxZoom;

  /// Colour ramp as the tiles paint it, light → heavy.
  final List<Color> legend;
  final String legendUnit;
  final List<num> legendTicks;
  const RadarProvider({
    required this.id,
    required this.countries,
    required this.bounds,
    required this.maxZoom,
    required this.legend,
    required this.legendUnit,
    required this.legendTicks,
  });
}

/// Lowest zoom the tile proxy serves.
const radarMinZoom = 1;

const radarProviders = <RadarProviderId, RadarProvider>{
  RadarProviderId.dwd: RadarProvider(
    id: RadarProviderId.dwd,
    countries: ['DE'],
    bounds: (1.46, 45.68, 18.72, 56.22),
    maxZoom: 9,
    legend: [
      Color(0xFF33FFFF), Color(0xFF1ACC9A), Color(0xFF019934), Color(0xFF4DB31B), Color(0xFF99CC01),
      Color(0xFFCCE601), Color(0xFFFFFF01), Color(0xFFFFC401), Color(0xFFFF8901), Color(0xFFFF4501),
      Color(0xFFFE0000), Color(0xFFE5004C), Color(0xFFCC0098), Color(0xFF6600CB), Color(0xFF0000FE),
    ],
    legendUnit: 'mm/h',
    legendTicks: [0.1, 2, 15, 150],
  ),
  RadarProviderId.noaa: RadarProvider(
    id: RadarProviderId.noaa,
    countries: ['US'],
    bounds: (-130.0, 20.0, -60.0, 55.0),
    maxZoom: 9,
    legend: [
      Color(0xFF5695C1), Color(0xFF56C8B1), Color(0xFF28D64A), Color(0xFF0CA911), Color(0xFF0A710C),
      Color(0xFFFADF00), Color(0xFFFDB105), Color(0xFFDC0606), Color(0xFFA70B0B), Color(0xFFE993FD),
      Color(0xFF9A00F3),
    ],
    legendUnit: 'dBZ',
    legendTicks: [10, 30, 50, 70],
  ),
  RadarProviderId.msc: RadarProvider(
    id: RadarProviderId.msc,
    countries: ['CA'],
    bounds: (-141.0, 41.6, -52.0, 70.0),
    maxZoom: 9,
    legend: [
      Color(0xFF98CBFE), Color(0xFF069BFE), Color(0xFF00D4A5), Color(0xFF00F655), Color(0xFF00B600),
      Color(0xFF006800), Color(0xFF8AB800), Color(0xFFFEF600), Color(0xFFFEC700), Color(0xFFFE8A00),
      Color(0xFFFE2F00), Color(0xFFFE0146), Color(0xFFD814AB), Color(0xFF8A24BC), Color(0xFF4C0073),
    ],
    legendUnit: 'mm/h',
    legendTicks: [0.1, 8, 64, 200],
  ),
  RadarProviderId.fmi: RadarProvider(
    id: RadarProviderId.fmi,
    countries: ['FI'],
    bounds: (10.2, 56.75, 37.4, 71.25),
    maxZoom: 9,
    legend: [
      Color(0xFFCFF8FB), Color(0xFF6CEBF3), Color(0xFF58C797), Color(0xFF409857), Color(0xFFF1F35A),
      Color(0xFFDFC40A), Color(0xFFEB951A), Color(0xFFE85616), Color(0xFFCE0202), Color(0xFF830A46),
    ],
    legendUnit: 'mm/h',
    legendTicks: [0.1, 2.2, 25],
  ),
};

/// Source note, as the licensors prescribe it (byte-identical to the web's radarAttribution):
/// agency names stay proper names; only DWD (de), ECCC (fr) and FMI (fi) have a local wording.
String radarAttribution(RadarProviderId id, String lang) => switch (id) {
      RadarProviderId.dwd => lang == 'de' ? 'Datenbasis: Deutscher Wetterdienst' : 'Radar: Deutscher Wetterdienst (CC BY 4.0)',
      RadarProviderId.noaa => 'Radar: NOAA/NWS MRMS',
      RadarProviderId.msc => lang == 'fr'
          ? 'Source des données\u00a0: Environnement et Changement climatique Canada'
          : 'Data Source: Environment and Climate Change Canada',
      RadarProviderId.fmi => lang == 'fi' ? 'Tutka: Ilmatieteen laitos (CC BY 4.0)' : 'Radar: Finnish Meteorological Institute (CC BY 4.0)',
    };

/// Frame times travel in URLs in ISO 8601 BASIC form (20260916T2210Z / 20260916T221014Z).
String radarTimeToken(int ms) {
  final d = DateTime.fromMillisecondsSinceEpoch(ms, isUtc: true);
  String two(int v) => v.toString().padLeft(2, '0');
  final ss = d.second == 0 ? '' : two(d.second);
  return '${d.year.toString().padLeft(4, '0')}${two(d.month)}${two(d.day)}T${two(d.hour)}${two(d.minute)}${ss}Z';
}

/// One observed frame of one provider.
class RadarFrame {
  final RadarProviderId provider;

  /// epoch ms
  final int time;
  const RadarFrame(this.provider, this.time);
}

/// Radar loop: at most this many slots, this far apart (web RADAR_MAX_FRAMES / RADAR_FRAME_SPACING_MIN).
const radarMaxFrames = 13;
const radarFrameSpacingMin = 10;

class RadarSlot {
  final int time;
  final Map<RadarProviderId, RadarFrame> frames;
  const RadarSlot(this.time, this.frames);
}

/// One shared timeline over several composites (DWD/FMI every 5 min, MSC 6, MRMS ~2). Slots run
/// back from the newest observation anywhere in 10-min steps; each provider shows its newest frame
/// at or just after the slot time, and nothing when that frame is older than [staleMin] (a lagging
/// service is hidden, not frozen).
List<RadarSlot> buildRadarTimeline(
  List<List<RadarFrame>> lists, {
  int spacingMin = radarFrameSpacingMin,
  int maxSlots = radarMaxFrames,
  int staleMin = 12,
  int aheadMin = 3,
}) {
  final spacing = spacingMin * 60000;
  final stale = staleMin * 60000;
  final ahead = aheadMin * 60000;
  final sorted = [
    for (final l in lists)
      if (l.isNotEmpty) ([...l]..sort((a, b) => a.time.compareTo(b.time))),
  ];
  if (sorted.isEmpty) return const [];
  final newest = sorted.map((l) => l.last.time).reduce((a, b) => a > b ? a : b);
  final slots = <RadarSlot>[];
  for (var k = 0; k < maxSlots; k++) {
    final t = newest - k * spacing;
    final frames = <RadarProviderId, RadarFrame>{};
    for (final list in sorted) {
      RadarFrame? pick;
      for (final f in list) {
        if (f.time <= t + ahead) pick = f;
      }
      if (pick != null && t - pick.time <= stale) frames[pick.provider] = pick;
    }
    if (frames.isEmpty) break;
    slots.add(RadarSlot(t, frames));
  }
  return slots.reversed.toList();
}

/// The composite a legend/attribution should describe for a view: the one covering the view centre,
/// else the first whose box intersects the view, else null (no radar on screen → no radar legend).
RadarProviderId? radarProviderInView(
  ({double lat, double lon}) center,
  ({double west, double south, double east, double north}) view,
  RadarProviderId? Function(double lat, double lon) covering,
) {
  final atCenter = covering(center.lat, center.lon);
  if (atCenter != null) return atCenter;
  for (final p in radarProviders.values) {
    final (w, s, e, n) = p.bounds;
    if (w < view.east && e > view.west && s < view.north && n > view.south) return p.id;
  }
  return null;
}
