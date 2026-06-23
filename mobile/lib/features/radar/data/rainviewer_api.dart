import '../../../core/network/dio_client.dart';
import '../../../core/network/upstream.dart';

class RadarFrame {
  final int time;
  final String path;
  final bool nowcast;
  const RadarFrame(this.time, this.path, this.nowcast);
}

class RainViewerData {
  final String host;
  final List<RadarFrame> radar;
  final List<RadarFrame> satellite;
  const RainViewerData(this.host, this.radar, this.satellite);
}

class RainViewerApi {
  final DioClient client;
  RainViewerApi(this.client);

  Future<RainViewerData> fetch() async {
    final data = await client.getJson(Upstream.radarIndex);
    final host = data['host'] ?? 'https://tilecache.rainviewer.com';
    final radar = <RadarFrame>[];
    for (final f in (data['radar']?['past'] as List? ?? [])) {
      radar.add(RadarFrame(f['time'], f['path'], false));
    }
    for (final f in (data['radar']?['nowcast'] as List? ?? [])) {
      radar.add(RadarFrame(f['time'], f['path'], true));
    }
    final sat = <RadarFrame>[];
    for (final f in (data['satellite']?['infrared'] as List? ?? [])) {
      sat.add(RadarFrame(f['time'], f['path'], false));
    }
    return RainViewerData(host, radar, sat);
  }

  // Tiles stream through the backend's allow-listed proxy: encode the host+path
  // prefix, keep {z}/{x}/{y} raw for flutter_map (the server decodes it back).
  static String radarTile(String host, String path) =>
      '${Upstream.tileBase}?url=${Uri.encodeComponent('$host$path/256/')}{z}/{x}/{y}/4/1_1.png';
  static String satelliteTile(String host, String path) =>
      '${Upstream.tileBase}?url=${Uri.encodeComponent('$host$path/256/')}{z}/{x}/{y}/0/0_0.png';
}
