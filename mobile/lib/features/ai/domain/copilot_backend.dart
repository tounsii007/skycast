import 'dart:async';
import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart' show kReleaseMode;

import '../../../core/config/app_config.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/domain/repositories/weather_repository.dart';
import 'copilot_engine.dart';
import 'copilot_engine.dart' as engine;

/// Whether the LLM path may run with the given [endpoint]/[apiKey]. Guards the
/// key-embedding foot-gun: in a [release] build we refuse to send a key straight
/// to the first-party Anthropic API (that key would be extractable from the
/// shipped bundle) — production must route via a key-injecting proxy set through
/// COPILOT_LLM_ENDPOINT. Debug/profile builds may call the API directly so the
/// copilot can be developed locally. Pure + unit-tested.
bool llmKeyAllowed(String endpoint, String apiKey, {required bool release}) {
  if (endpoint.isEmpty || apiKey.isEmpty) return false;
  if (release && endpoint.contains('api.anthropic.com')) return false;
  return true;
}

/// One prior conversation turn, passed to the LLM as memory so follow-up
/// questions ("and tomorrow?", "what about there?") resolve in context.
class CopilotTurn {
  final String role; // 'user' | 'assistant'
  final String text;
  const CopilotTurn(this.role, this.text);
}

/// Pluggable strategy for turning a user's weather question into an answer.
///
/// The answer source can be swapped (on-device rules, or a hosted LLM) without
/// any caller — chips, the text box, or future notification briefings — having
/// to know which one is active. [answerStream] is the primary path (the UI
/// renders tokens as they arrive); [answer]/[answerIntent] are the synchronous
/// rule mirrors used by suggestion chips.
abstract class CopilotBackend {
  const CopilotBackend();

  /// Synchronous free-text answer. Mirrors top-level [answer].
  String answer(String question, CopilotContext ctx);

  /// Synchronous known-intent answer (suggestion chips). Mirrors [answerIntent].
  String answerIntent(String intent, CopilotContext ctx);

  /// Streams a free-text answer incrementally. The default yields the
  /// synchronous rule answer once; [LlmCopilotBackend] overrides it with a
  /// token-streamed, tool-using, grounded completion.
  Stream<String> answerStream(
    String question,
    CopilotContext ctx, {
    List<CopilotTurn> history = const [],
  }) async* {
    yield answer(question, ctx);
  }

  /// Convenience: the full answer as a single Future (drains [answerStream]).
  Future<String> answerAsync(
    String question,
    CopilotContext ctx, {
    List<CopilotTurn> history = const [],
  }) async {
    final buf = StringBuffer();
    await for (final chunk in answerStream(question, ctx, history: history)) {
      buf.write(chunk);
    }
    return buf.toString();
  }
}

/// The default backend: a thin, behaviour-preserving delegate to the rule
/// engine. Indistinguishable from calling the engine free functions directly.
class RuleCopilotBackend extends CopilotBackend {
  const RuleCopilotBackend();

  @override
  String answer(String question, CopilotContext ctx) =>
      engine.answer(question, ctx);

  @override
  String answerIntent(String intent, CopilotContext ctx) =>
      engine.answerIntent(intent, ctx);
}

/// Data-access seam the LLM backend uses to execute its tools. Abstract so it
/// can be faked in tests without a live network or a Riverpod container.
abstract class CopilotTools {
  Future<List<GeoPlace>> geocode(String name, String lang);
  Future<Forecast> forecast(double lat, double lon);
  Future<AirQuality> airQuality(double lat, double lon);
}

/// Wires [CopilotTools] to the app's [WeatherRepository] (Open-Meteo).
class RepositoryCopilotTools implements CopilotTools {
  final WeatherRepository _repo;
  const RepositoryCopilotTools(this._repo);

  @override
  Future<List<GeoPlace>> geocode(String name, String lang) =>
      _repo.geocode(name, language: lang);

  @override
  Future<Forecast> forecast(double lat, double lon) =>
      _repo.getForecast(lat, lon);

  @override
  Future<AirQuality> airQuality(double lat, double lon) =>
      _repo.getAirQuality(lat, lon);
}

class _ToolOutput {
  final String text;
  final bool isError;
  const _ToolOutput(this.text, {this.isError = false});
}

/// Accumulator for one streamed content block (text or tool_use).
class _StreamBlock {
  final String type; // 'text' | 'tool_use' | 'thinking' | ...
  final String? toolId;
  final String? toolName;
  final StringBuffer text = StringBuffer();
  final StringBuffer json = StringBuffer();
  _StreamBlock(this.type, {this.toolId, this.toolName});
}

/// A real Claude (Anthropic Messages API) copilot with **streaming tool use**.
///
/// Answers arbitrary weather questions — any city/country, any of the app's
/// languages — grounded in Open-Meteo data fetched via tools (geocode →
/// get_forecast / get_air_quality), streaming the final answer token-by-token,
/// remembering the conversation, and retrying transient upstream failures.
/// Safe by construction:
///
///  * Synchronous [answer]/[answerIntent] always return the rule engine's
///    result — chips stay instant and a network call never blocks the UI.
///  * [answerStream] falls back to the rule engine when unconfigured, on any
///    error before the first token, or when the model returns nothing. It never
///    throws to the caller.
///
/// No secret is embedded; the key is injected via `--dart-define`. Shipping a
/// key in a client app makes it extractable — for production point
/// [AppConfig.copilotLlmEndpoint] at a proxy that injects it server-side.
class LlmCopilotBackend extends CopilotBackend {
  final CopilotBackend _fallback;
  final CopilotTools? _tools;
  final Dio _dio;
  final String _endpoint;
  final String _apiKey;
  final String _model;
  final String _anthropicVersion;
  final int _maxRetries;
  final int _retryBaseMs;

  static const int _maxTurns = 5;
  static const int _maxTokens = 2048;
  static const int _maxHistory = 6;

  LlmCopilotBackend({
    CopilotBackend? fallback,
    CopilotTools? tools,
    Dio? dio,
    String? endpoint,
    String? apiKey,
    String? model,
    String anthropicVersion = '2023-06-01',
    int maxRetries = 2,
    int retryBaseMs = 350,
  })  : _fallback = fallback ?? const RuleCopilotBackend(),
        _tools = tools,
        _dio = dio ??
            Dio(BaseOptions(
              connectTimeout: const Duration(seconds: 10),
              receiveTimeout: const Duration(seconds: 60),
            )),
        _endpoint = endpoint ?? AppConfig.copilotLlmEndpoint,
        _apiKey = apiKey ?? AppConfig.copilotLlmApiKey,
        _model = model ?? AppConfig.copilotLlmModel,
        _anthropicVersion = anthropicVersion,
        _maxRetries = maxRetries,
        _retryBaseMs = retryBaseMs;

  bool get _configured => llmKeyAllowed(_endpoint, _apiKey, release: kReleaseMode);

  @override
  String answer(String question, CopilotContext ctx) =>
      _fallback.answer(question, ctx);

  @override
  String answerIntent(String intent, CopilotContext ctx) =>
      _fallback.answerIntent(intent, ctx);

  @override
  Stream<String> answerStream(
    String question,
    CopilotContext ctx, {
    List<CopilotTurn> history = const [],
  }) async* {
    final ruleReply = _fallback.answer(question, ctx);
    if (!_configured) {
      yield ruleReply;
      return;
    }

    final messages = <Map<String, dynamic>>[
      for (final t in _bounded(history))
        {'role': t.role == 'assistant' ? 'assistant' : 'user', 'content': t.text},
      {'role': 'user', 'content': _userPreamble(ctx, question)},
    ];

    var emitted = false;
    try {
      for (var turn = 0; turn < _maxTurns; turn++) {
        final response = await _openStream(messages);
        final byteStream = (response.data as ResponseBody).stream;
        final blocks = <int, _StreamBlock>{};
        String? stopReason;

        await for (final ev in _sseEvents(byteStream)) {
          switch (ev['type']) {
            case 'content_block_start':
              final cb = ev['content_block'];
              final idx = ev['index'];
              if (idx is int && cb is Map) {
                blocks[idx] = _StreamBlock(
                  cb['type'] as String? ?? '',
                  toolId: cb['id'] as String?,
                  toolName: cb['name'] as String?,
                );
              }
            case 'content_block_delta':
              final idx = ev['index'];
              final delta = ev['delta'];
              if (idx is int && delta is Map) {
                final b = blocks[idx];
                if (b == null) break;
                if (delta['type'] == 'text_delta') {
                  final txt = delta['text'] as String? ?? '';
                  b.text.write(txt);
                  if (b.type == 'text' && txt.isNotEmpty) {
                    emitted = true;
                    yield txt;
                  }
                } else if (delta['type'] == 'input_json_delta') {
                  b.json.write(delta['partial_json'] as String? ?? '');
                }
              }
            case 'message_delta':
              final d = ev['delta'];
              if (d is Map) stopReason = d['stop_reason'] as String?;
          }
        }

        if (stopReason == 'tool_use') {
          messages.add({'role': 'assistant', 'content': _rebuildAssistant(blocks)});
          final results = <Map<String, dynamic>>[];
          for (final b in blocks.values.where((b) => b.type == 'tool_use')) {
            final out = await _runTool(b.toolName, _safeJson(b.json.toString()), ctx);
            results.add({
              'type': 'tool_result',
              'tool_use_id': b.toolId,
              'content': out.text,
              if (out.isError) 'is_error': true,
            });
          }
          if (results.isEmpty) {
            if (!emitted) yield ruleReply;
            return;
          }
          messages.add({'role': 'user', 'content': results});
          continue;
        }

        // Terminal turn — text already streamed. If the model emitted no text
        // at all, surface the rule answer instead of an empty bubble.
        if (!emitted) {
          final t = _textFromBlocks(blocks).trim();
          yield t.isNotEmpty ? t : ruleReply;
        }
        return;
      }
      if (!emitted) yield ruleReply; // exceeded the tool-turn ceiling
    } catch (_) {
      // Any failure before the first token degrades to the rule answer; if we
      // already streamed text, just end the turn cleanly.
      if (!emitted) yield ruleReply;
    }
  }

  /// Opens a streaming POST, retrying transient failures (429/529/5xx, timeouts,
  /// connection errors) with exponential backoff that honours `retry-after`.
  Future<Response<dynamic>> _openStream(List<Map<String, dynamic>> messages) async {
    final body = {
      'model': _model,
      'max_tokens': _maxTokens,
      'stream': true,
      'system': [
        {
          'type': 'text',
          'text': _systemPrompt,
          'cache_control': {'type': 'ephemeral'},
        },
      ],
      if (_tools != null) 'tools': _toolDefs,
      'messages': messages,
    };
    final options = Options(
      responseType: ResponseType.stream,
      headers: {
        'x-api-key': _apiKey,
        'anthropic-version': _anthropicVersion,
        'content-type': 'application/json',
      },
    );

    DioException? last;
    for (var attempt = 0; attempt <= _maxRetries; attempt++) {
      try {
        return await _dio.post<dynamic>(_endpoint, data: body, options: options);
      } on DioException catch (e) {
        final code = e.response?.statusCode ?? 0;
        final transient = code == 429 ||
            code == 529 ||
            code >= 500 ||
            e.type == DioExceptionType.connectionTimeout ||
            e.type == DioExceptionType.connectionError ||
            e.type == DioExceptionType.receiveTimeout;
        if (!transient || attempt == _maxRetries) rethrow;
        last = e;
        final retryAfter =
            int.tryParse(e.response?.headers.value('retry-after') ?? '');
        final delayMs = retryAfter != null
            ? (retryAfter * 1000).clamp(0, 10000)
            : (_retryBaseMs * (1 << attempt)).clamp(0, 8000);
        await Future<void>.delayed(Duration(milliseconds: delayMs));
      }
    }
    throw last!;
  }

  /// Parses an Anthropic SSE byte stream into a stream of decoded `data` events.
  Stream<Map<String, dynamic>> _sseEvents(Stream<List<int>> bytes) async* {
    // Use the converters' `bind` rather than `Stream.transform`: the underlying
    // Dio stream is reified as Stream<Uint8List>, and transform() does a runtime
    // StreamTransformer<Uint8List,…> check that the List<int> utf8 decoder fails.
    final lines = const LineSplitter().bind(utf8.decoder.bind(bytes));
    final buf = StringBuffer();
    await for (final line in lines) {
      if (line.isEmpty) {
        final ev = _flush(buf);
        if (ev != null) yield ev;
      } else if (line.startsWith('data:')) {
        final d = line.substring(5).trimLeft();
        if (d != '[DONE]') buf.write(d);
      }
      // `event:` and other SSE fields are ignored — `data.type` drives dispatch.
    }
    final ev = _flush(buf);
    if (ev != null) yield ev;
  }

  Map<String, dynamic>? _flush(StringBuffer buf) {
    if (buf.isEmpty) return null;
    final raw = buf.toString();
    buf.clear();
    try {
      final j = jsonDecode(raw);
      return j is Map<String, dynamic> ? j : null;
    } catch (_) {
      return null;
    }
  }

  List<Map<String, dynamic>> _rebuildAssistant(Map<int, _StreamBlock> blocks) {
    final content = <Map<String, dynamic>>[];
    for (final i in blocks.keys.toList()..sort()) {
      final b = blocks[i]!;
      if (b.type == 'text' && b.text.isNotEmpty) {
        content.add({'type': 'text', 'text': b.text.toString()});
      } else if (b.type == 'tool_use') {
        content.add({
          'type': 'tool_use',
          'id': b.toolId,
          'name': b.toolName,
          'input': _safeJson(b.json.toString()),
        });
      }
    }
    return content;
  }

  String _textFromBlocks(Map<int, _StreamBlock> blocks) {
    final sb = StringBuffer();
    for (final i in blocks.keys.toList()..sort()) {
      if (blocks[i]!.type == 'text') sb.write(blocks[i]!.text);
    }
    return sb.toString();
  }

  List<CopilotTurn> _bounded(List<CopilotTurn> h) =>
      h.length <= _maxHistory ? h : h.sublist(h.length - _maxHistory);

  Future<_ToolOutput> _runTool(
      dynamic name, dynamic input, CopilotContext ctx) async {
    final tools = _tools;
    if (tools == null) {
      return const _ToolOutput('{"error":"tools unavailable"}', isError: true);
    }
    final args = input is Map ? input : const {};
    try {
      switch (name) {
        case 'geocode':
          final q = '${args['name'] ?? ''}'.trim();
          final places = await tools.geocode(q, ctx.lang);
          if (places.isEmpty) {
            return _ToolOutput(jsonEncode(
                {'results': [], 'note': 'No place found matching "$q".'}));
          }
          return _ToolOutput(
              jsonEncode({'results': places.take(5).map(_placeJson).toList()}));
        case 'get_forecast':
          final f = await tools.forecast(
              _toDouble(args['latitude']), _toDouble(args['longitude']));
          return _ToolOutput(_forecastJson(f, ctx));
        case 'get_air_quality':
          final a = await tools.airQuality(
              _toDouble(args['latitude']), _toDouble(args['longitude']));
          return _ToolOutput(_airJson(a));
        default:
          return _ToolOutput('{"error":"unknown tool $name"}', isError: true);
      }
    } catch (_) {
      return const _ToolOutput('{"error":"data unavailable"}', isError: true);
    }
  }

  String _userPreamble(CopilotContext ctx, String question) {
    final u = ctx.units;
    final c = ctx.forecast.current;
    final p = ctx.place;
    final loc = [p.name, p.admin1, p.country]
        .whereType<String>()
        .where((s) => s.isNotEmpty)
        .join(', ');
    return '[Context — for your reference; do not echo it back verbatim]\n'
        'Now: ${c.time.toIso8601String()} (timezone ${ctx.forecast.timezone})\n'
        'Selected location: $loc (lat ${p.latitude}, lon ${p.longitude})\n'
        'Current conditions there: ${weatherInfo(c.weatherCode).label}, '
        '${toTemp(c.temperature, u).round()}${tempUnit(u)}, '
        'feels ${toTemp(c.apparentTemperature, u).round()}${tempUnit(u)}, '
        'humidity ${c.humidity}%, '
        // English on purpose: this is the model's own context block, not a reader's
        // sentence, and the answer language is stated separately below.
        'wind ${toSpeed(c.windSpeed, u).round()} ${speedUnit(u)} ${compass(c.windDirection, null)}, '
        'UV ${c.uvIndex.round()}\n'
        'Units: temperature ${tempUnit(u)}, wind speed ${speedUnit(u)}\n'
        'Answer language: ${ctx.lang}\n\n'
        'Question: $question';
  }

  Map<String, dynamic> _placeJson(GeoPlace p) => {
        'name': p.name,
        if (p.admin1 != null && p.admin1!.isNotEmpty) 'region': p.admin1,
        'country': p.country,
        'country_code': p.countryCode,
        'latitude': p.latitude,
        'longitude': p.longitude,
        'timezone': p.timezone,
        if (p.population != null) 'population': p.population,
      };

  String _forecastJson(Forecast f, CopilotContext ctx) {
    final u = ctx.units;
    final c = f.current;
    final now = c.time;
    String cond(int code) => weatherInfo(code).label;

    final hourly = f.hourly
        .where((h) => !h.time.isBefore(now.subtract(const Duration(hours: 1))))
        .take(24)
        .map((h) => {
              'time': h.time.toIso8601String(),
              'temp': toTemp(h.temperature, u).round(),
              'condition': cond(h.weatherCode),
              'precip_prob_pct': h.precipitationProbability,
            })
        .toList();

    final daily = f.daily
        .take(7)
        .map((d) => {
              'date': d.date.toIso8601String().split('T').first,
              'condition': cond(d.weatherCode),
              'high': toTemp(d.tempMax, u).round(),
              'low': toTemp(d.tempMin, u).round(),
              'precip_prob_pct': d.precipitationProbability,
              'uv_index_max': d.uvIndexMax.round(),
              'sunrise': d.sunrise.toIso8601String(),
              'sunset': d.sunset.toIso8601String(),
            })
        .toList();

    return jsonEncode({
      'units': {'temperature': tempUnit(u), 'wind_speed': speedUnit(u)},
      'timezone': f.timezone,
      'local_time_now': now.toIso8601String(),
      'current': {
        'condition': cond(c.weatherCode),
        'temperature': toTemp(c.temperature, u).round(),
        'feels_like': toTemp(c.apparentTemperature, u).round(),
        'humidity_pct': c.humidity,
        'wind_speed': toSpeed(c.windSpeed, u).round(),
        // Part of the backend's JSON schema — a localised token here would be a
        // silent contract change.
        'wind_direction': compass(c.windDirection, null),
        'wind_gusts': toSpeed(c.windGusts, u).round(),
        'uv_index': c.uvIndex.round(),
        'is_day': c.isDay,
      },
      'hourly_next_24h': hourly,
      'daily_next_7d': daily,
    });
  }

  String _airJson(AirQuality a) {
    final pollen = a.pollen.entries
        .where((e) => e.value > 0)
        .map((e) => {'type': e.key, 'grains_per_m3': e.value.round()})
        .toList();
    return jsonEncode({
      'us_aqi': a.aqi.round(),
      'category': localizedAqiBand(a.aqi, 'en'),
      'pm2_5': a.pm25.round(),
      'pm10': a.pm10.round(),
      'ozone': a.ozone.round(),
      'no2': a.no2.round(),
      'so2': a.so2.round(),
      'co': a.co.round(),
      'pollen': pollen,
    });
  }

  static double _toDouble(dynamic v) =>
      v is num ? v.toDouble() : double.tryParse('$v') ?? 0;

  Map<String, dynamic> _safeJson(String s) {
    if (s.trim().isEmpty) return {};
    try {
      final j = jsonDecode(s);
      return j is Map<String, dynamic> ? j : {};
    } catch (_) {
      return {};
    }
  }
}

/// Tool schemas advertised to the model. Stable and deterministic so they sit in
/// the cached request prefix.
final List<Map<String, dynamic>> _toolDefs = [
  {
    'name': 'geocode',
    'description':
        'Resolve a place name (city, town, region, country, or landmark) to its '
            'latitude/longitude and country. Call this FIRST whenever the user '
            'asks about any location other than their currently selected one, '
            "before fetching that place's forecast or air quality.",
    'input_schema': {
      'type': 'object',
      'properties': {
        'name': {
          'type': 'string',
          'description':
              'Place name to look up, e.g. "Tokyo", "Paris, France", "Bali".',
        },
      },
      'required': ['name'],
      'additionalProperties': false,
    },
  },
  {
    'name': 'get_forecast',
    'description':
        'Current conditions plus an hourly forecast (next 24 hours) and daily '
            'forecast (next 7 days) for a latitude/longitude. All values are '
            "already converted to the user's preferred units. Use coordinates "
            'from geocode, or the selected location coordinates in the context '
            'block.',
    'input_schema': {
      'type': 'object',
      'properties': {
        'latitude': {'type': 'number'},
        'longitude': {'type': 'number'},
      },
      'required': ['latitude', 'longitude'],
      'additionalProperties': false,
    },
  },
  {
    'name': 'get_air_quality',
    'description':
        'Current air quality (US AQI, PM2.5, PM10, ozone, NO2, SO2, CO) and '
            'pollen levels for a latitude/longitude. Use for questions about air '
            'quality, pollution, smog, or pollen/allergies.',
    'input_schema': {
      'type': 'object',
      'properties': {
        'latitude': {'type': 'number'},
        'longitude': {'type': 'number'},
      },
      'required': ['latitude', 'longitude'],
      'additionalProperties': false,
    },
  },
];

/// Stable system prompt (part of the cached prefix). English instructions; the
/// *answer* language is dictated per-request via the user message.
const String _systemPrompt = '''
You are WEATHERVIO's in-app weather assistant. You help users with weather anywhere in the world — any city, region, or country.

Follow these rules strictly:

1. GROUNDING — State weather facts (numbers, conditions, timing) ONLY from the context block in the user message or from tool results. Never invent, guess, or recall figures from memory. If the needed data isn't available even after using your tools, say so plainly instead of making something up.

2. LANGUAGE — Reply ONLY in the language given as "Answer language" (an ISO 639 code) in the user message. Match it exactly, including its script. Do not switch languages even if the question is written in a different one.

3. TOOLS — For the user's currently selected location's CURRENT conditions, answer directly from the context block. For ANY other place, or for hourly/daily forecasts or air quality not in the context, you MUST use tools: call geocode(name) to turn a place name into coordinates, then get_forecast(latitude, longitude) and/or get_air_quality(latitude, longitude). Tool values are already in the user's units — report them as given, never convert.

4. CONTEXT — Earlier turns of this conversation are included. Resolve follow-up questions ("and tomorrow?", "what about there?", "is it colder than here?") against them.

5. STYLE — Be concise, friendly and direct: usually one to three sentences. Lead with the answer. No preamble, no headings, no markdown. For an explicit multi-day request, a short day-by-day list is fine. Output only the final answer — no notes about your reasoning or which tools you used.

6. SCOPE & SAFETY — If a question isn't about weather, air quality, or what to wear/do given the weather, briefly say you only help with weather. Never present a forecast as an official warning; for severe weather, tell the user to follow local authorities.

7. DATES — Use the "Now" timestamp (and each location's local time from tool results) to resolve "today", "tonight", "tomorrow", "this weekend", and similar.''';

/// Resolves the active [CopilotBackend] from build configuration.
///
/// * `COPILOT_BACKEND=rule` → always the on-device rule engine.
/// * `COPILOT_BACKEND=llm`  → the LLM backend (still falls back to rules unless
///   a key/endpoint is configured).
/// * `COPILOT_BACKEND=auto` (default) → the LLM backend when a key is
///   configured, otherwise the rule engine.
///
/// [tools] is injected by the app (wired to the weather repository); without it
/// the LLM backend can still answer from context but cannot fetch other places.
CopilotBackend resolveCopilotBackend({CopilotTools? tools}) {
  switch (AppConfig.copilotBackend) {
    case 'llm':
      return LlmCopilotBackend(tools: tools);
    case 'rule':
      return const RuleCopilotBackend();
    case 'auto':
    default:
      return AppConfig.isLlmConfigured
          ? LlmCopilotBackend(tools: tools)
          : const RuleCopilotBackend();
  }
}
