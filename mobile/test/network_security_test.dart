import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/weathervio_api.dart';

void main() {
  group('cleartextBaseInRelease', () {
    test('flags an http:// base in a release build', () {
      expect(cleartextBaseInRelease('http://localhost:8080/api/v1', release: true), isTrue);
      expect(cleartextBaseInRelease('http://api.example.com/v1', release: true), isTrue);
    });
    test('permits http:// in debug/profile (local dev)', () {
      expect(cleartextBaseInRelease('http://localhost:8080/api/v1', release: false), isFalse);
    });
    test('https:// is always fine', () {
      expect(cleartextBaseInRelease('https://api.example.com/v1', release: true), isFalse);
      expect(cleartextBaseInRelease('https://api.example.com/v1', release: false), isFalse);
    });
  });
}
