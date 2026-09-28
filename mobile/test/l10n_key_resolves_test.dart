// Every l10n key the app asks for must actually exist.
//
// `AppLocalizations.t()` walks twelve tables and, when none of them knows the key,
// returns THE KEY ITSELF. That is the right fallback — a screen with a missing string
// should still lay out — but it means a typo ships as a label: until v1.58.1 the fifth
// threshold tile of the climate board read "clim.tropicalNights" in all 34 languages,
// because the data carries `clim.tropical` and nobody had typed that.
//
// The failure is invisible to every other test: the widget builds, the layout is fine,
// the text is simply wrong. So it has to be caught at the key level, by asking the
// same table the app asks.

import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';

/// A literal key handed to `t(...)` — `l.t('sec.pollen')`, `context.l10n.t('x.y')`.
/// Keys built at runtime (`l.t('sev.${x.name}')`) carry a `$` and are skipped: their
/// pieces cannot be checked without evaluating them.
final _literalKey = RegExp(r"\.t\(\s*'([^'$\\]+)'\s*[,)]");

/// Files that ASK for keys. The l10n directory itself only defines them.
List<File> _callers() {
  final out = <File>[];
  for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
    final path = f.path.replaceAll(r'\', '/');
    if (!path.endsWith('.dart')) continue;
    if (path.contains('/core/l10n/')) continue;
    out.add(f);
  }
  return out;
}

void main() {
  test('every literal l10n key the app asks for resolves', () {
    const en = AppLocalizations('en');
    final missing = <String>[];
    var checked = 0;

    for (final f in _callers()) {
      final lines = f.readAsStringSync().split('\n');
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].trimLeft().startsWith('//')) continue;
        for (final m in _literalKey.allMatches(lines[i])) {
          final key = m.group(1)!;
          // A dotted key is what this app uses; anything else is some other `.t(`.
          if (!key.contains('.')) continue;
          checked++;
          // t() returns the key when nothing knows it. That IS the defect.
          if (en.t(key) == key) {
            missing.add('${f.path.replaceAll(r'\', '/')}:${i + 1}  $key');
          }
        }
      }
    }

    expect(checked, greaterThan(300), reason: 'the scan found almost nothing — has `.t(` moved?');
    expect(
      missing,
      isEmpty,
      reason: 'These keys do not exist in any table, so the app renders the key itself '
          'as the label, in every language:\n${missing.join('\n')}',
    );
  });

  test('the fallback really does return the key — the premise of the test above', () {
    // If this ever changes, the scan above silently stops finding anything.
    const en = AppLocalizations('en');
    expect(en.t('kein.schluessel.dieser.welt'), 'kein.schluessel.dieser.welt');
    expect(en.t('clim.tropical'), isNot('clim.tropical'));
  });
}
