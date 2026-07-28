/// Build-time configuration read from `--dart-define` environment values.
///
/// Nothing here is a committed secret: the API key defaults to empty, and the
/// app is fully functional (using on-device rule logic) when it is absent. To
/// enable the real Claude-backed copilot, build with a key:
///
/// ```sh
/// flutter run --dart-define=COPILOT_LLM_API_KEY=sk-ant-...
/// ```
///
/// That is enough — [copilotLlmEndpoint] and [copilotLlmModel] default to the
/// Anthropic Messages API and Claude Opus 4.8, and [copilotBackend] defaults to
/// `auto` (LLM when a key is present, rule engine otherwise).
///
/// Security: shipping an API key inside a client app makes it extractable. For
/// production, stand up a thin proxy that injects the key server-side and point
/// `COPILOT_LLM_ENDPOINT` at it (the request shape is the Anthropic Messages
/// API). Keep real keys out of the repository — pass them via CI secrets or a
/// local untracked `--dart-define-from-file` JSON.
///
/// ```sh
/// flutter run \
///   --dart-define=COPILOT_LLM_ENDPOINT=https://your-proxy.example.com/v1/messages \
///   --dart-define=COPILOT_LLM_API_KEY=sk-ant-... \
///   --dart-define=COPILOT_LLM_MODEL=claude-sonnet-4-6   # optional: lower latency/cost
/// ```
class AppConfig {
  const AppConfig._();

  /// WEATHERVIO backend base (mirrors WeathervioApi.base) — the app routes its copilot
  /// LLM call through the backend's keyed passthrough so the Anthropic key lives ONLY
  /// in the backend, never in the app bundle.
  static const String weatherApiBase = String.fromEnvironment(
    'WEATHERVIO_API',
    defaultValue: 'http://localhost:8080/api/v1',
  );

  /// Anthropic Messages endpoint the [LlmCopilotBackend] POSTs to. Defaults to the
  /// backend's keyed passthrough (/llm/anthropic); set COPILOT_LLM_ENDPOINT to hit a
  /// provider directly (not recommended — would put the key in the bundle).
  static const String copilotLlmEndpoint = String.fromEnvironment(
    'COPILOT_LLM_ENDPOINT',
    defaultValue: '$weatherApiBase/llm/anthropic',
  );

  /// Sent as the `x-api-key` header. When the endpoint is the backend passthrough the
  /// backend injects the REAL key and ignores this, so a non-empty placeholder simply
  /// keeps the LLM backend "configured". Set COPILOT_LLM_API_KEY="" to force the rule engine.
  static const String copilotLlmApiKey = String.fromEnvironment(
    'COPILOT_LLM_API_KEY',
    defaultValue: 'via-weathervio-backend',
  );

  /// Claude model id. Defaults to the most capable model; can be lowered to
  /// `claude-sonnet-4-6` or `claude-haiku-4-5` for lower latency/cost.
  static const String copilotLlmModel = String.fromEnvironment(
    'COPILOT_LLM_MODEL',
    defaultValue: 'claude-opus-4-8',
  );

  /// Selects which copilot backend the app wires up. Recognised values:
  /// `auto` (default — LLM when a key is configured, else rule), `llm`, `rule`.
  static const String copilotBackend = String.fromEnvironment(
    'COPILOT_BACKEND',
    defaultValue: 'auto',
  );

  /// True only when both an endpoint and a key are present. The LLM backend
  /// uses this to decide whether it may attempt a network call; otherwise it
  /// stays purely on the rule engine.
  static bool get isLlmConfigured =>
      copilotLlmEndpoint.isNotEmpty && copilotLlmApiKey.isNotEmpty;

  /// Fails before the first widget is rendered if a production build would send
  /// weather, location or copilot data over cleartext HTTP. Android also enforces
  /// this in XML; this platform-independent check protects iOS/web and bad defines.
  static void enforceSecureTransport({required bool release}) {
    if (!release) return;
    final endpoints = <String>[
      weatherApiBase,
      if (isLlmConfigured) copilotLlmEndpoint,
    ];
    final insecure = endpoints
        .where((value) {
          final uri = Uri.tryParse(value);
          return uri != null && uri.scheme.toLowerCase() == 'http';
        })
        .toList(growable: false);
    if (insecure.isNotEmpty) {
      throw StateError(
        'Release endpoints must use HTTPS. Insecure configuration: '
        '${insecure.join(', ')}',
      );
    }
  }
}
