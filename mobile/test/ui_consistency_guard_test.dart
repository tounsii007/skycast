// A ratchet over the app's typography, not over one screen.
//
// Until v1.55 every section of every view was set in 11 px letter-spaced capitals.
// That was a deliberate style once; it is a legibility cost three ways over. Capitals
// defeat word-shape recognition, several screen readers spell them out letter by
// letter, and in the thirty-odd languages this app ships a fair number of scripts have
// no case to shout in — the "eyebrow" simply vanished for them. The web app dropped the
// same device; this keeps the mobile half from drifting back.
//
// It reads the source rather than the widget tree because the rule is about a shape
// every view must have, and a source scan states it once instead of once per view.

import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// Everything that paints: the views, the shared widgets and the shell. Domain and
/// data files are excluded — they format strings for other purposes.
List<({String name, String path, String code})> _painting() {
  final out = <({String name, String path, String code})>[];
  for (final root in ['lib/features', 'lib/core/widgets', 'lib/core/design', 'lib/shell']) {
    final dir = Directory(root);
    if (!dir.existsSync()) continue;
    for (final f in dir.listSync(recursive: true).whereType<File>()) {
      final path = f.path.replaceAll(r'\', '/');
      if (!path.endsWith('.dart')) continue;
      // Only the presentation half of a feature paints.
      if (root == 'lib/features' && !path.contains('/presentation/')) continue;
      out.add((name: f.uri.pathSegments.last, path: path, code: f.readAsStringSync()));
    }
  }
  out.sort((a, b) => a.path.compareTo(b.path));
  return out;
}

/// The file with its comments blanked out, line numbering intact. A rule about what the
/// app renders must not fire on the doc comment that explains the rule.
List<String> _codeLines(String src) {
  final trailing = RegExp(r'\s//.*$');
  return [
    for (final ln in src.split('\n'))
      if (ln.trimLeft().startsWith('//')) '' else ln.replaceAll(trailing, ''),
  ];
}

/// Files whose gestures are not buttons, each for a stated reason.
const _gesturesNotButtons = {
  // Charts read a drag along their own axis to move a read-out. There is no button
  // there to name, and the value they expose is already in the chart's semantics.
  'charts.dart',
  // The two map PINS: they are positioned on the map's canvas rather than laid out,
  // so their hit area comes from the marker layer, not from a widget. The basemap
  // swatches in the same file were not that, and are buttons now.
  'cities_screen.dart',
  // The nav bar already carries Semantics(button, selected) per item and sets its
  // own 68 px bar height; the GestureDetector under it only needs the opaque hit
  // behaviour.
  'main_shell.dart',
};

/// Files where a raw colour on text or an icon IS the data, with a reason.
const _rawColourIsData = <String>{};

/// Files whose physical geometry is correct, each for a stated reason.
///
/// Empty on purpose: the first run of the rule turned up exactly two real offenders
/// (both fixed) and no case that deserved an exception. A gradient's
/// `begin: Alignment.centerLeft` never reaches this list because the rule only looks
/// at `alignment:` — a temperature ramp must not mirror, and saying so in the regex
/// is better than saying it in an allow-list.
const _physicalOnPurpose = <String>{};

/// Views where an emoji IS the content, not a stand-in for an icon.
const _emojiIsTheContent = {
  // The language picker lists flags. A flag emoji is the flag; Material has no
  // per-country glyph, and the globe stands in for "follow the system".
  'profile_screen.dart',
};

/// Capitals that are not shouting: an acronym is spelled that way in the source data.
/// Named rather than silently skipped — adding to this list should feel like a
/// decision.
const _acronymsNotEyebrows = {
  // Flight categories: VFR / MVFR / IFR / LIFR are the ICAO spellings.
  'pro_screen.dart',
};

void main() {
  test('no view shouts its headings — capitals are for acronyms', () {
    final offenders = <String>[];
    for (final f in _painting()) {
      if (_acronymsNotEyebrows.contains(f.name)) continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (!lines[i].contains('.toUpperCase()')) continue;
        // Only rendered text counts. A country code folded to upper case for a lookup
        // key is not a heading; the eyebrow shape is the call sitting inside a Text(),
        // on its own line or wrapped onto the next.
        final inText = lines[i].contains('Text(') ||
            (i > 0 && lines[i - 1].trimRight().endsWith('Text('));
        if (inText) offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
      }
    }
    expect(
      offenders,
      isEmpty,
      reason: 'Set the heading in sentence case and let SectionHeading/CardHeading '
          'carry the weight:\n${offenders.join('\n')}',
    );
  });

  test('no small text carries eyebrow letter-spacing', () {
    // The signature of the old style: wide tracking on a tiny face. Tracking is fine on
    // a display numeral and fine at full size; at 12 px and below it is the eyebrow
    // coming back in disguise.
    final spacing = RegExp(r'letterSpacing:\s*(\d+(?:\.\d+)?)');
    final size = RegExp(r'fontSize:\s*(\d+(?:\.\d+)?)');
    final offenders = <String>[];
    for (final f in _painting()) {
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        final s = spacing.firstMatch(lines[i]);
        final z = size.firstMatch(lines[i]);
        if (s == null || z == null) continue;
        if (double.parse(s.group(1)!) >= 1.2 && double.parse(z.group(1)!) <= 12) {
          offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
        }
      }
    }
    expect(offenders, isEmpty, reason: offenders.join('\n'));
  });

  test('SectionLabel is gone, and stays gone', () {
    final offenders = [
      for (final f in _painting())
        if (_codeLines(f.code).any((ln) => ln.contains('SectionLabel'))) f.path,
    ];
    expect(
      offenders,
      isEmpty,
      reason: 'SectionLabel was the capitals widget. Use SectionHeading at page level '
          'or CardHeading inside a card:\n${offenders.join('\n')}',
    );
  });

  test('no view paints an emoji as text', () {
    // An emoji in a Text is drawn by the system emoji font: it ignores the theme and
    // the text colour, it is a different picture on every OS and vendor version, and it
    // carries no accessible name. The domain may keep emoji as icon KEYS — those are
    // the fixture the web app is compared against — but a view turns a key into a glyph
    // with GlyphTile instead of printing it.
    final emoji = RegExp(
      r'[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]',
      unicode: true,
    );
    final offenders = <String>[];
    for (final f in _painting()) {
      if (_emojiIsTheContent.contains(f.name)) continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (!emoji.hasMatch(lines[i])) continue;
        final inText = lines[i].contains('Text(') ||
            (i > 0 && lines[i - 1].trimRight().endsWith('Text('));
        if (inText) offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
      }
    }
    expect(
      offenders,
      isEmpty,
      reason: 'Use GlyphTile(key) from core/design/glyph.dart:\n${offenders.join('\n')}',
    );
  });

  test('the pushed views are being moved onto the one page frame', () {
    // A count, not a rule about every screen: the migration runs in iterations, and a
    // number that only ever goes up is an honest record of how far it has got. Raise
    // it when you move another view over; never lower it.
    final all = _painting().map((f) => _codeLines(f.code).join('\n')).join('\n');
    expect(RegExp(r'\bViewScaffold\(').allMatches(all).length, greaterThanOrEqualTo(13));
    // And the two views that cannot use the frame — their filter row has to stay put
    // while the list scrolls — still take the shared head.
    expect(RegExp(r'\bViewHeader\(').allMatches(all).length, greaterThanOrEqualTo(4));
  });

  test('no text is set below the legibility floor', () {
    // Thirteen labels sat between 8 and 9.5 px — a compass letter at 8, a tone badge
    // at 8.5, a row of dates at 8.5. Ten is the floor for anything a reader is meant
    // to read; below it the glyphs stop resolving on a phone, and it gets worse the
    // moment the reader has the system font scale turned up.
    final size = RegExp(r'fontSize:\s*(\d+(?:\.\d+)?)');
    final offenders = <String>[];
    for (final f in _painting()) {
      // The chart widget's axis labels have their own scaling rules, argued for in
      // comments beside them.
      if (f.name == 'charts.dart') continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        for (final m in size.allMatches(lines[i])) {
          if (double.parse(m.group(1)!) < 10) {
            offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
          }
        }
      }
    }
    expect(offenders, isEmpty, reason: offenders.join('\n'));
  });

  test('a tap target is a button, not a bare gesture', () {
    // `GestureDetector(onTap:)` around a Container gives no ripple, no pressed state
    // and — the part that matters — no button role, so a screen reader reads the
    // control as a caption. Twelve of them were found this way, several under the
    // platform's minimum target size as well. What is left is named below.
    final offenders = <String>[];
    for (final f in _painting()) {
      if (_gesturesNotButtons.contains(f.name)) continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].contains('GestureDetector(')) {
          offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
        }
      }
    }
    expect(
      offenders,
      isEmpty,
      reason: 'Use IconAction, SelectChip, SegmentedRow, GlassCard(onTap:) — or wrap '
          'it in Semantics(button: true, label: …) + InkWell:\n${offenders.join('\n')}',
    );
  });

  test('no raw colour is used as a text or icon colour', () {
    // There are ~140 raw `Color(0x…)` in the app and most of them are right: weather
    // backdrops, AQI bands, radar ramps, flight categories, pollen levels. Those are
    // DATA, and data does not change with the theme. A blanket ban would need an
    // allow-list longer than the rule.
    //
    // What is never right is a frozen colour on TEXT or an ICON. Those land on a
    // surface, and the surface changes with the theme: #4CC9FF carried the nowcast
    // headline at 9.21:1 in dark and 1.85:1 in light, #CFE8FF the snow chip at 1.24:1,
    // #FFB24C the middle severity at 1.76:1. All three read perfectly while they were
    // being written.
    final textOrIcon = RegExp(r'(TextStyle\(|Icon\()[^)]*color:\s*(const\s+)?Color\(0x');
    final bareColorProp = RegExp(r'color:\s*(const\s+)?Color\(0x[0-9a-fA-F]{8}\)');
    final offenders = <String>[];
    for (final f in _painting()) {
      if (_rawColourIsData.contains(f.name)) continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        final ln = lines[i];
        var hit = textOrIcon.hasMatch(ln);
        // Also the two-line form: `Icon(\n  x,\n  color: Color(0x…)`.
        if (!hit && bareColorProp.hasMatch(ln)) {
          final before = lines.sublist((i - 3).clamp(0, i), i).join(' ');
          hit = before.contains('TextStyle(') || before.contains('Icon(');
        }
        if (hit) offenders.add('${f.path}:${i + 1}  ${ln.trim()}');
      }
    }
    expect(
      offenders,
      isEmpty,
      reason: 'Use a palette token — it darkens for the light theme, a constant does '
          'not:\n${offenders.join('\n')}',
    );
  });

  test('no view measures space from the left or the right', () {
    // The app ships Arabic and Farsi. `EdgeInsets.only(left:/right:)` is physical, so a
    // gap meant to sit before a label sits after it in ar/fa; the directional API says
    // start/end and swaps with the script. Four of these were live until v1.58.2 — the
    // accent bar of the copilot groups, the rank badge in explore, the band dot in
    // climate, the radar speed button — all of them in widgets whose Row DOES mirror.
    //
    // fromLTRB is the same fault with a shorter name; Alignment.centerLeft/centerRight
    // and Positioned(left:/right:) round out the class.
    // Only ASYMMETRIC geometry is a defect. `fromLTRB(16, 8, 16, 0)` has the same gap
    // on both sides and reads identically in every script; flagging it would bury the
    // four that matter under forty that do not. Likewise a gradient's
    // `begin: Alignment.centerLeft` describes a ramp, not a reading order — a
    // temperature scale must NOT mirror.
    final onlySide = RegExp(r'EdgeInsets\.only\(\s*(?:left|right):');
    final ltrb = RegExp(r'EdgeInsets\.fromLTRB\(\s*([^,]+),[^,]+,\s*([^,]+),');
    final align = RegExp(r'alignment:\s*Alignment\.(centerLeft|centerRight)');
    final positioned = RegExp(r'Positioned\(\s*(?:left|right):');

    final offenders = <String>[];
    for (final f in _painting()) {
      if (_physicalOnPurpose.contains(f.name)) continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        final ln = lines[i];
        var hit = onlySide.hasMatch(ln) || align.hasMatch(ln) || positioned.hasMatch(ln);
        if (!hit) {
          final m = ltrb.firstMatch(ln);
          // Left and right written the same way: symmetric, therefore direction-neutral.
          if (m != null && m.group(1)!.trim() != m.group(2)!.trim()) hit = true;
        }
        if (hit) offenders.add('${f.path}:${i + 1}  ${ln.trim()}');
      }
    }
    expect(
      offenders,
      isEmpty,
      reason: 'Use EdgeInsetsDirectional / AlignmentDirectional / PositionedDirectional '
          'so ar and fa get the gap on the right side:\n${offenders.join('\n')}',
    );
  });

  test('no view rolls its own status pill', () {
    // The shape had been written out eight times: a short Container, a washed fill,
    // a fully rounded corner and a tinted label. Six padding combinations, three
    // alphas, two radii, four font sizes — and not one of those was a decision.
    final offenders = <String>[];
    final round = RegExp(r'BorderRadius\.circular\((?:20|24|99|999)(?:\.0)?\)');
    for (final f in _painting()) {
      if (f.name == 'pill.dart') continue;
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (!round.hasMatch(lines[i])) continue;
        if (!lines[i].contains('withValues(alpha:')) continue;
        final around = lines.sublist((i - 2).clamp(0, i), (i + 6).clamp(0, lines.length)).join(' ');
        if (around.contains('EdgeInsets.symmetric(horizontal:') && around.contains('Text(')) {
          offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
        }
      }
    }
    expect(offenders, isEmpty, reason: 'Use Pill:\n${offenders.join('\n')}');
  });

  test('no tile measures the whole screen to guess its own width', () {
    // Two of them did: `(MediaQuery.of(context).size.width - 32 - 20) / 3`. The gutter
    // was hard-coded into the arithmetic, so the tile broke the moment the page it sat
    // on used a different one — and three to a row truncated the label in every
    // language but English. MetricGrid divides the width it is actually given.
    final offenders = <String>[];
    final pattern = RegExp(r'MediaQuery\.of\(context\)\.size\.width\s*-');
    for (final f in _painting()) {
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (pattern.hasMatch(lines[i])) offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
      }
    }
    expect(offenders, isEmpty, reason: 'Use MetricGrid:\n${offenders.join('\n')}');
  });

  test('no view rolls its own notice box', () {
    // Five views each built the same aside by hand: a GlassCard with a tinted border,
    // an info glyph, and a 12.5 px line in ink-soft. Five different border alphas
    // between them, and a reader who has to learn the shape five times.
    final offenders = <String>[];
    for (final f in _painting()) {
      final lines = _codeLines(f.code);
      for (var i = 0; i < lines.length; i++) {
        if (!lines[i].contains('Icons.info_outline_rounded')) continue;
        final around = lines.sublist((i - 3).clamp(0, i), (i + 3).clamp(0, lines.length)).join(' ');
        if (around.contains('borderColor:')) {
          offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
        }
      }
    }
    expect(offenders, isEmpty,
        reason: 'Use Notice (or FreshnessNote at the foot of a page):\n${offenders.join('\n')}');
  });

  test('no view rolls its own icon tile', () {
    // The shape appeared five times with five radii and five alphas: a fixed-size
    // Container with a washed BoxDecoration wrapped straight around an Icon. That is
    // IconTile, and writing it by hand is how the radii drifted apart.
    final offenders = <String>[];
    for (final f in _painting()) {
      if (f.name == 'icon_tile.dart') continue;
      final lines = _codeLines(f.code);
      for (var i = 1; i < lines.length; i++) {
        // `child: Icon(` alone missed five of them: four write `child: const Icon(`
        // and one writes `child: _locating ? … : Icon(…)`. A rule that only matches
        // the tidiest spelling passes the code that was written in a hurry — which is
        // exactly the code worth catching.
        if (!RegExp(r'child:.*Icon\(').hasMatch(lines[i])) continue;
        final before = lines.sublist((i - 4).clamp(0, i), i).join(' ');
        // `gradient:` counts as a fill: three of the five were the brand gradient, and
        // that variant now lives on IconTile (`brand: true`) rather than in three files.
        if (before.contains('BoxDecoration') &&
            before.contains('borderRadius') &&
            RegExp(r'width:\s*\d').hasMatch(before)) {
          offenders.add('${f.path}:${i + 1}  ${lines[i].trim()}');
        }
      }
    }
    expect(offenders, isEmpty, reason: 'Use IconTile:\n${offenders.join('\n')}');
  });

  test('a migrated view does not keep its own bar or backdrop', () {
    // ViewScaffold owns both. A view that kept a SkyAppBar as well would draw two
    // bars, and a second WeatherBackground would run a second particle ticker.
    final offenders = [
      for (final f in _painting())
        // The frame's own file is where both of those legitimately live.
        if (f.name != 'view_scaffold.dart')
          if (_codeLines(f.code).join('\n') case final code
              when code.contains('ViewScaffold(') &&
                  (code.contains('SkyAppBar(') || code.contains('WeatherBackground(')))
            f.path,
    ];
    expect(offenders, isEmpty, reason: offenders.join('\n'));
  });

  test('every bottom sheet goes through the one sheet frame', () {
    // Seven sheets opened themselves with five different argument sets and built five
    // different surfaces; two of them had the arguments wrong (an opaque Material
    // surface in one, a missing isScrollControlled in another). This scans all of lib
    // rather than _painting(), because the widget-preview sheet sits under
    // core/home_widget — outside the painting roots, which is how it drifted furthest.
    final offenders = <String>[];
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
      final path = f.path.replaceAll(r'\', '/');
      if (!path.endsWith('.dart') || path.endsWith('sheet_scaffold.dart')) continue;
      final code = _codeLines(f.readAsStringSync()).join('\n');
      if (code.contains('showModalBottomSheet')) offenders.add('$path: opens its own sheet');
      // A 40x4 box is the grab handle and nothing else in this app.
      if (RegExp(r'width: 40,\s*\n?\s*height: 4,').hasMatch(code)) {
        offenders.add('$path: draws its own grab handle');
      }
    }
    expect(offenders, isEmpty, reason: offenders.join('\n'));
  });

  test('the sheet frame is the one actually in use', () {
    // The forbidding half above would also pass on an app with no sheets left.
    final all = _painting().map((f) => f.code).join('\n') +
        File('lib/core/home_widget/widget_preview.dart').readAsStringSync();
    expect(RegExp(r'\bSheetScaffold\(').allMatches(all).length, greaterThanOrEqualTo(7));
    expect(RegExp(r'\bshowAppSheet[<(]').allMatches(all).length, greaterThanOrEqualTo(7));
  });

  test('nobody writes a fifth compass by hand', () {
    // There were four: a sixteen-point table in units.dart, an eight-point one inside
    // severe_screen, and the axis letters of two separate canvas dials. Each was correct
    // English and each pointed a Greek reader — whose Ν is south — the wrong way. The
    // rose is per language now, and a hardcoded cardinal is how that would come undone.
    final offenders = <String>[];
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
      final path = f.path.replaceAll(r'\', '/');
      if (!path.endsWith('.dart') || path.endsWith('utils/compass.dart')) continue;
      final code = _codeLines(f.readAsStringSync()).join('\n');
      // A list literal of cardinals, in any of the four shapes the app had.
      if (RegExp(r"""\[\s*'N'\s*,\s*'(NNE|NE|E)'""").hasMatch(code) ||
          RegExp(r"""\(\s*'N'\s*,\s*-?\d""").hasMatch(code)) {
        offenders.add('$path: hardcodes a compass rose');
      }
    }
    expect(offenders, isEmpty, reason: offenders.join('\n'));
  });

  test('the glyph tiles are the ones actually in use', () {
    final all = _painting().map((f) => _codeLines(f.code).join('\n')).join('\n');
    expect(RegExp(r'\bGlyphTile\(').allMatches(all).length, greaterThanOrEqualTo(8));
  });

  test('the shared heading widgets are the ones actually in use', () {
    // A guard that only forbids is half a guard: if the replacements were quietly
    // dropped the first three tests would pass on an app with no headings at all.
    final all = _painting().map((f) => _codeLines(f.code).join('\n')).join('\n');
    expect(RegExp(r'\bSectionHeading\(').allMatches(all).length, greaterThanOrEqualTo(15));
    expect(RegExp(r'\bCardHeading\(').allMatches(all).length, greaterThanOrEqualTo(15));
  });
}
