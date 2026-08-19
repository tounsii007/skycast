// Drift guard for the Dart port of the web's slugify (web/src/lib/slug.ts).
//
// The slug is not cosmetic: it is the place store's `slug` column AND the key the
// shared /api/feedback tally buckets votes under, validated server-side against
// `^[a-z0-9-]{1,80}$`. A mobile vote that slugifies a name even slightly differently
// opens a second, orphaned bucket instead of joining the community score.
//
// test/fixtures/slug_parity.json is produced by tool/gen_slug_fold.mjs running the WEB
// implementation over one real city name per distinct non-ASCII glyph in the shipped
// corpus, plus a set of known-hard names — so every character the app can meet is
// pinned to the web's own output without needing Node in the test loop.

import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/slug.dart';

void main() {
  group('slugify', () {
    test('matches the web implementation for every fixture name', () {
      final fixture = jsonDecode(
        File('test/fixtures/slug_parity.json').readAsStringSync(),
      ) as Map<String, dynamic>;
      expect(fixture, isNotEmpty);
      for (final e in fixture.entries) {
        expect(slugify(e.key), e.value, reason: 'slug drift for "${e.key}"');
      }
    });

    test('transliterates atomic Latin glyphs instead of deleting them', () {
      expect(slugify('Gießen'), 'giessen');
      expect(slugify('Tromsø'), 'tromso');
      expect(slugify('Łódź'), 'lodz');
      expect(slugify('Ærø'), 'aero');
    });

    test('folds diacritics, including Vietnamese and dot-below Arabic romanisation', () {
      expect(slugify('München'), 'munchen');
      expect(slugify('Đà Nẵng'), 'da-nang');
      expect(slugify('Cần Thơ'), 'can-tho');
      expect(slugify('Al Ḩudaydah'), 'al-hudaydah');
    });

    test('drops apostrophes and periods rather than dashing them', () {
      expect(slugify("St. John's"), 'st-johns');
      expect(slugify("N'Djamena"), 'ndjamena');
      expect(slugify('Washington, D.C.'), 'washington-dc');
    });

    test('collapses runs of separators and trims the edges', () {
      expect(slugify('  spaced  out  '), 'spaced-out');
      expect(slugify('---'), '');
    });

    test('a purely non-Latin name yields no usable slug', () {
      expect(slugify('東京'), '');
      expect(slugify('Москва'), '');
    });
  });

  group('isValidSlug', () {
    test('accepts what the server accepts', () {
      expect(isValidSlug('berlin'), isTrue);
      expect(isValidSlug('sant-julia-de-loria'), isTrue);
    });

    test('rejects an empty, over-long or non-conforming slug', () {
      expect(isValidSlug(''), isFalse);
      expect(isValidSlug('a' * 81), isFalse);
      // The lat/lon token the local vote store keys on is NOT a valid server slug —
      // sending it would have the endpoint drop the vote silently.
      expect(isValidSlug('52.52,13.41'), isFalse);
      expect(isValidSlug('Berlin'), isFalse);
    });
  });
}
