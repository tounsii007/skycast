import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/flag.dart';

void main() {
  group('flagEmoji', () {
    test('maps ISO codes to regional-indicator flags', () {
      expect(flagEmoji('DE'), '🇩🇪');
      expect(flagEmoji('US'), '🇺🇸');
      expect(flagEmoji('FR'), '🇫🇷');
    });
    test('is case-insensitive', () {
      expect(flagEmoji('de'), flagEmoji('DE'));
    });
    test('falls back to a white flag for invalid codes', () {
      expect(flagEmoji(''), '🏳️');
      expect(flagEmoji('X'), '🏳️');
      expect(flagEmoji('USA'), '🏳️');
    });
  });

  group('placeType', () {
    test('classifies GeoNames feature codes', () {
      expect(placeType('PPLC'), 'Capital');
      expect(placeType('PPLA'), 'City');
      expect(placeType('PPLA2'), 'City');
      expect(placeType('PPL'), 'Town');
      expect(placeType('PPLX'), 'District');
      expect(placeType('PPLG'), 'Village');
    });
    test('defaults to Place for null / unknown', () {
      expect(placeType(null), 'Place');
      expect(placeType('XXX'), 'Place');
    });
  });
}
