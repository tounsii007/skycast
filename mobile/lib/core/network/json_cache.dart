import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

/// A payload together with where it came from.
///
/// [savedAt] is `null` for a value that came fresh off the network and carries the
/// write time for a value served from disk after the network failed — which is what
/// lets a screen say "showing saved data" instead of silently presenting yesterday's
/// numbers as current.
class Cached<T> {
  final T value;
  final DateTime? savedAt;
  const Cached(this.value, {this.savedAt});

  /// True when this is the last good copy rather than a fresh answer.
  bool get isStale => savedAt != null;

  /// How old the served copy is, or `null` when it is fresh.
  Duration? ageAt(DateTime now) => savedAt == null ? null : now.difference(savedAt!);

  Cached<R> map<R>(R Function(T) f) => Cached(f(value), savedAt: savedAt);
}

/// Last-good-copy storage for upstream payloads, so a data screen that loses the
/// network shows the previous answer instead of an error page.
///
/// Deliberately NOT a response cache: [json] always attempts the network first and
/// only reaches for disk when that attempt fails. A read-through cache would make
/// pull-to-refresh a no-op — the same reason [DioClient] shares only in-flight
/// requests and never completed ones.
///
/// Everything here is best effort. A corrupt entry, an entry written by an older
/// build, a payload too large to keep, a full disk — none of them may turn a working
/// fetch into a failure, and none of them may serve garbage: in every one of those
/// cases the caller sees exactly what it would have seen without a cache.
class JsonCache {
  final SharedPreferences prefs;
  final DateTime Function() _clock;

  JsonCache(this.prefs, {DateTime Function()? clock}) : _clock = clock ?? DateTime.now;

  /// Namespace for every entry, so pruning can never evict a user setting.
  static const keyPrefix = 'skycast.jc.';

  /// Bumped when the envelope changes; entries written by an older build are ignored
  /// rather than mis-read.
  static const schema = 1;

  /// A saved copy older than this is not served. Two days keeps a phone that spent a
  /// weekend out of coverage useful without ever presenting a stale forecast as today's.
  static const defaultMaxAge = Duration(hours: 48);

  /// Payloads above this are fetched and returned but not stored. SharedPreferences is
  /// one blob rewritten on every write — parking a multi-megabyte climatology in it
  /// would slow down every other setting write in the app.
  static const maxEntryBytes = 512 * 1024;

  /// How many payloads are kept. Beyond this the least recently WRITTEN entry is
  /// dropped, which for this app is the place the user stopped looking at.
  static const maxEntries = 40;

  /// Write order of the live entries, oldest first.
  static const indexKey = '${keyPrefix}__index';

  /// Stable cache key for a per-place fetch. Coordinates are rounded to ~1 km so
  /// re-detecting the same location does not orphan the copy stored a minute ago.
  static String placeKey(String name, double lat, double lon) =>
      '$name@${lat.toStringAsFixed(2)},${lon.toStringAsFixed(2)}';

  String entryKey(String key) => '$keyPrefix$key';

  /// Fetches through the cache: the network answer wins, the last good copy is the
  /// fallback, and a copy older than [maxAge] is treated as no copy at all.
  ///
  /// Rethrows the ORIGINAL network error when nothing usable is on disk — the caller's
  /// error state should describe why the fetch failed, not why the cache missed.
  Future<Cached<dynamic>> json(
    String key,
    Future<dynamic> Function() fetch, {
    Duration maxAge = defaultMaxAge,
  }) async {
    try {
      final fresh = await fetch();
      await _store(key, fresh);
      return Cached(fresh);
    } catch (_) {
      final hit = _read(key, maxAge);
      if (hit == null) rethrow;
      return hit;
    }
  }

  /// [json] for a parsed model: [toJson] on the way in, [fromJson] on the way out.
  /// A decode failure is treated as a miss (the model's shape changed between builds),
  /// so the caller still surfaces the network error rather than a parse error.
  Future<Cached<T>> model<T>(
    String key,
    Future<T> Function() fetch, {
    required Object? Function(T) toJson,
    required T Function(dynamic) fromJson,
    Duration maxAge = defaultMaxAge,
  }) async {
    try {
      final fresh = await fetch();
      await _store(key, toJson(fresh));
      return Cached(fresh);
    } catch (_) {
      final hit = _read(key, maxAge);
      if (hit != null) {
        try {
          return Cached(fromJson(hit.value), savedAt: hit.savedAt);
        } catch (_) {
          // Written by a build whose model looked different — drop it so an unreadable
          // copy cannot shadow the key forever.
          _forget(key);
        }
      }
      rethrow;
    }
  }

  /// The stored copy for [key], or null when there is none, it is unreadable, it was
  /// written by another schema, or it is older than [maxAge].
  Cached<dynamic>? peek(String key, {Duration maxAge = defaultMaxAge}) => _read(key, maxAge);

  Cached<dynamic>? _read(String key, Duration maxAge) {
    final raw = prefs.getString(entryKey(key));
    if (raw == null) return null;
    Map<String, dynamic> env;
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! Map<String, dynamic>) throw const FormatException('not an envelope');
      env = decoded;
    } catch (_) {
      _forget(key);
      return null;
    }
    if (env['v'] != schema) {
      _forget(key);
      return null;
    }
    final t = env['t'];
    if (t is! int) {
      _forget(key);
      return null;
    }
    final savedAt = DateTime.fromMillisecondsSinceEpoch(t);
    // A clock that jumped backwards (timezone change, NTP correction) yields a negative
    // age; that is no evidence the copy is bad, so only the upper bound is enforced.
    if (_clock().difference(savedAt) > maxAge) return null;
    return Cached(env['d'], savedAt: savedAt);
  }

  Future<void> _store(String key, Object? payload) async {
    String encoded;
    try {
      encoded = jsonEncode({'v': schema, 't': _clock().millisecondsSinceEpoch, 'd': payload});
    } catch (_) {
      return; // not JSON-encodable — nothing to keep, and never the caller's problem
    }
    if (encoded.length > maxEntryBytes) {
      // Too big to keep, and an older copy under the same key would now be misleading.
      _forget(key);
      return;
    }
    try {
      await prefs.setString(entryKey(key), encoded);
      await _touch(key);
    } catch (_) {/* full disk / platform refusal — caching is best effort */}
  }

  /// Records [key] as the most recently written entry and evicts down to [maxEntries].
  Future<void> _touch(String key) async {
    final index = _index()..remove(key);
    index.add(key);
    while (index.length > maxEntries) {
      await prefs.remove(entryKey(index.removeAt(0)));
    }
    await prefs.setStringList(indexKey, index);
  }

  /// The write-order index, rebuilt from the stored keys when it is missing or was
  /// written by an older build, so an upgrade cannot leak the previous entries.
  List<String> _index() {
    final stored = prefs.getStringList(indexKey);
    if (stored != null) return List<String>.of(stored);
    return [
      for (final k in prefs.getKeys())
        if (k.startsWith(keyPrefix) && k != indexKey) k.substring(keyPrefix.length),
    ];
  }

  void _forget(String key) {
    prefs.remove(entryKey(key));
    final index = _index();
    if (index.remove(key)) prefs.setStringList(indexKey, index);
  }

  /// Drops every cached payload, leaving app settings untouched. Backs the profile
  /// screen's "clear saved data" action.
  Future<void> clear() async {
    for (final k in prefs.getKeys().where((k) => k.startsWith(keyPrefix)).toList()) {
      await prefs.remove(k);
    }
  }

  /// How many payloads are currently kept — for the storage line in settings.
  int get entryCount =>
      prefs.getKeys().where((k) => k.startsWith(keyPrefix) && k != indexKey).length;

  /// A collector for one screen's worth of cached fetches. See [CacheScope].
  CacheScope scope() => CacheScope(this);
}

/// One screen's worth of cached fetches.
///
/// A data screen rarely makes a single call — the climate view pulls a baseline and a
/// reference year, the flood view a forecast, a climatology and its drivers. Answering
/// "is anything on this screen saved data, and how old is the oldest piece?" per call
/// would give the user several contradictory banners; [CacheScope] answers it once for
/// the whole screen.
class CacheScope {
  final JsonCache cache;
  CacheScope(this.cache);

  /// Write time of the OLDEST copy served from disk, or null while everything on the
  /// screen came fresh off the network. The oldest is the honest one to show: a screen
  /// is only as current as its stalest number.
  DateTime? oldest;

  bool get isStale => oldest != null;

  /// [JsonCache.json], recording staleness instead of returning it.
  Future<dynamic> get(
    String key,
    Future<dynamic> Function() fetch, {
    Duration maxAge = JsonCache.defaultMaxAge,
  }) async {
    final hit = await cache.json(key, fetch, maxAge: maxAge);
    final savedAt = hit.savedAt;
    if (savedAt != null && (oldest == null || savedAt.isBefore(oldest!))) oldest = savedAt;
    return hit.value;
  }

  /// A best-effort call whose failure the screen tolerates (drivers, an ensemble cone):
  /// falls back to the saved copy, and to [orElse] when there is none, without ever
  /// throwing. Marks the screen stale only when a saved copy was actually used.
  Future<dynamic> getOr(
    String key,
    Future<dynamic> Function() fetch, {
    Object? orElse,
    Duration maxAge = JsonCache.defaultMaxAge,
  }) async {
    try {
      return await get(key, fetch, maxAge: maxAge);
    } catch (_) {
      return orElse;
    }
  }
}
