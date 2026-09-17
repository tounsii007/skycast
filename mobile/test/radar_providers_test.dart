import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/radar/data/radar_api.dart';
import 'package:weathervio_mobile/features/radar/data/radar_coverage.dart';
import 'package:weathervio_mobile/features/radar/data/radar_providers.dart';

/// Mirrors web/src/lib/radar/{coverage,timeline,providers}.test.ts so the app's precipitation
/// overlay agrees with weathervio.com on coverage, frame loop and source notes.
void main() {
  group('radarProviderFor (same cases as the web coverage test)', () {
    const cases = <(String, double, double, String, RadarProviderId?)>[
      ('Berlin', 52.52, 13.405, 'DE', RadarProviderId.dwd),
      ('Munich', 48.137, 11.575, 'DE', RadarProviderId.dwd),
      ('Hamburg', 53.551, 9.994, 'DE', RadarProviderId.dwd),
      ('Chicago', 41.878, -87.63, 'US', RadarProviderId.noaa),
      ('New York', 40.713, -74.006, 'US', RadarProviderId.noaa),
      ('Miami', 25.762, -80.192, 'US', RadarProviderId.noaa),
      ('Seattle', 47.606, -122.332, 'US', RadarProviderId.noaa),
      ('Toronto', 43.651, -79.383, 'CA', RadarProviderId.msc),
      ('Montreal', 45.502, -73.567, 'CA', RadarProviderId.msc),
      ('Vancouver', 49.283, -123.121, 'CA', RadarProviderId.msc),
      ('Helsinki', 60.17, 24.938, 'FI', RadarProviderId.fmi),
      ('Tampere', 61.498, 23.761, 'FI', RadarProviderId.fmi),
      ('Paris', 48.857, 2.352, 'FR', null),
      ('London', 51.507, -0.128, 'GB', null),
      ('Istanbul', 41.008, 28.978, 'TR', null),
      ('Dubai', 25.205, 55.271, 'AE', null),
      ('Tokyo', 35.676, 139.65, 'JP', null),
      ('Anchorage', 61.218, -149.9, 'US', null),
      ('Honolulu', 21.307, -157.858, 'US', null),
      ('Mexico City', 19.433, -99.133, 'MX', null),
      ('Tijuana', 32.515, -117.038, 'MX', null),
      ('Iqaluit', 63.749, -68.522, 'CA', null),
      ('Stockholm', 59.329, 18.069, 'SE', null),
    ];
    for (final (name, lat, lon, cc, want) in cases) {
      test('$name → ${want?.name ?? 'none'}', () => expect(radarProviderFor(lat, lon, cc), want));
    }
    test('works without a country hint away from shared borders', () {
      expect(radarProviderFor(52.52, 13.405), RadarProviderId.dwd);
      expect(radarProviderFor(43.651, -79.383), RadarProviderId.msc);
      expect(radarProviderFor(48.857, 2.352), isNull);
    });
    test('breaks overlaps toward the national service (border twins)', () {
      expect(radarProviderFor(42.301, -83.036, 'CA'), RadarProviderId.msc);
      expect(radarProviderFor(42.331, -83.046, 'US'), RadarProviderId.noaa);
    });
    test('never grants radar for bad coordinates', () {
      expect(radarProviderFor(double.nan, 13.4, 'DE'), isNull);
      expect(radarProviderFor(95, 13.4, 'DE'), isNull);
    });
  });

  test('generated coverage grids match the web registry row for row', () {
    final web = File('../web/src/lib/radar/coverage-data.ts');
    if (!web.existsSync()) return; // standalone mobile checkout
    final webRows = RegExp(r'^\s+"([\d,-]*)",\r?$', multiLine: true).allMatches(web.readAsStringSync()).map((m) => m[1]).toList();
    final dart = File('lib/features/radar/data/radar_coverage_data.dart').readAsStringSync();
    final dartRows = RegExp(r"^\s+'([\d,-]*)',\r?$", multiLine: true).allMatches(dart).map((m) => m[1]).toList();
    expect(dartRows, webRows, reason: 'run node tool/gen_radar_coverage.mjs');
  });

  group('buildRadarTimeline', () {
    final t0 = DateTime.utc(2026, 9, 16, 22, 10).millisecondsSinceEpoch;
    List<RadarFrame> series(RadarProviderId p, int stepMin, int count, [int endOffsetMin = 0]) => [
          for (var i = 0; i < count; i++) RadarFrame(p, t0 + endOffsetMin * 60000 - (count - 1 - i) * stepMin * 60000),
        ];

    test('steps back from the newest observation in 10-min slots, at most 13', () {
      final slots = buildRadarTimeline([series(RadarProviderId.dwd, 5, 30), series(RadarProviderId.msc, 6, 25, 2)]);
      expect(slots, hasLength(13));
      expect(slots.last.time, t0 + 2 * 60000);
      for (var i = 1; i < slots.length; i++) {
        expect(slots[i].time - slots[i - 1].time, 600000);
      }
      expect(slots.last.frames[RadarProviderId.dwd]!.time, t0);
      expect(slots.last.frames[RadarProviderId.msc]!.time, t0 + 2 * 60000);
    });
    test('hides a provider whose newest frame is stale for a slot', () {
      final slots = buildRadarTimeline([series(RadarProviderId.noaa, 2, 60), series(RadarProviderId.fmi, 5, 10, -40)]);
      expect(slots.last.frames[RadarProviderId.noaa], isNotNull);
      expect(slots.last.frames[RadarProviderId.fmi], isNull);
    });
    test('is empty without frames', () {
      expect(buildRadarTimeline([]), isEmpty);
      expect(buildRadarTimeline([[], []]), isEmpty);
    });
  });

  test('legend provider: centre coverage, then any box in view, else none', () {
    RadarProviderId? cov(double lat, double lon) => lat > 50 && lon > 10 && lon < 15 ? RadarProviderId.dwd : null;
    expect(radarProviderInView((lat: 52.5, lon: 13.4), (west: 5.0, south: 45.0, east: 20.0, north: 56.0), cov), RadarProviderId.dwd);
    expect(radarProviderInView((lat: 48.8, lon: 2.3), (west: -2.0, south: 45.0, east: 8.0, north: 52.0), cov), RadarProviderId.dwd);
    expect(radarProviderInView((lat: 35.7, lon: 139.7), (west: 130.0, south: 30.0, east: 145.0, north: 40.0), cov), isNull);
  });

  test('time tokens and tile templates match the web tile proxy path', () {
    final ms = DateTime.utc(2026, 9, 16, 22, 10).millisecondsSinceEpoch;
    expect(radarTimeToken(ms), '20260916T2210Z');
    expect(radarTimeToken(ms + 14000), '20260916T221014Z');
    expect(RadarApi.tileTemplate(RadarFrame(RadarProviderId.dwd, ms)), endsWith('/api/tiles/radar/dwd/20260916T2210Z/{z}/{x}/{y}.png'));
    expect(RadarApi.tileTemplate(RadarFrame(RadarProviderId.dwd, ms)), isNot(contains('/api/v1/')));
  });

  test('source notes follow the licensors (same strings as the web)', () {
    expect(radarAttribution(RadarProviderId.dwd, 'de'), 'Datenbasis: Deutscher Wetterdienst');
    expect(radarAttribution(RadarProviderId.dwd, 'en'), 'Radar: Deutscher Wetterdienst (CC BY 4.0)');
    expect(radarAttribution(RadarProviderId.msc, 'fr'), startsWith('Source des donn'));
    expect(radarAttribution(RadarProviderId.fmi, 'fi'), 'Tutka: Ilmatieteen laitos (CC BY 4.0)');
    expect(radarAttribution(RadarProviderId.noaa, 'ja'), 'Radar: NOAA/NWS MRMS');
  });

  test('no non-commercial radar source is left in the app', () {
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>().where((f) => f.path.endsWith('.dart'))) {
      expect(f.readAsStringSync().toLowerCase(), isNot(contains('rain' 'viewer')), reason: f.path);
    }
  });
}
