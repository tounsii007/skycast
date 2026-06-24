import '../data/country_names.dart';
import '../data/world_cities.dart';

/// One country derived from the bundled world-cities list: its English name,
/// continent, representative (most-populous) city, how many cities we know and
/// their combined population. Pure + testable; the Countries view renders it.
class CountrySummary {
  final String cc;
  final String name;
  final String continent; // AF/AS/EU/NA/SA/OC
  final City capital; // most-populous known city (used as the location target)
  final int cityCount;
  final int totalPop;
  const CountrySummary({
    required this.cc,
    required this.name,
    required this.continent,
    required this.capital,
    required this.cityCount,
    required this.totalPop,
  });
}

/// Continent codes in display order, with "all" first for the filter row.
const List<String> continentCodes = ['all', 'AF', 'AS', 'EU', 'NA', 'SA', 'OC'];

/// i18n key for a continent code (the filter chip label).
String continentKey(String code) => switch (code) {
      'all' => 'cont.all',
      'AF' => 'cont.africa',
      'AS' => 'cont.asia',
      'EU' => 'cont.europe',
      'NA' => 'cont.northAmerica',
      'SA' => 'cont.southAmerica',
      'OC' => 'cont.oceania',
      _ => 'cont.all',
    };

/// Builds the country list from all known cities — grouped by country code,
/// each summarised by its largest city, city count and total population.
/// Sorted by total population descending (most-populous countries first).
List<CountrySummary> buildCountries(List<City> cities) {
  final byCc = <String, List<City>>{};
  for (final c in cities) {
    (byCc[c.cc] ??= []).add(c);
  }
  final out = <CountrySummary>[];
  byCc.forEach((cc, list) {
    list.sort((a, b) => b.pop.compareTo(a.pop));
    final total = list.fold<int>(0, (s, c) => s + c.pop);
    out.add(CountrySummary(
      cc: cc,
      name: countryNameOf(cc),
      continent: countryContinent[cc] ?? '',
      capital: list.first,
      cityCount: list.length,
      totalPop: total,
    ));
  });
  out.sort((a, b) => b.totalPop.compareTo(a.totalPop));
  return out;
}

/// Filters by a free-text query (matches name or code, case-insensitive) and an
/// optional continent code ("all" = no continent filter).
List<CountrySummary> filterCountries(List<CountrySummary> all, String query, String continent) {
  final q = query.trim().toLowerCase();
  return [
    for (final c in all)
      if ((continent == 'all' || c.continent == continent) &&
          (q.isEmpty || c.name.toLowerCase().contains(q) || c.cc.toLowerCase().contains(q)))
        c,
  ];
}
