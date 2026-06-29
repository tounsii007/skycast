// Tests for the pluggable CopilotBackend layer in
// lib/features/ai/domain/copilot_backend.dart.
//
//  1. RuleCopilotBackend.answer/answerIntent return byte-identical strings to
//     the top-level answer()/answerIntent() for every intent and a set of
//     free-typed questions, in several languages.
//  2. resolveCopilotBackend() returns an LlmCopilotBackend by default — the
//     copilot routes through the backend's keyed passthrough (real key stays
//     server-side), so the default build is LLM-backed.
//  3. LlmCopilotBackend, when explicitly unconfigured (empty key), never touches
//     the network — its sync methods and the streaming path both yield the rule
//     engine's answer.
//  4. The LLM streaming tool-use loop (SSE transport): geocode → get_forecast →
//     a token-streamed grounded answer, conversation memory, transient retries,
//     and graceful fallback — all against a scripted fake transport (no key).

import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_backend.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_engine.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

const _intents = <String>[
  'rain', 'wear', 'outdoor', 'uv', 'air', 'allergy', 'wind',
  'tomorrow', 'week', 'temp', 'greeting', 'where', 'fallback',
];

const _questions = <String>[
  'do i need an umbrella',
  'what should i wear',
  'is it good for a run',
  'how is the uv',
  'is the air ok',
  'any pollen',
  'how windy is it',
  'what about tomorrow',
  'the week ahead',
  'is it hot',
  'hello',
  'which city',
  'completely unrelated gibberish',
];

CopilotContext buildContext(String lang, {AirQuality? air}) {
  final now = DateTime(2026, 6, 3, 12);
  return CopilotContext(
    lang: lang,
    units: UnitSystem.metric,
    air: air,
    place: const GeoPlace(
      id: 1,
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.40,
      country: 'Germany',
      countryCode: 'DE',
      timezone: 'Europe/Berlin',
    ),
    forecast: Forecast(
      latitude: 52.52,
      longitude: 13.40,
      timezone: 'Europe/Berlin',
      current: CurrentWeather(
        time: now,
        temperature: 22,
        apparentTemperature: 20,
        weatherCode: 61,
        isDay: true,
        windSpeed: 18,
        windDirection: 220,
        windGusts: 30,
        humidity: 60,
        pressure: 1012,
        precipitation: 0.4,
        cloudCover: 75,
        uvIndex: 7,
        visibility: 12000,
      ),
      hourly: [
        HourPoint(now.add(const Duration(hours: 1)), 21, 61, 70, true, 18),
        HourPoint(now.add(const Duration(hours: 3)), 20, 63, 80, true, 20),
      ],
      daily: [
        DayPoint(
          date: now,
          weatherCode: 61,
          tempMax: 24,
          tempMin: 14,
          precipitationProbability: 70,
          precipitationSum: 3,
          sunrise: now.subtract(const Duration(hours: 6)),
          sunset: now.add(const Duration(hours: 9)),
          uvIndexMax: 7,
          windSpeedMax: 28,
        ),
        DayPoint(
          date: now.add(const Duration(days: 1)),
          weatherCode: 2,
          tempMax: 26,
          tempMin: 15,
          precipitationProbability: 20,
          precipitationSum: 0,
          sunrise: now.add(const Duration(hours: 18)),
          sunset: now.add(const Duration(hours: 33)),
          uvIndexMax: 6,
          windSpeedMax: 20,
        ),
      ],
    ),
  );
}

/// A Dio adapter that replays scripted responses as **streamed SSE bodies**, so
/// the streaming tool-use loop can be tested end-to-end without a network/key.
class _ScriptedAdapter implements HttpClientAdapter {
  final List<({int code, String body})> _script;
  int _i = 0;
  _ScriptedAdapter(this._script);

  @override
  Future<ResponseBody> fetch(RequestOptions options,
      Stream<Uint8List>? requestStream, Future<void>? cancelFuture) async {
    final s = _script[_i < _script.length ? _i : _script.length - 1];
    _i++;
    final bytes = Uint8List.fromList(utf8.encode(s.body));
    return ResponseBody(
      Stream<Uint8List>.value(bytes),
      s.code,
      headers: {
        Headers.contentTypeHeader: const ['text/event-stream'],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

Dio _scriptedDio(
  List<({int code, String body})> script, {
  List<Map>? captured,
  List<Map<String, dynamic>>? headers,
}) {
  final dio = Dio();
  dio.httpClientAdapter = _ScriptedAdapter(script);
  if (captured != null || headers != null) {
    dio.interceptors.add(InterceptorsWrapper(onRequest: (o, h) {
      if (captured != null && o.data != null) {
        captured.add(jsonDecode(jsonEncode(o.data)) as Map);
      }
      if (headers != null) headers.add(Map<String, dynamic>.from(o.headers));
      h.next(o);
    }));
  }
  return dio;
}

/// Fake tools that record call counts and return canned data.
class _FakeTools implements CopilotTools {
  int geocodeCalls = 0;
  int forecastCalls = 0;
  int airCalls = 0;

  @override
  Future<List<GeoPlace>> geocode(String name, String lang) async {
    geocodeCalls++;
    return const [
      GeoPlace(
        id: 1,
        name: 'Tokyo',
        latitude: 35.68,
        longitude: 139.69,
        country: 'Japan',
        countryCode: 'JP',
        timezone: 'Asia/Tokyo',
      ),
    ];
  }

  @override
  Future<Forecast> forecast(double lat, double lon) async {
    forecastCalls++;
    return buildContext('en').forecast;
  }

  @override
  Future<AirQuality> airQuality(double lat, double lon) async {
    airCalls++;
    return const AirQuality(
        aqi: 42, pm25: 8, pm10: 12, ozone: 30, no2: 5, so2: 1, co: 100, pollen: {});
  }
}

/* --- helpers that build Anthropic Server-Sent-Event response turns --- */

String _evt(Map<String, dynamic> data) =>
    'event: ${data['type']}\ndata: ${jsonEncode(data)}\n\n';

String _toolUseTurn(String id, String name, Map<String, dynamic> input) =>
    _evt({
      'type': 'content_block_start',
      'index': 0,
      'content_block': {'type': 'tool_use', 'id': id, 'name': name},
    }) +
    _evt({
      'type': 'content_block_delta',
      'index': 0,
      'delta': {'type': 'input_json_delta', 'partial_json': jsonEncode(input)},
    }) +
    _evt({'type': 'content_block_stop', 'index': 0}) +
    _evt({
      'type': 'message_delta',
      'delta': {'stop_reason': 'tool_use'},
    }) +
    _evt({'type': 'message_stop'});

String _textTurn(List<String> chunks) {
  final b = StringBuffer();
  b.write(_evt({
    'type': 'content_block_start',
    'index': 0,
    'content_block': {'type': 'text'},
  }));
  for (final c in chunks) {
    b.write(_evt({
      'type': 'content_block_delta',
      'index': 0,
      'delta': {'type': 'text_delta', 'text': c},
    }));
  }
  b.write(_evt({'type': 'content_block_stop', 'index': 0}));
  b.write(_evt({
    'type': 'message_delta',
    'delta': {'stop_reason': 'end_turn'},
  }));
  b.write(_evt({'type': 'message_stop'}));
  return b.toString();
}

void main() {
  setUpAll(() async {
    await initializeDateFormatting();
  });

  group('RuleCopilotBackend is a behaviour-preserving delegate', () {
    const backend = RuleCopilotBackend();
    for (final lang in ['en', 'de', 'fr', 'ar']) {
      final ctx = buildContext(lang);

      test('answerIntent matches the engine exactly [lang=$lang]', () {
        for (final intent in _intents) {
          expect(backend.answerIntent(intent, ctx), answerIntent(intent, ctx),
              reason: 'intent "$intent" diverged for $lang');
        }
      });

      test('answer matches the engine exactly [lang=$lang]', () {
        for (final q in _questions) {
          expect(backend.answer(q, ctx), answer(q, ctx),
              reason: 'question "$q" diverged for $lang');
        }
      });
    }
  });

  test('resolveCopilotBackend defaults to LlmCopilotBackend (via backend passthrough)', () {
    // Copilot now routes through the keyed backend passthrough, so the default
    // build is LLM-backed (the backend injects the real key). The rule engine is
    // used only when explicitly unconfigured (COPILOT_LLM_API_KEY="").
    expect(resolveCopilotBackend(), isA<LlmCopilotBackend>());
  });

  group('LlmCopilotBackend stays on the rule engine when unconfigured', () {
    // Force the unconfigured state (empty key) — with the backend-passthrough
    // defaults LlmCopilotBackend() would otherwise be "configured".
    final llm = LlmCopilotBackend(apiKey: '');
    final ctx = buildContext('en');

    test('sync answer / answerIntent fall back to the rule engine', () {
      for (final intent in _intents) {
        expect(llm.answerIntent(intent, ctx), answerIntent(intent, ctx));
      }
      for (final q in _questions) {
        expect(llm.answer(q, ctx), answer(q, ctx));
      }
    });

    test('the streaming path falls back to the rule engine without throwing',
        () async {
      for (final q in _questions) {
        expect(await llm.answerAsync(q, ctx), answer(q, ctx),
            reason: 'streaming fallback diverged for "$q"');
      }
    });
  });

  group('LlmCopilotBackend streams a grounded answer via the tool loop', () {
    test('geocode → get_forecast → token-streamed answer in the asked language',
        () async {
      final captured = <Map>[];
      final headers = <Map<String, dynamic>>[];
      final tools = _FakeTools();
      final dio = _scriptedDio(
        [
          (code: 200, body: _toolUseTurn('t1', 'geocode', {'name': 'Tokyo'})),
          (
            code: 200,
            body: _toolUseTurn(
                't2', 'get_forecast', {'latitude': 35.68, 'longitude': 139.69})
          ),
          (code: 200, body: _textTurn(['In Tokio ', 'wird es morgen sonnig.'])),
        ],
        captured: captured,
        headers: headers,
      );
      final llm = LlmCopilotBackend(
        dio: dio,
        tools: tools,
        endpoint: 'https://api.test/v1/messages',
        apiKey: 'k-test',
        model: 'claude-opus-4-8',
        maxRetries: 0,
      );

      final chunks = <String>[];
      await for (final c in llm.answerStream(
          'Wie wird das Wetter morgen in Tokio?', buildContext('de'))) {
        chunks.add(c);
      }

      // Answer is grounded, in the asked language, and arrived incrementally.
      expect(chunks.join(), 'In Tokio wird es morgen sonnig.');
      expect(chunks.length, greaterThan(1),
          reason: 'the answer should stream in multiple chunks');
      expect(tools.geocodeCalls, 1);
      expect(tools.forecastCalls, 1);

      // Three round-trips, the conversation growing 1 → 3 → 5 messages.
      expect(captured.length, 3);
      expect((captured[0]['messages'] as List).length, 1);
      expect((captured[1]['messages'] as List).length, 3);
      expect((captured[2]['messages'] as List).length, 5);

      // Request shape: streaming, model, max_tokens, cached system, all tools.
      expect(captured[0]['stream'], true);
      expect(captured[0]['model'], 'claude-opus-4-8');
      expect(captured[0]['max_tokens'], 2048);
      expect(((captured[0]['system'] as List).first as Map)['cache_control'],
          {'type': 'ephemeral'});
      expect((captured[0]['tools'] as List).map((t) => (t as Map)['name']),
          containsAll(['geocode', 'get_forecast', 'get_air_quality']));

      expect(headers.first['x-api-key'], 'k-test');
      expect(headers.first['anthropic-version'], isNotEmpty);
      expect(((captured[0]['messages'] as List).first as Map)['content'].toString(),
          contains('Answer language: de'));
    });

    test('passes recent conversation turns as memory', () async {
      final captured = <Map>[];
      final dio = _scriptedDio(
        [(code: 200, body: _textTurn(['ok']))],
        captured: captured,
      );
      final llm = LlmCopilotBackend(
        dio: dio,
        tools: _FakeTools(),
        endpoint: 'https://api.test/v1/messages',
        apiKey: 'k-test',
        maxRetries: 0,
      );

      await llm.answerAsync('and tomorrow?', buildContext('en'), history: const [
        CopilotTurn('user', 'weather in Tokyo'),
        CopilotTurn('assistant', 'Sunny, 20°C.'),
      ]);

      final msgs = captured.first['messages'] as List;
      expect(msgs.length, 3);
      expect((msgs[0] as Map)['role'], 'user');
      expect((msgs[0] as Map)['content'], 'weather in Tokyo');
      expect((msgs[1] as Map)['role'], 'assistant');
      expect((msgs[1] as Map)['content'], 'Sunny, 20°C.');
      expect((msgs[2] as Map)['content'].toString(),
          contains('Question: and tomorrow?'));
    });

    test('retries a transient 529 then succeeds', () async {
      final dio = _scriptedDio([
        (code: 529, body: '{"type":"error"}'),
        (code: 200, body: _textTurn(['recovered'])),
      ]);
      final llm = LlmCopilotBackend(
        dio: dio,
        tools: _FakeTools(),
        endpoint: 'https://api.test/v1/messages',
        apiKey: 'k-test',
        maxRetries: 2,
        retryBaseMs: 1,
      );
      expect(await llm.answerAsync('is it hot', buildContext('en')), 'recovered');
    });

    test('a non-retryable failure falls back to the rule engine', () async {
      final dio = _scriptedDio([(code: 400, body: '{"type":"error"}')]);
      final llm = LlmCopilotBackend(
        dio: dio,
        tools: _FakeTools(),
        endpoint: 'https://api.test/v1/messages',
        apiKey: 'k-test',
        maxRetries: 0,
      );
      final ctx = buildContext('en');
      expect(await llm.answerAsync('is it hot', ctx), answer('is it hot', ctx));
    });

    test('no tools array is sent when no CopilotTools is wired', () async {
      final captured = <Map>[];
      final dio = _scriptedDio(
        [(code: 200, body: _textTurn(['ok']))],
        captured: captured,
      );
      final llm = LlmCopilotBackend(
        dio: dio,
        endpoint: 'https://api.test/v1/messages',
        apiKey: 'k-test',
        maxRetries: 0,
      );
      expect(await llm.answerAsync('hello there', buildContext('en')), 'ok');
      expect(captured.first.containsKey('tools'), isFalse);
    });
  });
}
