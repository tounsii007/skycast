// The wind rose, guarded. Ported from web/src/lib/compass-rose.guard.test.ts.
//
// Every rule here exists because something in this class of table went wrong somewhere:
// a national observatory shipped a mixed-script rose on its own page; two neighbouring
// Baltic languages use the same letter for opposite directions; a proposed Latvian set
// was pairwise distinct and still semantically wrong. A guard cannot catch that last
// one — only a reader can, which is why compass.dart records the argument per language
// rather than just the letters.

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/utils/compass.dart';

/// The Unicode block a token is written in. A rose must not mix two.
String _script(String token) {
  final scripts = <String>{};
  for (final r in token.runes) {
    if (r == 0x2010 || r == 0x2D || r == 0x20) continue; // separators, if any appear
    if (r < 0x0250) {
      scripts.add('Latin');
    } else if (r >= 0x0370 && r <= 0x03FF) {
      scripts.add('Greek');
    } else if (r >= 0x0400 && r <= 0x04FF) {
      scripts.add('Cyrillic');
    } else if (r >= 0x3040 && r <= 0x30FF) {
      scripts.add('Kana');
    } else if (r >= 0x4E00 && r <= 0x9FFF) {
      scripts.add('Han');
    } else if (r >= 0xAC00 && r <= 0xD7AF) {
      scripts.add('Hangul');
    } else {
      scripts.add('U+${r.toRadixString(16)}');
    }
  }
  return scripts.length == 1 ? scripts.first : 'MIXED(${scripts.join('+')})';
}

void main() {
  test('every language the app ships appears in exactly one of the two tables', () {
    // This is the rule that makes the pair honest. A per-language table filled for
    // whoever needed it and empty for the rest looks finished while most languages fall
    // through to English — which is how the app printed `N` to thirty-four languages for
    // as long as it existed. English has to be a written-down decision.
    final missing = <String>[];
    final both = <String>[];
    for (final code in AppLocalizations.supportedCodes) {
      final localised = compassByLang.containsKey(code);
      final english = compassEnglishByChoice.containsKey(code);
      if (!localised && !english) missing.add(code);
      if (localised && english) both.add(code);
    }
    expect(missing, isEmpty, reason: 'no rose and no recorded reason: ${missing.join(', ')}');
    expect(both, isEmpty, reason: 'both localised and English-by-choice: ${both.join(', ')}');
  });

  test('neither table carries a language the app does not ship', () {
    final extra = [
      for (final k in [...compassByLang.keys, ...compassEnglishByChoice.keys])
        if (!AppLocalizations.supportedCodes.contains(k)) k,
    ];
    expect(extra, isEmpty, reason: extra.join(', '));
  });

  test('every rose has sixteen distinct points', () {
    for (final e in compassByLang.entries) {
      expect(e.value, hasLength(16), reason: e.key);
      expect(e.value.toSet(), hasLength(16), reason: '${e.key} repeats a token');
      for (final t in e.value) {
        expect(t.trim(), t, reason: '${e.key}: "$t" has stray whitespace');
        expect(t, isNotEmpty, reason: e.key);
      }
    }
    expect(compassEn, hasLength(16));
    expect(compassEn.toSet(), hasLength(16));
  });

  test('no rose mixes two scripts', () {
    // The National Observatory of Athens ships ninety Latin B (north) beside Greek ΒΔ
    // (north-west) in the same attribute family on one page. Greek Ν and Latin N are
    // glyph-identical and mean opposite things, so a single stray codepoint is invisible
    // to a reader and inverts a direction.
    for (final e in compassByLang.entries) {
      final scripts = e.value.map(_script).toSet();
      expect(scripts, hasLength(1), reason: '${e.key} mixes: ${scripts.join(' / ')}');
      expect(scripts.first, isNot(startsWith('MIXED')), reason: '${e.key}: ${scripts.first}');
    }
  });

  test('a localised rose is not the English one wearing a label', () {
    for (final e in compassByLang.entries) {
      expect(e.value, isNot(compassEn), reason: '${e.key} is byte-identical to English');
    }
  });

  test('Japanese and Chinese do not share an array', () {
    // 北東 is north-east; reversed, 東北 is Tōhoku, the region. The mainland Chinese rose
    // builds the compounds the other way round, so one array cannot serve both — which
    // is why zh is in the English-by-choice table with that argument written out.
    expect(compassByLang.containsKey('zh'), isFalse);
    expect(compassEnglishByChoice['zh'], contains('TWELVE'));
  });

  test('Lithuanian R is east, and Latvian is deliberately not in the table', () {
    expect(compassRose('lt')[4], 'R'); // rytai
    expect(compassByLang.containsKey('lv'), isFalse);
    expect(compassEnglishByChoice.containsKey('lv'), isTrue);
  });

  test('Hungarian Ny keeps its lowercase y', () {
    // Hungarian capitalises only the first letter of a digraph, so an uppercasing style
    // or a .toUpperCase() turns DNy into the misspelling DNY.
    final hu = compassRose('hu');
    expect(hu[12], 'Ny');
    expect(hu[10], 'DNy');
    expect(hu.where((t) => t.contains('NY')), isEmpty);
  });

  test('Danish Ø is the letter, not an O', () {
    expect(compassRose('da')[4], 'Ø');
    expect(compassRose('nb')[4], 'Ø');
    expect(compassRose('da'), compassRose('nb')); // byte-identical on purpose
  });

  test('Greek north is Β U+0392, and south is Ν U+039D', () {
    final el = compassRose('el');
    expect(el[0].runes.single, 0x0392);
    expect(el[8].runes.single, 0x039D);
    // The whole point: the Greek letter for SOUTH is the Latin letter for NORTH.
    expect(el[8] == 'N', isFalse, reason: 'must be Greek Ν, not Latin N');
  });

  test('Russian is Cyrillic, not a Latin homoglyph', () {
    final ru = compassRose('ru');
    expect(ru[0].runes.single, 0x0421); // С, not Latin C
    expect(ru[4].runes.single, 0x0412); // В, not Latin B
    expect(ru[8].runes.single, 0x042E); // Ю
    expect(ru[12].runes.single, 0x0417); // З, not the digit 3
  });

  test('the eight-point token always comes from the sixteen-point rose', () {
    // The storm-motion readout kept its own English eight-entry table, which is how it
    // stayed English after the sixteen-point one was localised. Deriving it means the
    // two cannot disagree again.
    for (final code in AppLocalizations.supportedCodes) {
      final rose = compassRose(code);
      for (var i = 0; i < 8; i++) {
        expect(compassCardinal(i * 45, code), rose[i * 2], reason: '$code at ${i * 45}°');
      }
    }
    // And the rounding: a bearing just inside a sector still names that sector.
    expect(compassCardinal(22, 'en'), 'N');
    expect(compassCardinal(23, 'en'), 'NE');
    expect(compassCardinal(359, 'en'), 'N');
  });

  test('the four axis letters are the rose cardinals, in N/E/S/W order', () {
    for (final code in AppLocalizations.supportedCodes) {
      final r = compassRose(code);
      expect(compassAxis(code), [r[0], r[4], r[8], r[12]], reason: code);
    }
    expect(compassAxis('el'), ['Β', 'Α', 'Ν', 'Δ']);
    expect(compassAxis('ja'), ['北', '東', '南', '西']);
  });

  test('an axis letter stays short enough for the dial', () {
    // The dial paints these at 10 px inside a 92 px box. Finnish compounds run to
    // fifteen characters, which is one of the reasons Finnish keeps the English letters.
    for (final code in AppLocalizations.supportedCodes) {
      for (final t in compassAxis(code)) {
        expect(t.runes.length, lessThanOrEqualTo(2), reason: '$code: "$t"');
      }
    }
  });

  test('Arabic and Persian tokens are isolated where they sit in a sentence', () {
    // Latin letters are bidi class L inside an Arabic paragraph, and UAX #9 W2 resolves
    // digits after a Latin letter as European — so "N 18" fuses into one LTR island and
    // the neutrals around it can settle on the wrong side.
    // Written as a code point on purpose: an invisible U+200E in the source is
    // unreviewable, and the Write path that produced this file decodes escapes.
    final lrm = String.fromCharCode(0x200e);
    expect(compassLtr('N', 'ar'), '${lrm}N$lrm');
    expect(compassLtr('N', 'fa'), '${lrm}N$lrm');
    // Everywhere else it must be a no-op — an invisible character in a German label
    // would break a string comparison for no benefit.
    for (final code in AppLocalizations.supportedCodes) {
      if (code == 'ar' || code == 'fa') continue;
      expect(compassLtr('N', code), 'N', reason: code);
    }
  });

  test('every English-by-choice entry states a reason, not a placeholder', () {
    for (final e in compassEnglishByChoice.entries) {
      // `en` is the one entry that needs no argument, and its tautology says so.
      if (e.key == 'en') continue;
      expect(e.value.length, greaterThan(80), reason: '${e.key}: too short to be a reason');
      expect(e.value, isNot(matches(RegExp(r'^(TODO|TBD|\?+)', caseSensitive: false))),
          reason: e.key);
    }
  });
}
