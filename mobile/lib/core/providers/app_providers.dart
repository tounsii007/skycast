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
