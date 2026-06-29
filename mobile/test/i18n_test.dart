import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';

void main() {
  group('AppLocalizations.t', () {
    test('resolves a generated key (en)', () {
      const l = AppLocalizations('en');
      expect(l.t('map.layerTemp'), 'Temperature');
    });
    test('resolves a localized key (de) — non-empty and translated', () {
      const l = AppLocalizations('de');
      final v = l.t('map.layerTemp');
      expect(v, isNotEmpty);
      expect(v, isNot('map.layerTemp'));
    });
    test('falls back to English for a locale missing the key', () {
      const l = AppLocalizations('xx'); // unknown locale
      expect(l.t('map.layerTemp'), 'Temperature');
    });
    test('returns the key itself when unknown everywhere', () {
      const l = AppLocalizations('en');
      expect(l.t('__does_not_exist__'), '__does_not_exist__');
    });
    test('the new sort.* keys are present for en', () {
      const l = AppLocalizations('en');
      expect(l.t('sort.comfort'), 'Comfort');
      expect(l.t('sort.clear'), 'Sunniest');
    });
  });
}
