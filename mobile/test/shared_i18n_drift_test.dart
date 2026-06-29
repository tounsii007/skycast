// Drift guard: the mobile app's shared data must stay byte-identical to the
// canonical in shared/i18n/*.json (which the web app also consumes). Covers:
//   conditions / uv-bands / aqi-bands  (UI display labels)
//   copilot-phrases / pollen-levels    (copilot prose)
//   wmo-codes                          (WMO code → kind / label / short)
//
// It is impossible to change any of these in mobile source without either
// regenerating the canonical (gen_shared_i18n_test.dart) or this test going red.
// Combined with the web-side guard, the two codebases can't silently drift.
//
// The whole group SKIPS unless all canonical files are present, so a missing or
// partial canonical never reddens CI — enforcement kicks in where it's complete.

import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/core/utils/weather_codes.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_i18n.dart';

const _uvReps = <double>[1, 4, 6, 9, 12];
const _aqiReps = <double>[25, 75, 125, 175, 250, 400];

const _files = <String>[
  'conditions.json', 'uv-bands.json', 'aqi-bands.json',
  'copilot-phrases.json', 'pollen-levels.json', 'wmo-codes.json',
];

final bool _present =
    _files.every((f) => File('../shared/i18n/$f').existsSync());

Map<String, dynamic> _read(String name) =>
    jsonDecode(File('../shared/i18n/$name').readAsStringSync())
        as Map<String, dynamic>;

void main() {
  group(
    'shared/i18n canonical ↔ mobile (drift guard)',
    () {
      test('conditions.json matches localizedCondition for every lang × kind',
          () {
        final json = _read('conditions.json');
        expect(json, isNotEmpty);
        for (final entry in json.entries) {
          final kinds = entry.value as Map<String, dynamic>;
          for (final k in WeatherKind.values) {
            expect(kinds[k.name], localizedCondition(k, entry.key),
                reason: 'condition drift at ${entry.key}/${k.name}');
          }
        }
      });

      test('uv-bands.json matches localizedUvBand for every lang × band', () {
        final labels = _read('uv-bands.json')['labels'] as Map<String, dynamic>;
        expect(labels, isNotEmpty);
        for (final entry in labels.entries) {
          final arr = (entry.value as List).cast<String>();
          for (var i = 0; i < _uvReps.length; i++) {
            expect(arr[i], localizedUvBand(_uvReps[i], entry.key),
                reason: 'UV drift at ${entry.key}[$i]');
          }
        }
      });

      test('aqi-bands.json matches localizedAqiBand for every lang × band', () {
        final labels = _read('aqi-bands.json')['labels'] as Map<String, dynamic>;
        expect(labels, isNotEmpty);
        for (final entry in labels.entries) {
          final arr = (entry.value as List).cast<String>();
          for (var i = 0; i < _aqiReps.length; i++) {
            expect(arr[i], localizedAqiBand(_aqiReps[i], entry.key),
                reason: 'AQI drift at ${entry.key}[$i]');
          }
        }
      });

      test('copilot-phrases.json matches CopilotL10n.p for every lang × key',
          () {
        final json = _read('copilot-phrases.json');
        expect(json, isNotEmpty);
        for (final entry in json.entries) {
          final l10n = CopilotL10n(entry.key);
          final keys = entry.value as Map<String, dynamic>;
          for (final k in keys.keys) {
            expect(l10n.p(k), keys[k],
                reason: 'phrase drift at ${entry.key}/$k');
          }
        }
      });

      test('pollen-levels.json matches CopilotL10n.pollenLevel', () {
        final json = _read('pollen-levels.json');
        expect(json, isNotEmpty);
        for (final entry in json.entries) {
          final l10n = CopilotL10n(entry.key);
          final keys = entry.value as Map<String, dynamic>;
          for (final k in keys.keys) {
            expect(l10n.pollenLevel(k), keys[k],
                reason: 'pollen drift at ${entry.key}/$k');
          }
        }
      });

      test('wmo-codes.json matches weatherInfo for every code', () {
        final json = _read('wmo-codes.json');
        expect(json, isNotEmpty);
        for (final entry in json.entries) {
          final info = weatherInfo(int.parse(entry.key));
          final m = entry.value as Map<String, dynamic>;
          expect(info.kind.name, m['kind'], reason: 'kind drift at ${entry.key}');
          expect(info.label, m['label'], reason: 'label drift at ${entry.key}');
          expect(info.short, m['short'], reason: 'short drift at ${entry.key}');
        }
      });
    },
    skip: _present
        ? false
        : 'shared/i18n canonical incomplete — run gen_shared_i18n_test.dart '
            'with --dart-define=WEATHERVIO_GEN=true',
  );
}
