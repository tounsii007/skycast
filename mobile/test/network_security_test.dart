import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/weathervio_api.dart';
import 'package:weathervio_mobile/core/config/app_config.dart';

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

  test('release transport policy is callable and debug remains unrestricted', () {
    // Build-time defaults are intentionally local HTTP for developer convenience.
    // The same configuration must therefore be accepted only outside release mode.
    expect(
      () => AppConfig.enforceSecureTransport(release: false),
      returnsNormally,
    );
    expect(
      () => AppConfig.enforceSecureTransport(release: true),
      throwsStateError,
    );
  });
}
