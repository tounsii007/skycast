import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:latlong2/latlong.dart';
import 'package:weathervio_mobile/features/cities/presentation/wind_particle_layer.dart';

class _Tiles extends TileProvider {
  int requests = 0;
  final image = MemoryImage(base64Decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='));
  @override
  ImageProvider getImage(TileCoordinates coordinates, TileLayer options) {
    requests++;
    return image;
  }
}

void main() {
  testWidgets('real map tiles, panning, wind motion and reduced-motion lifecycle', (tester) async {
    final tiles = _Tiles();
    final camera = MapController();
    Widget app({bool reduceMotion = false, bool enabled = true}) => MaterialApp(home:
      MediaQuery(data: MediaQueryData(disableAnimations: reduceMotion), child:
        TickerMode(enabled: enabled, child: SizedBox(width: 390, height: 700, child: FlutterMap(
          mapController: camera,
          options: const MapOptions(initialCenter: LatLng(52.52, 13.4), initialZoom: 5),
          children: [
            TileLayer(urlTemplate: 'https://fixture.invalid/{z}/{x}/{y}.png', tileProvider: tiles, tileDisplay: const TileDisplay.instantaneous()),
            const WindParticleLayer(samples: [(lat: 52.52, lon: 13.4, speed: 20, direction: 270)]),
          ],
        )))));
    await tester.pumpWidget(app());
    await tester.pump(const Duration(milliseconds: 100));
    expect(tiles.requests, greaterThan(0));
    camera.move(const LatLng(53, 14), 6);
    await tester.pump(const Duration(milliseconds: 100));
    expect(camera.camera.center.latitude, closeTo(53, .001));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(app(reduceMotion: true));
    await tester.pumpAndSettle();
    expect(tester.binding.transientCallbackCount, 0);
    await tester.pumpWidget(app(enabled: false));
    await tester.pumpAndSettle();
    expect(tester.binding.transientCallbackCount, 0);
    await tester.pumpWidget(const SizedBox.shrink());
    expect(tester.takeException(), isNull);
  });
}
