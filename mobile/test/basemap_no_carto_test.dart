// A ratchet against the watermark.
//
// CARTO has required an API key since 2026 and answers every keyless request with an
// image stamped "API KEY REQUIRED" — at **status 200**. Nothing counts an error, nothing
// reaches a log; only the user sees the stamp tiled across the map. Measured 27.09.2026,
// `dark_nolabels` over the Atlantic (z3) and over Berlin (z6) came back byte-identical,
// 2.513 B each: one constant placeholder where the map should be.
//
// A test that FETCHES a tile would have found nothing — 200 and a valid PNG. So this one
// checks the only property that decides it: that no map in the app builds a CARTO address
// at all. The web app took the same route on 27.09.2026 (2edaa3ce, v1.35.27,
// web/src/lib/basemap-no-carto.test.ts); the app kept serving the watermark for another
// day because that change stopped at the web half.
//
// The two rules below CARTO are the traps of the replacement, both silent as well:
// Esri answers a mis-ordered `{z}/{x}/{y}` with 200 and the wrong square of the world, and
// flutter_map reads `retinaMode: true` on a template without `{r}` as *simulated* retina —
// it takes a zoom level off the layer and upscales the coarser tile.

import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/cities/domain/basemaps.dart';

/// Every Dart source file of the app, comments blanked. A rule about the addresses the app
/// BUILDS must not fire on the comment that explains the rule.
List<({String path, String code})> _sources() {
  final out = <({String path, String code})>[];
  for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
    final path = f.path.replaceAll(r'\', '/');
    if (!path.endsWith('.dart')) continue;
    final code = [
      for (final ln in f.readAsStringSync().split('\n'))
        if (ln.trimLeft().startsWith('//')) '' else ln.replaceAll(RegExp(r'\s//.*$'), ''),
    ].join('\n');
    out.add((path: path, code: code));
  }
  out.sort((a, b) => a.path.compareTo(b.path));
  return out;
}

/// Every tile template the styles can put on screen: base rasters and label rasters.
Iterable<({String style, String url})> _templates() sync* {
  for (final b in kBasemaps) {
    yield (style: b.labelKey, url: b.url);
    if (b.labels != null) yield (style: '${b.labelKey} (labels)', url: b.labels!);
  }
}

/// The hosts the app is allowed to fetch a basemap tile from. Both are key-less; both are
/// already on the backend tile streamer's allow-list (UpstreamProxyService.tileHostAllowed).
const _allowedHosts = {'server.arcgisonline.com', 'gibs.earthdata.nasa.gov'};

void main() {
  test('no file under lib/ builds a CARTO address', () {
    final hits = [
      for (final f in _sources())
        if (f.code.contains('cartocdn')) f.path,
    ];
    expect(hits, isEmpty,
        reason: 'CARTO serves a keyless tile as an "API KEY REQUIRED" stamp at status 200');
  });

  test('every style fetches its tiles from an allow-listed key-less host', () {
    expect(kBasemaps, isNotEmpty);
    for (final t in _templates()) {
      final host = Uri.parse(t.url).host;
      expect(_allowedHosts, contains(host), reason: '${t.style}: ${t.url}');
    }
  });

  test('Esri templates address the tile row before the column ({z}/{y}/{x})', () {
    // Esri does not answer a swapped template with an error: measured 27.09.2026, z3 with
    // y and x exchanged returned 200 and a different tile (2.850 B against 10.013 B), and
    // coordinates past the edge returned 200 and a blank grey square.
    for (final t in _templates()) {
      if (Uri.parse(t.url).host != 'server.arcgisonline.com') continue;
      expect(t.url, endsWith('/MapServer/tile/{z}/{y}/{x}'), reason: t.style);
    }
  });

  test('no template carries {s} or {r}, and no tile layer wires retina or subdomains', () {
    for (final t in _templates()) {
      expect(t.url, isNot(contains('{s}')), reason: '${t.style}: no provider left has subdomains');
      expect(t.url, isNot(contains('{r}')), reason: '${t.style}: no provider left serves @2x');
    }
    // The other half of the same rule: without `{r}` in the template, `retinaMode: true`
    // silently becomes RetinaMode.simulation (flutter_map 8.3, tile_layer.dart) — one zoom
    // level less on the layer, the coarser tile blown up.
    final map = _sources().firstWhere((f) => f.path.endsWith('presentation/cities_screen.dart'));
    expect(map.code, isNot(contains('retinaMode')));
    expect(map.code, isNot(contains('subdomains')));
  });

  test('every style thumbnail resolves to a real tile URL', () {
    for (final b in kBasemaps) {
      final u = basemapSwatchUrl(b, now: DateTime.utc(2026, 9, 27));
      expect(u, isNot(contains('{')), reason: '${b.labelKey}: placeholder left in $u');
      expect(Uri.parse(u).isAbsolute, isTrue, reason: b.labelKey);
      expect(_allowedHosts, contains(Uri.parse(u).host), reason: b.labelKey);
    }
    // The live style asks for yesterday's NASA pass — today's is not published yet.
    final live = kBasemaps.firstWhere((b) => b.live);
    expect(basemapSwatchUrl(live, now: DateTime.utc(2026, 1, 1)), contains('/2025-12-31/'));
  });

  test('the canvas styles stop where Esri runs out of data', () {
    // Esri advertises LODs to z23 but serves a pale "map data not yet available" tile from
    // z17 on (measured over Berlin: z16 = 8.823 B of map, z17 = 2.521 B of grey).
    expect(kCanvasMaxNativeZoom, 16);
    for (final key in ['map.styleDark', 'map.styleLight']) {
      final b = kBasemaps.firstWhere((b) => b.labelKey == key);
      expect(b.maxNativeZoom, kCanvasMaxNativeZoom, reason: key);
    }
  });
}
