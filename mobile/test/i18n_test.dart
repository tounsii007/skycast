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

    test(
      'ja/zh/ko/vi are supported and carry real (non-English) translations',
      () {
        for (final code in ['ja', 'zh', 'ko', 'vi']) {
          expect(AppLocalizations.supportedCodes, contains(code));
          expect(AppLocalizations.languageNames[code], isNotNull);
          expect(AppLocalizations.languageCountry[code], isNotNull);
          final l = AppLocalizations(code);
          // A reused-from-web key should resolve to a localized value, not the English one.
          final home = l.t('nav.home');
          expect(home, isNotEmpty);
          expect(home, isNot('nav.home'));
          expect(
            home,
            isNot('Home'),
            reason: '$code nav.home should be translated',
          );
        }
      },
    );

    test(
      'Arabic covers the complete app-chrome expansion without English fallback',
      () {
        const keys = [
          'nowcast.title',
          'nowcast.sub',
          'nowcast.rainStartsIn',
          'nowcast.rainStopsIn',
          'nowcast.rainingContinues',
          'nowcast.dryNoRain',
          'fb.question',
          'fb.accurate',
          'fb.off',
          'fb.thanks',
          'fb.yourAccuracy',
          'fb.help',
          'title.compare',
          'sub.compare',
          'cmp.temp',
          'cmp.feels',
          'cmp.sun',
          'cmp.wind',
          'cmp.humidity',
          'cmp.uv',
          'cmp.pickA',
          'cmp.pickB',
          'cmp.vs',
          'cmp.nicerA',
          'cmp.nicerB',
          'cmp.swap',
          'center.compare',
          'nexthours.title',
          'part.morning',
          'part.afternoon',
          'part.evening',
          'title.hourlyDetail',
          'hourly.export',
          'hourly.exported',
          'pro.garden',
          'garden.water',
          'garden.frost',
          'garden.mow',
          'garden.sow',
          'garden.fungus',
          'sec.hazards',
          'hz.wind',
          'hz.flood',
          'hz.lightning',
          'hz.hail',
          'hz.heat',
          'hz.cold',
          'hz.low',
          'hz.moderate',
          'hz.high',
          'pro.grpEnergy',
          'pro.grpHazards',
          'pro.grpGarden',
          'pro.grpSky',
          'pro.grpMarine',
          'sec.stormMotion',
          'storm.calm',
          'sun.riseIn',
          'sun.setIn',
          'lr.outlook',
          'lr.wettestAround',
          'lr.noWet',
        ];
        const ar = AppLocalizations('ar');
        const en = AppLocalizations('en');
        Set<String> placeholders(String value) => RegExp(
          r'\{\w+\}',
        ).allMatches(value).map((match) => match.group(0)!).toSet();
        for (final key in keys) {
          expect(ar.t(key), isNot(key), reason: '$key must resolve');
          expect(
            ar.t(key),
            isNot(en.t(key)),
            reason: '$key must not fall back to English',
          );
          expect(
            placeholders(ar.t(key)),
            placeholders(en.t(key)),
            reason: '$key must preserve its placeholders',
          );
        }
      },
    );
  });
}
