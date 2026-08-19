// The network client's two behaviours that are easy to get subtly wrong: identical
// concurrent GETs must share one round trip, and a transient failure must be retried
// before the caller falls back to its cached copy — while a considered 4xx answer and a
// caller's own cancellation must not be retried at all.
//
// A stub adapter stands in for the socket, so every assertion is about request COUNTS and
// timing rather than about a live backend.

import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';

/// Records every request and answers from a scripted queue of outcomes.
class _StubAdapter implements HttpClientAdapter {
  final List<String> requests = [];

  /// Per-path outcomes, consumed in order. A [DioException] is thrown, anything else is
  /// returned as the JSON body. The last entry repeats once the queue runs dry.
  final Map<String, List<Object>> script;

  /// Held open until completed, to keep a request "in flight" for the coalescing tests.
  Completer<void>? gate;

  _StubAdapter(this.script);

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requests.add(options.uri.toString());
    if (gate != null) await gate!.future;
    final queue = script[options.path] ?? const [];
    final outcome = queue.length > 1 ? queue.removeAt(0) : (queue.isEmpty ? <String, dynamic>{} : queue.first);
    if (outcome is DioException) throw outcome;
    return ResponseBody.fromString(
      jsonEncode(outcome),
      200,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

DioException _timeout() => DioException(
      requestOptions: RequestOptions(path: '/x'),
      type: DioExceptionType.receiveTimeout,
    );

DioException _status(int code) => DioException(
      requestOptions: RequestOptions(path: '/x'),
      type: DioExceptionType.badResponse,
      response: Response<dynamic>(requestOptions: RequestOptions(path: '/x'), statusCode: code),
    );

DioClient _client(_StubAdapter adapter) {
  final dio = Dio(BaseOptions(baseUrl: 'https://backend.test'));
  dio.httpClientAdapter = adapter;
  return DioClient(dio: dio);
}

void main() {
  group('isTransient', () {
    test('a request that never got a considered answer is worth retrying', () {
      expect(DioClient.isTransient(_timeout()), isTrue);
      expect(
        DioClient.isTransient(DioException(
          requestOptions: RequestOptions(path: '/x'),
          type: DioExceptionType.connectionError,
        )),
        isTrue,
      );
      // A restarting container behind the edge.
      expect(DioClient.isTransient(_status(502)), isTrue);
    });

    test("a 4xx is the server's answer, not a glitch — repeating it wastes battery", () {
      expect(DioClient.isTransient(_status(404)), isFalse);
      expect(DioClient.isTransient(_status(429)), isFalse);
    });

    test('a cancellation is the caller\'s own decision', () {
      expect(
        DioClient.isTransient(DioException(
          requestOptions: RequestOptions(path: '/x'),
          type: DioExceptionType.cancel,
        )),
        isFalse,
      );
    });

    test('a non-Dio error is not retried', () {
      expect(DioClient.isTransient(StateError('boom')), isFalse);
    });
  });

  group('retryDelay', () {
    test('grows exponentially', () {
      final a = DioClient.retryDelay(0);
      final b = DioClient.retryDelay(1);
      final c = DioClient.retryDelay(2);
      expect(b.inMilliseconds, greaterThan(a.inMilliseconds));
      expect(c.inMilliseconds, greaterThan(b.inMilliseconds));
      expect(a.inMilliseconds, greaterThanOrEqualTo(DioClient.retryBackoff.inMilliseconds));
    });

    test('jitter spreads a burst that failed together', () {
      expect(
        DioClient.retryDelay(0, jitterSeed: 1).inMilliseconds,
        isNot(DioClient.retryDelay(0, jitterSeed: 77).inMilliseconds),
      );
    });
  });

  group('requestKey', () {
    test('is order-independent, so two callers spelling the query differently still share', () {
      expect(
        DioClient.requestKey('/forecast', const {'lat': 52.5, 'lon': 13.4}),
        DioClient.requestKey('/forecast', const {'lon': 13.4, 'lat': 52.5}),
      );
    });

    test('separates different queries and bare urls', () {
      expect(
        DioClient.requestKey('/forecast', const {'lat': 52.5}),
        isNot(DioClient.requestKey('/forecast', const {'lat': 48.1})),
      );
      expect(DioClient.requestKey('/radar', null), '/radar');
      expect(DioClient.requestKey('/radar', const {}), '/radar');
    });
  });

  group('coalescing', () {
    test('identical concurrent GETs share one round trip', () async {
      final adapter = _StubAdapter({
        '/forecast': [
          {'ok': true},
        ],
      })
        ..gate = Completer<void>();
      final client = _client(adapter);

      final a = client.getJson('/forecast', query: const {'lat': 52.5, 'lon': 13.4});
      final b = client.getJson('/forecast', query: const {'lon': 13.4, 'lat': 52.5});
      adapter.gate!.complete();

      expect(await a, const {'ok': true});
      expect(await b, const {'ok': true});
      expect(adapter.requests.length, 1);
    });

    test('different queries are not merged', () async {
      final adapter = _StubAdapter({
        '/forecast': [
          {'ok': true},
        ],
      })
        ..gate = Completer<void>();
      final client = _client(adapter);

      final a = client.getJson('/forecast', query: const {'lat': 52.5});
      final b = client.getJson('/forecast', query: const {'lat': 48.1});
      adapter.gate!.complete();
      await Future.wait([a, b]);

      expect(adapter.requests.length, 2);
    });

    test('a completed request is NOT reused — that would defeat pull-to-refresh', () async {
      final adapter = _StubAdapter({
        '/forecast': [
          {'ok': true},
        ],
      });
      final client = _client(adapter);

      await client.getJson('/forecast', query: const {'lat': 52.5});
      await client.getJson('/forecast', query: const {'lat': 52.5});

      expect(adapter.requests.length, 2);
    });

    test('a cancellable request opts out, so one caller cannot abort another', () async {
      // The city-search typeahead cancels superseded keystrokes; sharing its future with
      // an uncancellable caller would take that caller down with it.
      final adapter = _StubAdapter({
        '/geocode': [
          {'results': <dynamic>[]},
        ],
      })
        ..gate = Completer<void>();
      final client = _client(adapter);

      final a = client.getJson('/geocode', query: const {'name': 'ber'}, cancel: CancelToken());
      final b = client.getJson('/geocode', query: const {'name': 'ber'}, cancel: CancelToken());
      adapter.gate!.complete();
      await Future.wait([a, b]);

      expect(adapter.requests.length, 2);
    });

    test('a failed request is cleared, so the next caller really retries', () async {
      final adapter = _StubAdapter({
        '/forecast': [_status(404)],
      });
      final client = _client(adapter);

      await expectLater(client.getJson('/forecast'), throwsA(isA<DioException>()));
      await expectLater(client.getJson('/forecast'), throwsA(isA<DioException>()));
      expect(adapter.requests.length, 2);
    });
  });

  group('retry', () {
    test('rides out a transient failure and returns the eventual success', () async {
      final adapter = _StubAdapter({
        '/forecast': [
          _timeout(),
          {'ok': true},
        ],
      });
      final client = _client(adapter);

      expect(await client.getJson('/forecast'), const {'ok': true});
      expect(adapter.requests.length, 2);
    });

    test('gives up after the cap instead of hammering a dead backend', () async {
      final adapter = _StubAdapter({
        '/forecast': [_timeout()],
      });
      final client = _client(adapter);

      await expectLater(client.getJson('/forecast'), throwsA(isA<DioException>()));
      expect(adapter.requests.length, DioClient.maxRetries + 1);
    });

    test('does not retry a 4xx', () async {
      final adapter = _StubAdapter({
        '/forecast': [_status(400)],
      });
      final client = _client(adapter);

      await expectLater(client.getJson('/forecast'), throwsA(isA<DioException>()));
      expect(adapter.requests.length, 1);
    });
  });

  test('beacon never throws, whatever the endpoint does', () async {
    final adapter = _StubAdapter({
      '/api/feedback': [_status(500)],
    });
    final client = _client(adapter);
    await expectLater(client.beacon('/api/feedback', const {'slug': 'berlin'}), completes);
  });
}
