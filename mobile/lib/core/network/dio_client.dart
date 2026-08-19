import 'dart:async';
import 'dart:math' as math;

import 'package:dio/dio.dart';

/// Shared Dio instance for the backend passthrough, with two behaviours the plain
/// client did not have:
///
///  * **in-flight coalescing** — identical concurrent GETs share one round trip;
///  * **retry with backoff** — a transient network failure is retried before the
///    caller falls back to its cached copy.
///
/// Neither can serve stale data: completed responses are NOT cached here (the
/// screens' Riverpod providers already hold their results, and a hidden response
/// cache would quietly defeat pull-to-refresh). Only requests still in flight are
/// shared.
class DioClient {
  final Dio dio;

  /// Identical GETs still awaiting a response, keyed by url+query.
  final Map<String, Future<dynamic>> _inflight = {};

  DioClient({Dio? dio})
      : dio = dio ??
            Dio(BaseOptions(
              connectTimeout: const Duration(seconds: 12),
              receiveTimeout: const Duration(seconds: 12),
              responseType: ResponseType.json,
            ));

  /// How many times a transient failure is retried before giving up. Two extra
  /// attempts covers the common case (a request issued the moment a phone hands
  /// over between cells) without making a genuinely dead backend take a minute
  /// to report itself.
  static const maxRetries = 2;

  /// Base backoff. Attempt n waits `retryBackoff * 2^n` plus jitter, so a burst of
  /// parallel requests failing together does not retry in lockstep.
  static const retryBackoff = Duration(milliseconds: 400);

  /// Whether a failure is worth retrying: the request never got a considered
  /// answer. A 4xx is the server's actual answer and repeating it only wastes the
  /// user's battery; a 5xx from the edge is usually a restarting container, so it
  /// is worth one more try.
  static bool isTransient(Object error) {
    if (error is! DioException) return false;
    return switch (error.type) {
      DioExceptionType.connectionTimeout ||
      DioExceptionType.sendTimeout ||
      DioExceptionType.receiveTimeout ||
      DioExceptionType.connectionError =>
        true,
      DioExceptionType.badResponse => (error.response?.statusCode ?? 0) >= 500,
      _ => false,
    };
  }

  /// Delay before retry [attempt] (0-based), exponential with deterministic
  /// per-attempt jitter derived from the key so parallel callers spread out.
  static Duration retryDelay(int attempt, {int jitterSeed = 0}) {
    final base = retryBackoff.inMilliseconds * math.pow(2, attempt).toInt();
    return Duration(milliseconds: base + (jitterSeed.abs() % 150));
  }

  /// Cache key for coalescing — the full request identity.
  static String requestKey(String url, Map<String, dynamic>? query) {
    if (query == null || query.isEmpty) return url;
    final parts = query.entries.map((e) => '${e.key}=${e.value}').toList()..sort();
    return '$url?${parts.join('&')}';
  }

  /// GET JSON, coalescing identical concurrent requests and retrying transient
  /// failures.
  ///
  /// A request carrying a [cancel] token opts out of coalescing: the city-search
  /// typeahead cancels superseded keystrokes, and one caller cancelling must never
  /// abort a request another caller is also waiting on.
  Future<dynamic> getJson(
    String url, {
    Map<String, dynamic>? query,
    CancelToken? cancel,
  }) {
    if (cancel != null) return _fetch(url, query, cancel);

    final key = requestKey(url, query);
    final existing = _inflight[key];
    if (existing != null) return existing;

    final future = _fetch(url, query, null);
    _inflight[key] = future;
    return future.whenComplete(() => _inflight.remove(key));
  }

  Future<dynamic> _fetch(String url, Map<String, dynamic>? query, CancelToken? cancel) async {
    for (var attempt = 0;; attempt++) {
      try {
        final res = await dio.get<dynamic>(url, queryParameters: query, cancelToken: cancel);
        return res.data;
      } catch (e) {
        // A cancelled request is the caller's own decision, never a failure to retry.
        if (attempt >= maxRetries || !isTransient(e)) rethrow;
        await Future<void>.delayed(retryDelay(attempt, jitterSeed: url.hashCode));
      }
    }
  }

  /// Best-effort fire-and-forget POST (analytics/feedback beacons). Never throws — a
  /// missing endpoint or offline device is a silent no-op so callers stay simple.
  Future<void> beacon(String url, Object body) async {
    try {
      await dio.post(url, data: body,
          options: Options(sendTimeout: const Duration(seconds: 6), receiveTimeout: const Duration(seconds: 6)));
    } catch (_) {/* best-effort */}
  }
}
