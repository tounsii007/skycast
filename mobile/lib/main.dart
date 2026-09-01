import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'app/app.dart';
import 'core/notifications/local_notification_service.dart';
import 'core/notifications/notification_service.dart';
import 'core/config/app_config.dart';
import 'core/providers/app_providers.dart';
import 'core/theme/app_theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // SECURITY: reject unsafe --dart-define endpoints before any network-capable
  // provider is created. Debug remains usable with the local HTTP emulator.
  AppConfig.enforceSecureTransport(release: kReleaseMode);
  SystemChrome.setSystemUIOverlayStyle(AppTheme.overlayStyle);
  await initializeDateFormatting(); // load date/month/weekday symbols for all locales
  final prefs = await SharedPreferences.getInstance();

  // Local notifications: real delivery on mobile, no-op on web (no native
  // plugin). init() sets up channels + the timezone DB but does NOT prompt for
  // OS permission — that's requested later from a user gesture. Failures here
  // are swallowed inside the service so they never block startup.
  final NotificationService notifications = kIsWeb
      ? const NoopNotificationService()
      : LocalNotificationService(prefs);
  await notifications.init();

  runApp(
    ProviderScope(
      retry: appRetry,
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        notificationServiceProvider.overrideWithValue(notifications),
      ],
      child: const WeathervioApp(),
    ),
  );
}
