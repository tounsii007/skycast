import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';

void main() {
  test('history captions resolve singular, plural and Slavic count categories', () {
    const cases = [
      ('en', 1, 'Last 1 day'), ('en', 21, 'Last 21 days'),
      ('de', 1, 'Letzter 1 Tag'), ('de', 21, 'Letzte 21 Tage'),
      ('pl', 1, 'Ostatni 1 dzień'), ('pl', 2, 'Ostatnie 2 dni'),
      ('pl', 5, 'Ostatnich 5 dni'), ('pl', 21, 'Ostatnich 21 dni'),
      ('ru', 21, 'Период: 21 день'), ('ru', 22, 'Период: 22 дня'),
      ('ro', 21, 'Ultimele 21 de zile'),
      ('sl', 2, 'Zadnja 2 dneva'), ('sl', 3, 'Zadnji 3 dnevi'),
    ];
    for (final (locale, n, expected) in cases) {
      expect(AppLocalizations(locale).counted('hist.windowDays', n), expected,
          reason: '$locale, count=$n');
    }
  });

  test('plain counted templates remain supported', () {
    expect(const AppLocalizations('tr').counted('hist.windowDays', 21), 'Son 21 gün');
    expect(const AppLocalizations('hu').counted('hist.windowDays', 21), 'Utolsó 21 nap');
  });
}
