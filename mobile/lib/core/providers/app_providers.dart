import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../network/dio_client.dart';
import '../network/json_cache.dart';
import '../network/weathervio_api.dart';
import '../network/warnings_api.dart';
import '../notifications/notification_service.dart';
import '../../features/ai/domain/copilot_backend.dart';
import '../../features/weather/data/datasources/open_meteo_api.dart';
import '../../features/weather/data/repositories/weather_repository_impl.dart';
import '../../features/weather/domain/repositories/weather_repository.dart';

/// How the provider layer retries a load that threw.
///
/// Riverpod's own default retries anything that is not an [Error] TEN times with
/// exponential backoff — roughly 40 s of silent loading before a screen admits it
/// failed. Stacked on [DioClient]'s three attempts per request that is up to thirty
/// round trips, on a phone that most likely has no signal at all: a very long spinner
/// bought with the user's battery.
///
/// So a network failure is not retried here at all. By the time it arrives, the request
/// was already retried where retrying is cheap and targeted (transient failures only,
/// with jitter), and the offline cache was already asked for its last good copy. What
/// is left is an answer, and the screen should show it. Everything else — a platform
/// channel that was not ready, a plugin that raced startup — keeps a bounded default.
Duration? appRetry(int retryCount, Object error) {
  if (error is DioException) return null;
  return ProviderContainer.defaultRetry(retryCount, error, maxRetries: 3);
}

/// Overridden in main() once SharedPreferences has loaded.
final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError('sharedPreferencesProvider must be overridden'),
);

/// The app's local-notification surface. Overridden in main() with a
/// fully-initialized implementation (LocalNotificationService on mobile,
/// NoopNotificationService on web/tests). Defaults to the no-op so any code
/// path that forgets to override still runs without crashing.
final notificationServiceProvider = Provider<NotificationService>(
  (ref) => const NoopNotificationService(),
);

final dioClientProvider = Provider<DioClient>((ref) => DioClient());

/// Last-good-copy store for upstream payloads, so a data screen that loses the
/// network shows the previous answer instead of an error page. See [JsonCache].
final jsonCacheProvider = Provider<JsonCache>(
  (ref) => JsonCache(ref.read(sharedPreferencesProvider)),
);

/// Which screens are currently showing a saved copy, and when that copy was written.
///
/// Keyed by a short screen tag ('forecast', 'climate', …) rather than a single global
/// flag: the phone can perfectly well have a fresh forecast and a saved climatology at
/// the same time, and a banner over the wrong screen is worse than none.
class OfflineStatusNotifier extends Notifier<Map<String, DateTime>> {
  @override
  Map<String, DateTime> build() => const {};

  /// Records the outcome of one screen's load. [savedAt] is null when the screen got a
  /// fresh answer, which clears its banner.
  void report(String tag, DateTime? savedAt) {
    if (savedAt == null) {
      if (!state.containsKey(tag)) return;
      state = {...state}..remove(tag);
      return;
    }
    if (state[tag] == savedAt) return;
    state = {...state, tag: savedAt};
  }
}

final offlineStatusProvider =
    NotifierProvider<OfflineStatusNotifier, Map<String, DateTime>>(OfflineStatusNotifier.new);

final openMeteoApiProvider = Provider<OpenMeteoApi>(
  (ref) => OpenMeteoApi(ref.read(dioClientProvider)),
);

final weathervioApiProvider = Provider<WeathervioApi>(
  (ref) => WeathervioApi(ref.read(dioClientProvider)),
);

/// Client for OFFICIAL warnings (the keyless Next.js `/api/warnings` endpoint).
final warningsApiProvider = Provider<WarningsApi>(
  (ref) => WarningsApi(ref.read(dioClientProvider)),
);

final weatherRepositoryProvider = Provider<WeatherRepository>(
  (ref) => WeatherRepositoryImpl(ref.read(openMeteoApiProvider), ref.read(weathervioApiProvider)),
);

/// The active copilot answer backend. With no key configured it resolves to
/// [RuleCopilotBackend] (identical to calling the engine free functions
/// directly); supplying `--dart-define=COPILOT_LLM_API_KEY=...` activates the
/// real Claude-backed [LlmCopilotBackend], whose tools are wired here to the
/// weather repository so it can geocode + fetch forecasts for any place.
final copilotBackendProvider = Provider<CopilotBackend>(
  (ref) => resolveCopilotBackend(
    tools: RepositoryCopilotTools(ref.read(weatherRepositoryProvider)),
  ),
);
