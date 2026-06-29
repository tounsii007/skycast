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

/// Invisible host that bridges live weather data to the [NotificationService].
///
/// Mount it once, high in the tree (it renders [child] verbatim). It:
///  - listens to [forecastProvider] + [airQualityProvider] and, whenever fresh
///    data arrives, recomputes [deriveAlerts] and calls `syncAlerts` (which
///    dedupes, so a steady alert won't re-notify every refresh);
///  - schedules the daily briefing once, after the first forecast loads, using
///    the last-known place + that forecast.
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
  bool _briefingScheduled = false;

  /// Morning-briefing fire time (local). 7:00 is a sensible default; a future
  /// settings toggle can make this user-configurable.
  static const _briefingHour = 7;
  static const _briefingMinute = 0;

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
    _maybeScheduleBriefing(forecast, alerts);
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

  void _maybeScheduleBriefing(Forecast forecast, List<WeatherAlert> alerts) {
    if (_briefingScheduled) return;
    _briefingScheduled = true;
    final place = ref.read(selectedPlaceProvider);
    final service = ref.read(notificationServiceProvider);
    service.scheduleDailyBriefing(
      hour: _briefingHour,
      minute: _briefingMinute,
      title: '${_t('sec.aiSummary')} · ${place.name}',
      body: _briefingBody(forecast, alerts),
    );
  }

  /// Compact, dependency-free briefing line built from the forecast + derived
  /// alerts, localized via the existing alert/label keys. Deliberately does NOT
  /// touch the copilot engine so the two features stay decoupled.
  String _briefingBody(Forecast forecast, List<WeatherAlert> alerts) {
    if (forecast.daily.isEmpty) {
      return _t('lbl.today');
    }
    final today = forecast.daily.first;
    final hi = today.tempMax.round();
    final lo = today.tempMin.round();
    final headline = alerts.isEmpty
        ? _t('lbl.allClear')
        : '${alerts.first.icon} ${_t(alerts.first.titleKey)}';
    return '$headline · ${_t('lbl.today')} $hi° / $lo°';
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

    return widget.child;
  }
}
