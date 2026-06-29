import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../core/l10n/app_localizations.dart';
import '../core/l10n/locale_provider.dart';
import '../core/notifications/notification_controller.dart';
import '../core/theme/app_colors.dart';
import '../core/theme/app_theme.dart';
import '../core/theme/theme_mode_provider.dart';
import '../features/weather/presentation/providers/weather_providers.dart';
import '../shell/main_shell.dart';

class WeathervioApp extends ConsumerWidget {
  const WeathervioApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final locale = ref.watch(localeProvider);
    final themeMode = ref.watch(themeModeProvider);

    // Keep intl (dates, months, weekdays, numbers) in sync with the active
    // language — falling back to the system locale, then English.
    final system = WidgetsBinding.instance.platformDispatcher.locale.languageCode;
    final effective = locale?.languageCode ?? system;
    final resolved =
        AppLocalizations.supportedCodes.contains(effective) ? effective : 'en';
    Intl.defaultLocale = resolved;

    // Re-localize saved places (current + recents) to the active language so
    // their region/country subtitles never read in a stale or mixed language.
    // Idempotent per language; runs after build, once the locale is known.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(selectedPlaceProvider.notifier).ensureLocalized(resolved);
      ref.read(recentsProvider.notifier).ensureLocalized(resolved);
    });

    return MaterialApp(
      title: 'WEATHERVIO',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: themeMode,
      locale: locale, // null → follow the device language automatically
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      // NotificationController sits just below MaterialApp so it can read the
      // active Localizations; it raises severe-alert + daily-briefing
      // notifications as live weather data arrives, then renders the shell.
      home: const _Root(),
    );
  }
}

/// Binds the runtime [AppColors] palette to the brightness MaterialApp actually
/// resolved (manual choice or, for ThemeMode.system, the device setting) and
/// remounts the shell when it flips so every AppColors-based widget — which read
/// a static getter, not an InheritedWidget — re-reads the new palette.
class _Root extends StatelessWidget {
  const _Root();

  @override
  Widget build(BuildContext context) {
    final brightness = Theme.of(context).brightness;
    AppColors.active =
        brightness == Brightness.light ? AppColors.light : AppColors.dark;
    return NotificationController(
      child: KeyedSubtree(
        key: ValueKey(brightness),
        child: const MainShell(),
      ),
    );
  }
}
