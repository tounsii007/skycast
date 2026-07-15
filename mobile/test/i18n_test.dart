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

    test('ja/zh/ko/vi are supported and carry real (non-English) translations', () {
      for (final code in ['ja', 'zh', 'ko', 'vi']) {
        expect(AppLocalizations.supportedCodes, contains(code));
        expect(AppLocalizations.languageNames[code], isNotNull);
        expect(AppLocalizations.languageCountry[code], isNotNull);
        final l = AppLocalizations(code);
        // A reused-from-web key should resolve to a localized value, not the English one.
        final home = l.t('nav.home');
        expect(home, isNotEmpty);
        expect(home, isNot('nav.home'));
        expect(home, isNot('Home'), reason: '$code nav.home should be translated');
      }
    });
  });
}
