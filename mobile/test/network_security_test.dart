import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/config/app_config.dart';
import 'package:weathervio_mobile/core/network/upstream.dart';
import 'package:weathervio_mobile/core/network/warnings_api.dart';
import 'package:weathervio_mobile/core/network/weathervio_api.dart';

void main() {
  group('cleartextBaseInRelease', () {
    test('flags an http:// base in a release build', () {
      expect(
        cleartextBaseInRelease('http://localhost:8080/api/v1', release: true),
        isTrue,
      );
      expect(
        cleartextBaseInRelease('http://api.example.com/v1', release: true),
        isTrue,
      );
    });
    test('permits http:// in debug/profile (local dev)', () {
      expect(
        cleartextBaseInRelease('http://localhost:8080/api/v1', release: false),
        isFalse,
      );
    });
    test('https:// is always fine', () {
      expect(
        cleartextBaseInRelease('https://api.example.com/v1', release: true),
        isFalse,
      );
      expect(
        cleartextBaseInRelease('https://api.example.com/v1', release: false),
        isFalse,
      );
    });
  });

  group('AppConfig.insecureEndpoints', () {
    test('names every cleartext endpoint in a release build', () {
      expect(
        AppConfig.insecureEndpoints(
          const ['https://ok.example/api/v1', 'http://bad.example', 'http://also.bad'],
          release: true,
        ),
        ['http://bad.example', 'http://also.bad'],
      );
    });
    test('permits anything outside release (local stack, emulator loopback)', () {
      expect(
        AppConfig.insecureEndpoints(const ['http://10.0.2.2:3000'], release: false),
        isEmpty,
      );
    });
    test('an unparseable or schemeless value is not mistaken for cleartext', () {
      expect(
        AppConfig.insecureEndpoints(const ['', 'weathervio.com/api/v1'], release: true),
        isEmpty,
      );
    });
  });

  group('shipped configuration', () {
    test('the default build targets the deployed stack over HTTPS', () {
      // The defaults are what a `flutter build` with no --dart-define ships, so they
      // must be release-safe on their own: an http:// default would either be blocked
      // by the Android network-security config at runtime or, worse, silently send
      // location data in the clear on a platform that does not enforce it.
      expect(AppConfig.origin, startsWith('https://'));
      expect(AppConfig.weatherApiBase, startsWith('https://'));
      expect(AppConfig.webBase, startsWith('https://'));
      expect(() => AppConfig.enforceSecureTransport(release: true), returnsNormally);
      expect(() => AppConfig.enforceSecureTransport(release: false), returnsNormally);
    });

    test('every configured endpoint is derived from the one origin', () {
      for (final endpoint in AppConfig.configuredEndpoints) {
        expect(endpoint, startsWith(AppConfig.origin),
            reason: '$endpoint escapes the configured origin');
      }
    });

    test('provider traffic is routed through the backend, never a provider directly', () {
      for (final url in [Upstream.forecast, Upstream.airQuality, Upstream.geocoding,
                         Upstream.marine, Upstream.archive, Upstream.ensemble,
                         Upstream.revgeo, Upstream.tileBase]) {
        expect(url, startsWith(WeathervioApi.base),
            reason: '$url bypasses the backend passthrough');
      }
      expect(Upstream.tile('https://tiles.example/0/0/0.png'),
          startsWith('${WeathervioApi.base}/tiles'));
    });

    test('the feedback beacon targets the web origin, not the edge-blocked /api/v1', () {
      // deploy/nginx.conf answers 404 for /api/v1/(places|push|seo|stats|vitals|feedback)
      // — those are Spring-internal. The community tally lives on the Next origin.
      expect(Upstream.feedback, '${WarningsApi.webBase}/api/feedback');
      expect(Upstream.feedback, isNot(contains('/api/v1/')));
    });

    test('rain radar comes from the licence-safe proxy on the web origin, never a radar host', () {
      // web/src/lib/radar: DWD, NOAA/NWS MRMS, ECCC/MSC, FMI — frame list + validated tile proxy.
      expect(Upstream.radarFrames, '${WarningsApi.webBase}/api/radar');
      expect(Upstream.radarTiles, '${WarningsApi.webBase}/api/tiles/radar');
    });
  });
}
