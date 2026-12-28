import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../features/severe/domain/alerts.dart';
import '../../features/severe/domain/official_warning.dart';
import '../../features/weather/domain/entities/weather_entities.dart';
import '../../features/weather/presentation/providers/weather_providers.dart';
import '../home_widget/widget_sync.dart';
import '../l10n/locale_provider.dart';
import '../../core/utils/units.dart';
import '../l10n/app_localizations.dart';
import '../providers/app_providers.dart';
import 'briefing_preferences.dart';
import 'briefing_copy.dart';

/// Invisible host that bridges live weather data to the [NotificationService].
///
/// Mount it once, high in the tree (it renders [child] verbatim). It:
///  - listens to [forecastProvider] + [airQualityProvider] and, whenever fresh
///    data arrives, recomputes [deriveAlerts] and calls `syncAlerts` (which
///    dedupes, so a steady alert won't re-notify every refresh);
///  - maintains a localized daily reminder without repeating stale forecasts.
///
/// Side effects live in `ref.listen` callbacks and a post-frame hook — never in
/// `build()` per frame — so home_screen's per-frame alert rebuild is unaffected.
class NotificationController extends ConsumerStatefulWidget {
  const NotificationController({super.key, required this.child});

  final Widget child;

  @override
  ConsumerState<NotificationController> createState() => _NotificationControllerState();
}

class _NotificationControllerState extends ConsumerState<NotificationController> {
  String? _briefingKey;
  Future<void> _briefingQueue = Future<void>.value();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _syncBriefing();
    });
  }

  String _t(String key) => AppLocalizations(_lang).t(key);

  String get _lang {
    final l = Localizations.maybeLocaleOf(context);
    return l?.languageCode ?? 'en';
  }

  void _onData(Forecast forecast) {
    final air = ref.read(airQualityProvider).asData?.value;
    final alerts = deriveAlerts(forecast, air);
    final place = ref.read(selectedPlaceProvider);
    final service = ref.read(notificationServiceProvider);
    // Raise notifications for newly-appeared alerts (deduped inside the service).
    service.syncAlerts(alerts, _t, placeName: place.name);
    _refreshWidget();
  }

  /// Pushes the latest forecast to the home-screen widget (change-diffed inside
  /// WidgetSync, so a no-op when nothing visible changed). Called on new forecast
  /// data AND when units/language change — those reformat the widget text without
  /// refetching the forecast.
  void _refreshWidget() {
    final f = ref.read(forecastProvider).asData?.value;
    if (f == null) return;
    WidgetSync.update(f, ref.read(selectedPlaceProvider), ref.read(unitsProvider), _lang);
  }

  void _syncBriefing() {
    final prefs = ref.read(briefingPreferencesProvider);
    final copy = briefingCopy[_lang] ?? briefingCopy['en']!;
    final key = '${prefs.enabled}:${prefs.minutes}:$_lang';
    if (key == _briefingKey) return;
    _briefingKey = key;
    final service = ref.read(notificationServiceProvider);
    // Serialize changes so a slow old schedule cannot overwrite a later disable.
    _briefingQueue = _briefingQueue.then((_) async {
      if (!prefs.enabled) {
        await service.cancelDailyBriefing();
      } else {
        await service.scheduleDailyBriefing(
          hour: prefs.minutes ~/ 60,
          minute: prefs.minutes % 60,
          title: copy.$1,
          body: copy.$2,
        );
      }
    }).catchError((Object error) {
      if (_briefingKey == key) _briefingKey = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    // ref.listen fires only when the async value actually changes — not per
    // frame — making this the correct place to trigger notification side effects.
    ref.listen<AsyncValue<Forecast>>(forecastProvider, (prev, next) {
      final f = next.asData?.value;
      if (f != null) _onData(f);
    });
    // Re-evaluate when air quality lands after the forecast (alerts depend on it).
    ref.listen<AsyncValue<AirQuality>>(airQualityProvider, (prev, next) {
      if (next.asData?.value == null) return;
      final f = ref.read(forecastProvider).asData?.value;
      if (f != null) _onData(f);
    });
    // Push OFFICIAL warnings as soon as they arrive — these are real government
    // warnings (deduped inside the service), separate from the derived estimates.
    ref.listen<AsyncValue<List<OfficialWarning>>>(officialWarningsProvider, (prev, next) {
      final warnings = next.asData?.value;
      if (warnings == null || warnings.isEmpty) return;
      final place = ref.read(selectedPlaceProvider);
      ref.read(notificationServiceProvider).syncWarnings(warnings, placeName: place.name);
    });
    // Reformat the widget when the user switches units or language (no refetch).
    ref.listen<UnitSystem>(unitsProvider, (_, _) => _refreshWidget());
    ref.listen<Locale?>(localeProvider, (_, _) => _refreshWidget());
    ref.listen<BriefingPreferences>(briefingPreferencesProvider, (_, _) => _syncBriefing());

    return widget.child;
  }
}
