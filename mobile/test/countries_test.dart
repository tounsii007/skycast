import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/cities/data/world_cities.dart';
import 'package:weathervio_mobile/features/cities/data/country_names.dart';
import 'package:weathervio_mobile/features/cities/domain/countries.dart';

void main() {
  const cities = [
    City('Berlin', 'DE', 52.5, 13.4, 3600000),
    City('Munich', 'DE', 48.1, 11.6, 1500000),
    City('Hamburg', 'DE', 53.5, 10.0, 1800000),
    City('Paris', 'FR', 48.9, 2.3, 2100000),
    City('Tokyo', 'JP', 35.7, 139.7, 9000000),
  ];

  group('buildCountries', () {
    test('groups by country, largest city is the capital, counts + sums', () {
      final list = buildCountries(cities);
      final de = list.firstWhere((c) => c.cc == 'DE');
      expect(de.cityCount, 3);
      expect(de.capital.name, 'Berlin'); // most populous
      expect(de.totalPop, 3600000 + 1500000 + 1800000);
      expect(de.name, countryNameOf('DE')); // "Germany"
      expect(de.continent, 'EU');
    });

    test('sorted by total population descending', () {
      final list = buildCountries(cities);
      // JP (9M) > DE (6.9M) > FR (2.1M)
      expect(list.map((c) => c.cc).toList(), ['JP', 'DE', 'FR']);
    });
  });

  group('filterCountries', () {
    final all = buildCountries(cities);
    test('continent filter', () {
      final eu = filterCountries(all, '', 'EU');
      expect(eu.map((c) => c.cc).toSet(), {'DE', 'FR'});
      expect(filterCountries(all, '', 'AS').map((c) => c.cc).toList(), ['JP']);
    });
    test('query matches name or code, case-insensitive', () {
      expect(filterCountries(all, 'germ', 'all').single.cc, 'DE');
      expect(filterCountries(all, 'jp', 'all').single.cc, 'JP');
      expect(filterCountries(all, 'zzz', 'all'), isEmpty);
    });
    test('"all" continent + empty query returns everything', () {
      expect(filterCountries(all, '', 'all').length, all.length);
    });
  });

  test('continentKey covers all codes', () {
    for (final c in continentCodes) {
      expect(continentKey(c).startsWith('cont.'), isTrue);
    }
    expect(continentKey('EU'), 'cont.europe');
    expect(continentKey('all'), 'cont.all');
  });

  test('country data map is populated', () {
    expect(countryNames.length, greaterThan(150));
    expect(countryNames['DE'], 'Germany');
    expect(countryContinent['BR'], 'SA');
  });
}
