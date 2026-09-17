import 'dart:async';

import '../../../core/network/dio_client.dart';
import '../../../core/network/upstream.dart';
import 'radar_providers.dart';

/// Frame lists of the licence-safe national radars, read from the web origin's same-shape
/// endpoints (web/src/app/api/radar + api/tiles/[...path]). The request carries only the
/// provider id — no location, no device data.
class RadarApi {
  final DioClient client;
  RadarApi(this.client);

  /// Observed frames of one provider (newest last). Throws when the service is unavailable.
  Future<List<RadarFrame>> frames(RadarProviderId id) async {
    final data = await client.getJson(Upstream.radarFrames, query: {'provider': id.name});
    final list = data is Map ? data['frames'] : null;
    return [
      if (list is List)
        for (final f in list)
          if (f is Map && f['time'] is num && (f['time'] as num).isFinite) RadarFrame(id, (f['time'] as num).toInt()),
    ];
  }

  /// All providers at once, merged into one shared timeline. One failing service only drops its
  /// own composite; an empty result means no service answered.
  Future<List<RadarSlot>> timeline() async {
    final lists = await Future.wait([
      for (final id in RadarProviderId.values) frames(id).catchError((Object _) => const <RadarFrame>[]),
    ]);
    return buildRadarTimeline(lists);
  }

  /// flutter_map tile template for one frame on the web origin's validated WMS proxy.
  static String tileTemplate(RadarFrame f) =>
      '${Upstream.radarTiles}/${f.provider.name}/${radarTimeToken(f.time)}/{z}/{x}/{y}.png';
}
