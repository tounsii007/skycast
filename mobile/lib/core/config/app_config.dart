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

  /// Anthropic Messages API endpoint the [LlmCopilotBackend] POSTs to. Defaults
  /// to the first-party API; override to target a proxy.
  static const String copilotLlmEndpoint = String.fromEnvironment(
    'COPILOT_LLM_ENDPOINT',
    defaultValue: 'https://api.anthropic.com/v1/messages',
  );

  /// API key sent as the `x-api-key` header. Empty = LLM disabled (rule engine).
  static const String copilotLlmApiKey =
      String.fromEnvironment('COPILOT_LLM_API_KEY');

  /// Claude model id. Defaults to the most capable model; can be lowered to
  /// `claude-sonnet-4-6` or `claude-haiku-4-5` for lower latency/cost.
  static const String copilotLlmModel = String.fromEnvironment(
    'COPILOT_LLM_MODEL',
    defaultValue: 'claude-opus-4-8',
  );

  /// Selects which copilot backend the app wires up. Recognised values:
  /// `auto` (default — LLM when a key is configured, else rule), `llm`, `rule`.
  static const String copilotBackend =
      String.fromEnvironment('COPILOT_BACKEND', defaultValue: 'auto');

  /// True only when both an endpoint and a key are present. The LLM backend
  /// uses this to decide whether it may attempt a network call; otherwise it
  /// stays purely on the rule engine.
  static bool get isLlmConfigured =>
      copilotLlmEndpoint.isNotEmpty && copilotLlmApiKey.isNotEmpty;
}
