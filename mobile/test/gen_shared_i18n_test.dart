// Generator for the shared canonical weather-domain i18n (see shared/README.md).
//
// Emits shared/i18n/*.json directly from the mobile app's own localization
// functions, so the canonical can never disagree with mobile by construction.
// The web app consumes the same JSON; drift tests on both sides keep them locked.
//
// SKIPPED in normal runs so CI never rewrites tracked files. Regenerate with:
//   flutter test --dart-define=WEATHERVIO_GEN=true test/gen_shared_i18n_test.dart
// then commit the updated shared/i18n/*.json.

import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/core/utils/weather_codes.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_i18n.dart';

const _langs = <String>[
  'en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ru', 'uk', 'ro', 'el',
  'cs', 'sk', 'hu', 'sv', 'da', 'fi', 'nb', 'bg', 'hr', 'sl', 'lt', 'lv',
  'et', 'ca', 'is', 'tr', 'ar',
];
const _uvReps = <double>[1, 4, 6, 9, 12];
const _aqiReps = <double>[25, 75, 125, 175, 250, 400];

// The WMO weather-interpretation codes Open-Meteo emits (keys of the code→kind
// table in weather_codes.dart).
const _wmoCodes = <int>[
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77,
  80, 81, 82, 85, 86, 95, 96, 99,
];

void main() {
  const enabled = bool.fromEnvironment('WEATHERVIO_GEN');

  test(
    'regenerate shared/i18n canonical from mobile data',
    () {
      const enc = JsonEncoder.withIndent('  ');
      Directory('../shared/i18n').createSync(recursive: true);

      final conditions = <String, Map<String, String>>{
        for (final l in _langs)
          l: {
            for (final k in WeatherKind.values) k.name: localizedCondition(k, l),
          },
      };
      File('../shared/i18n/conditions.json')
          .writeAsStringSync('${enc.convert(conditions)}\n');

      final uv = <String, dynamic>{
        'thresholds': [2, 5, 7, 10],
        'labels': {
          for (final l in _langs)
            l: [for (final v in _uvReps) localizedUvBand(v, l)],
        },
      };
      File('../shared/i18n/uv-bands.json').writeAsStringSync('${enc.convert(uv)}\n');

      final aqi = <String, dynamic>{
        'thresholds': [50, 100, 150, 200, 300],
        'labels': {
          for (final l in _langs)
            l: [for (final v in _aqiReps) localizedAqiBand(v, l)],
        },
      };
      File('../shared/i18n/aqi-bands.json')
          .writeAsStringSync('${enc.convert(aqi)}\n');

      // Copilot prose phrase templates — the largest remaining drift surface.
      final phrases = <String, Map<String, String>>{
        for (final l in _langs)
          l: {
            for (final k in CopilotL10n.phraseKeys) k: CopilotL10n(l).p(k),
          },
      };
      File('../shared/i18n/copilot-phrases.json')
          .writeAsStringSync('${enc.convert(phrases)}\n');

      // Pollen-level labels (copilot allergy prose).
      final pollen = <String, Map<String, String>>{
        for (final l in _langs)
          l: {
            for (final k in CopilotL10n.pollenKeys)
              k: CopilotL10n(l).pollenLevel(k),
          },
      };
      File('../shared/i18n/pollen-levels.json')
          .writeAsStringSync('${enc.convert(pollen)}\n');

      // WMO weather code → kind / English label / short label.
      final wmo = <String, Map<String, String>>{
        for (final c in _wmoCodes)
          '$c': {
            'kind': weatherInfo(c).kind.name,
            'label': weatherInfo(c).label,
            'short': weatherInfo(c).short,
          },
      };
      File('../shared/i18n/wmo-codes.json')
          .writeAsStringSync('${enc.convert(wmo)}\n');
    },
    skip: enabled
        ? false
        : 'manual generator — run with --dart-define=WEATHERVIO_GEN=true',
  );
}
