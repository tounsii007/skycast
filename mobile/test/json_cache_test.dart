// The offline fallback has one hard rule: it may never make things worse. A corrupt
// entry, an entry from an older build, a payload too big to keep, a full disk — each of
// them must leave the caller exactly where it would have been WITHOUT a cache, and none
// of them may serve a value the caller cannot trust.
//
// Every case below is therefore stated as "what does the caller see", not "what is on
// disk". The clock is injected so age boundaries are exact instead of flaky.

import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/network/json_cache.dart';

/// Prefs whose writes fail the way a device out of storage fails.
class _FullDiskPrefs implements SharedPreferences {
  final SharedPreferences inner;
  _FullDiskPrefs(this.inner);

  @override
  Future<bool> setString(String key, String value) async => throw StateError('no space left');

  @override
  Future<bool> setStringList(String key, List<String> value) async =>
      throw StateError('no space left');

  @override
  String? getString(String key) => inner.getString(key);

  @override
  List<String>? getStringList(String key) => inner.getStringList(key);

  @override
  Set<String> getKeys() => inner.getKeys();

  @override
  Future<bool> remove(String key) => inner.remove(key);

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

/// A place fetch that fails the way an offline phone fails.
Future<dynamic> _offline() => Future<dynamic>.error(StateError('no route to host'));

Future<SharedPreferences> _prefs([Map<String, Object> initial = const {}]) async {
  SharedPreferences.setMockInitialValues(Map<String, Object>.from(initial));
  return SharedPreferences.getInstance();
}

/// The raw envelope a successful store leaves behind, for the corruption tests.
String _envelope(Object? data, {int schema = JsonCache.schema, Object? t}) =>
    jsonEncode({'v': schema, 't': t ?? DateTime(2026, 6, 23, 12).millisecondsSinceEpoch, 'd': data});

void main() {
  final day = DateTime(2026, 6, 23, 12);
  DateTime at(Duration d) => day.add(d);

  group('fresh fetch', () {
    test('returns the network answer and marks it NOT stale', () async {
      final cache = JsonCache(await _prefs(), clock: () => day);
      final got = await cache.json('climate', () async => {'ok': true});

      expect(got.value, {'ok': true});
      expect(got.isStale, isFalse);
      expect(got.savedAt, isNull);
      expect(got.ageAt(day), isNull);
    });

    test('stores the answer so the next failure has something to serve', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('climate', () async => {'t': 21.5});

      final again = await cache.json('climate', _offline);
      expect(again.value, {'t': 21.5});
      expect(again.isStale, isTrue);
    });

    test('a later success overwrites the older copy and refreshes its age', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('climate', () async => {'gen': 1});

      now = at(const Duration(hours: 40));
      await cache.json('climate', () async => {'gen': 2});

      // Without the refresh this read would fall outside a 48 h window measured from
      // the FIRST write.
      now = at(const Duration(hours: 80));
      final hit = await cache.json('climate', _offline);
      expect(hit.value, {'gen': 2});
      expect(hit.ageAt(now), const Duration(hours: 40));
    });

    test('holds lists, scalars and null just as happily as maps', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('list', () async => [1, 2, 3]);
      await cache.json('scalar', () async => 7);
      await cache.json('nothing', () async => null);

      expect((await cache.json('list', _offline)).value, [1, 2, 3]);
      expect((await cache.json('scalar', _offline)).value, 7);
      expect((await cache.json('nothing', _offline)).value, isNull);
    });
  });

  group('failed fetch', () {
    test('serves the last good copy and says how old it is', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('aviation', () async => {'qnh': 1013});

      now = at(const Duration(hours: 5));
      final hit = await cache.json('aviation', _offline);

      expect(hit.value, {'qnh': 1013});
      expect(hit.isStale, isTrue);
      expect(hit.savedAt, day);
      expect(hit.ageAt(now), const Duration(hours: 5));
    });

    test('rethrows the ORIGINAL network error when nothing is stored', () async {
      final cache = JsonCache(await _prefs(), clock: () => day);
      await expectLater(
        cache.json('aviation', () => Future<dynamic>.error(StateError('no route to host'))),
        throwsA(isA<StateError>().having((e) => e.message, 'message', 'no route to host')),
      );
    });

    test('a copy older than maxAge is treated as no copy at all', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('aviation', () async => {'qnh': 1013});

      now = at(const Duration(hours: 49));
      await expectLater(cache.json('aviation', _offline), throwsA(isA<StateError>()));
    });

    test('the age boundary is inclusive — exactly maxAge still serves', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('aviation', () async => {'qnh': 1013});

      now = at(JsonCache.defaultMaxAge);
      expect((await cache.json('aviation', _offline)).value, {'qnh': 1013});
    });

    test('callers can shorten the window for data that ages fast', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('nowcast', () async => {'mm': 0.4});

      now = at(const Duration(hours: 2));
      await expectLater(
        cache.json('nowcast', _offline, maxAge: const Duration(hours: 1)),
        throwsA(isA<StateError>()),
      );
    });

    test('a clock that jumped backwards does not discard a good copy', () async {
      // Crossing a timezone or an NTP correction makes the stored timestamp look like
      // the future. That says nothing about the payload.
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('aviation', () async => {'qnh': 1013});

      now = at(const Duration(hours: -6));
      expect((await cache.json('aviation', _offline)).value, {'qnh': 1013});
    });

    test('keys do not collide', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('a', () async => {'which': 'a'});
      await cache.json('b', () async => {'which': 'b'});

      expect((await cache.json('a', _offline)).value, {'which': 'a'});
      expect((await cache.json('b', _offline)).value, {'which': 'b'});
    });
  });

  group('unusable entries', () {
    test('truncated JSON is a miss, not a crash', () async {
      final prefs = await _prefs({'skycast.jc.climate': '{"v":1,"t":'});
      final cache = JsonCache(prefs, clock: () => day);

      await expectLater(cache.json('climate', _offline), throwsA(isA<StateError>()));
      // and it is cleaned up rather than left to fail again on every open
      expect(prefs.getString('skycast.jc.climate'), isNull);
    });

    test('a JSON value that is not an envelope is a miss', () async {
      final prefs = await _prefs({'skycast.jc.climate': '[1,2,3]'});
      final cache = JsonCache(prefs, clock: () => day);
      await expectLater(cache.json('climate', _offline), throwsA(isA<StateError>()));
    });

    test('an entry from an older schema is ignored, never mis-read', () async {
      final prefs = await _prefs({'skycast.jc.climate': _envelope({'old': true}, schema: 0)});
      final cache = JsonCache(prefs, clock: () => day);
      await expectLater(cache.json('climate', _offline), throwsA(isA<StateError>()));
      expect(prefs.getString('skycast.jc.climate'), isNull);
    });

    test('a non-integer timestamp is a miss', () async {
      final prefs = await _prefs({'skycast.jc.climate': _envelope({'x': 1}, t: 'yesterday')});
      final cache = JsonCache(prefs, clock: () => day);
      await expectLater(cache.json('climate', _offline), throwsA(isA<StateError>()));
    });

    test('a payload that cannot be encoded is returned but not stored', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      final got = await cache.json('weird', () async => Object());

      expect(got.value, isA<Object>());
      expect(cache.entryCount, 0);
    });

    test('an oversized payload is returned but not stored', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      final huge = List<int>.filled(JsonCache.maxEntryBytes, 7);

      expect((await cache.json('climo', () async => huge)).value, hasLength(huge.length));
      expect(cache.entryCount, 0);
    });

    test('an oversized answer also drops the smaller copy it supersedes', () async {
      // Keeping the old one would mean the screen silently falls back to a DIFFERENT
      // dataset than the one it just displayed.
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('climo', () async => {'small': true});
      await cache.json('climo', () async => List<int>.filled(JsonCache.maxEntryBytes, 7));

      expect(cache.entryCount, 0);
      await expectLater(cache.json('climo', _offline), throwsA(isA<StateError>()));
    });

    test('a full disk never turns a working fetch into a failure', () async {
      final cache = JsonCache(_FullDiskPrefs(await _prefs()), clock: () => day);
      expect((await cache.json('climate', () async => {'ok': true})).value, {'ok': true});
    });
  });

  group('eviction', () {
    test('keeps the cap and drops the least recently written entry', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);

      for (var i = 0; i <= JsonCache.maxEntries; i++) {
        now = at(Duration(minutes: i));
        await cache.json('place$i', () async => {'i': i});
      }

      expect(cache.entryCount, JsonCache.maxEntries);
      await expectLater(cache.json('place0', _offline), throwsA(isA<StateError>()));
      expect((await cache.json('place1', _offline)).value, {'i': 1});
      expect((await cache.json('place${JsonCache.maxEntries}', _offline)).value,
          {'i': JsonCache.maxEntries});
    });

    test('rewriting a key does not consume a second slot', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      for (var i = 0; i < 5; i++) {
        await cache.json('same', () async => {'i': i});
      }
      expect(cache.entryCount, 1);
    });

    test('a rewrite moves the key to the young end of the queue', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('old', () async => {'keep': true});
      for (var i = 1; i < JsonCache.maxEntries; i++) {
        await cache.json('filler$i', () async => {'i': i});
      }
      await cache.json('old', () async => {'keep': 'refreshed'}); // touch
      await cache.json('overflow', () async => {'i': 'x'}); // evicts the oldest

      expect((await cache.json('old', _offline)).value, {'keep': 'refreshed'});
      await expectLater(cache.json('filler1', _offline), throwsA(isA<StateError>()));
    });

    test('never evicts an app setting', () async {
      final prefs = await _prefs({'skycast.units': 'imperial', 'skycast.place': '{}'});
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      for (var i = 0; i <= JsonCache.maxEntries + 5; i++) {
        now = at(Duration(minutes: i));
        await cache.json('place$i', () async => {'i': i});
      }

      expect(prefs.getString('skycast.units'), 'imperial');
      expect(prefs.getString('skycast.place'), '{}');
    });

    test('an upgrade that arrives without an index still prunes', () async {
      // Entries written before the index existed must not accumulate forever.
      final seeded = <String, Object>{
        for (var i = 0; i <= JsonCache.maxEntries; i++) 'skycast.jc.old$i': _envelope({'i': i}),
      };
      final prefs = await _prefs(seeded);
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('new', () async => {'fresh': true});

      expect(cache.entryCount, lessThanOrEqualTo(JsonCache.maxEntries));
      expect((await cache.json('new', _offline)).value, {'fresh': true});
    });
  });

  group('model()', () {
    test('round-trips a parsed model through disk', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.model<_Reading>(
        'pro',
        () async => const _Reading(4.2),
        toJson: (r) => {'v': r.v},
        fromJson: (j) => _Reading(((j as Map)['v'] as num).toDouble()),
      );

      final hit = await cache.model<_Reading>(
        'pro',
        () => Future<_Reading>.error(StateError('offline')),
        toJson: (r) => {'v': r.v},
        fromJson: (j) => _Reading(((j as Map)['v'] as num).toDouble()),
      );

      expect(hit.value.v, 4.2);
      expect(hit.isStale, isTrue);
    });

    test('a model whose shape changed is a miss, and the network error wins', () async {
      final prefs = await _prefs({'skycast.jc.pro': _envelope({'renamed': 4.2})});
      final cache = JsonCache(prefs, clock: () => day);

      await expectLater(
        cache.model<_Reading>(
          'pro',
          () => Future<_Reading>.error(StateError('offline')),
          toJson: (r) => {'v': r.v},
          fromJson: (j) => _Reading(((j as Map)['v'] as num).toDouble()),
        ),
        // the caller's error, not a TypeError from the decode
        throwsA(isA<StateError>()),
      );
      expect(prefs.getString('skycast.jc.pro'), isNull);
    });

    test('an unencodable model is returned but not stored', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      final got = await cache.model<_Reading>(
        'pro',
        () async => const _Reading(1),
        toJson: (r) => Object(),
        fromJson: (j) => const _Reading(0),
      );

      expect(got.value.v, 1);
      expect(cache.entryCount, 0);
    });
  });

  group('housekeeping', () {
    test('peek reads without touching the network', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      expect(cache.peek('climate'), isNull);

      await cache.json('climate', () async => {'ok': true});
      expect(cache.peek('climate')!.value, {'ok': true});
      expect(cache.peek('climate')!.isStale, isTrue);
    });

    test('clear drops every payload and no setting', () async {
      final prefs = await _prefs({'skycast.units': 'metric'});
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('a', () async => 1);
      await cache.json('b', () async => 2);

      await cache.clear();

      expect(cache.entryCount, 0);
      expect(prefs.getString('skycast.units'), 'metric');
      await expectLater(cache.json('a', _offline), throwsA(isA<StateError>()));
    });

    test('entryCount counts payloads, not the bookkeeping key', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('a', () async => 1);
      expect(prefs.getStringList(JsonCache.indexKey), ['a']);
      expect(cache.entryCount, 1);
    });

    test('placeKey rounds to ~1 km so a re-detected location reuses its copy', () async {
      expect(JsonCache.placeKey('climate', 52.5201, 13.4012),
          JsonCache.placeKey('climate', 52.5237, 13.4049));
      expect(JsonCache.placeKey('climate', 52.52, 13.40),
          isNot(JsonCache.placeKey('climate', 48.13, 11.58)));
      expect(JsonCache.placeKey('climate', 52.52, 13.40),
          isNot(JsonCache.placeKey('aviation', 52.52, 13.40)));
    });

    test('scope() hands out a collector over the same store', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.scope().get('a', () async => 1);
      expect((await cache.json('a', _offline)).value, 1);
    });

    test('every stored key sits under the cache namespace', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('climate', () async => 1);
      expect(prefs.getKeys().every((k) => k.startsWith(JsonCache.keyPrefix)), isTrue);
    });
  });

  group('CacheScope', () {
    test('stays fresh while every call reaches the network', () async {
      final cache = JsonCache(await _prefs(), clock: () => day);
      final scope = cache.scope();

      expect(await scope.get('base', () async => 1), 1);
      expect(await scope.get('ref', () async => 2), 2);
      expect(scope.isStale, isFalse);
      expect(scope.oldest, isNull);
    });

    test('reports the OLDEST served copy, not the last one', () async {
      // A screen is only as current as its stalest number, so the banner must name the
      // oldest piece even when a later call was refreshed minutes ago.
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('base', () async => 1);
      now = at(const Duration(hours: 20));
      await cache.json('ref', () async => 2);

      now = at(const Duration(hours: 21));
      final scope = cache.scope();
      await scope.get('ref', _offline);
      await scope.get('base', _offline);

      expect(scope.isStale, isTrue);
      expect(scope.oldest, day);
    });

    test('one saved call among fresh ones still marks the screen stale', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('base', () async => 1);

      final scope = cache.scope();
      await scope.get('base', _offline);
      await scope.get('ref', () async => 2);

      expect(scope.isStale, isTrue);
    });

    test('propagates a hard failure — a screen with no data must show its error', () async {
      final cache = JsonCache(await _prefs(), clock: () => day);
      await expectLater(cache.scope().get('base', _offline), throwsA(isA<StateError>()));
    });

    test('getOr swallows a best-effort failure without marking the screen stale', () async {
      final cache = JsonCache(await _prefs(), clock: () => day);
      final scope = cache.scope();

      expect(await scope.getOr('drivers', _offline, orElse: const {'empty': true}),
          const {'empty': true});
      expect(scope.isStale, isFalse);
    });

    test('getOr prefers a saved copy over the fallback, and says so', () async {
      final prefs = await _prefs();
      var now = day;
      final cache = JsonCache(prefs, clock: () => now);
      await cache.json('drivers', () async => {'rain7': 42});

      now = at(const Duration(hours: 3));
      final scope = cache.scope();
      expect(await scope.getOr('drivers', _offline, orElse: null), {'rain7': 42});
      expect(scope.oldest, day);
    });

    test('two scopes over one cache do not share staleness', () async {
      final prefs = await _prefs();
      final cache = JsonCache(prefs, clock: () => day);
      await cache.json('base', () async => 1);

      final stale = cache.scope();
      await stale.get('base', _offline);
      final fresh = cache.scope();
      await fresh.get('base', () async => 1);

      expect(stale.isStale, isTrue);
      expect(fresh.isStale, isFalse);
    });
  });
}

class _Reading {
  final double v;
  const _Reading(this.v);
}
