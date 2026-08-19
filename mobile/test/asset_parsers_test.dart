// The three bundled datasets are parsed in a background isolate (compute), which means
// their parsers must be top-level, pure and total. This runs each one over the REAL shipped
// asset — so it also catches an asset regenerated into a shape the app cannot read.

import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/cities/data/world_cities.dart';
import 'package:weathervio_mobile/features/explore/domain/travel_data.dart';
import 'package:weathervio_mobile/features/outlook/data/country_outlines.dart';

Uint8List _asset(String name) => File('assets/$name').readAsBytesSync();

void main() {
  test('parseWorldCities reads the shipped city tuples', () {
    final cities = parseWorldCities(_asset('world_cities.json'));
    expect(cities.length, greaterThan(10000));
    final berlin = cities.firstWhere((c) => c.name == 'Berlin' && c.cc == 'DE');
    expect(berlin.lat, closeTo(52.5, 0.5));
    expect(berlin.lon, closeTo(13.4, 0.5));
    expect(berlin.pop, greaterThan(1000000));
    // Every entry is usable: a NaN coordinate would silently place a city at the pole.
    for (final c in cities) {
      expect(c.lat.isFinite && c.lon.isFinite, isTrue, reason: '${c.name} has a bad coordinate');
      expect(c.lat.abs() <= 90 && c.lon.abs() <= 180, isTrue, reason: '${c.name} is off the globe');
    }
  });

  test('parseCountryOutlines reads the shipped rings', () {
    final outlines = parseCountryOutlines(_asset('country_outlines.json'));
    expect(outlines.length, greaterThan(150));
    final de = outlines['DE'];
    expect(de, isNotNull);
    expect(de!.first.length, greaterThan(10)); // a ring, not a stub
    for (final p in de.first) {
      expect(p.length, 2);
      expect(p[0].abs() <= 180 && p[1].abs() <= 90, isTrue);
    }
  });

  test('parseTravelData reads the shipped destination lists', () {
    final travel = parseTravelData(_asset('travel_data.json'));
    expect(travel.byKey, isNotEmpty);
    expect(travel.list('CITIES'), isNotEmpty);
    expect(travel.nearbyPool.length, greaterThan(travel.list('CITIES').length));
    for (final d in travel.list('CITIES')) {
      expect(d.name, isNotEmpty);
      expect(d.countryCode.length, 2);
      expect(d.lat.isFinite && d.lon.isFinite, isTrue);
    }
  });
}
