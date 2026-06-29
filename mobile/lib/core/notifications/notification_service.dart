import 'package:flutter/foundation.dart';

import '../../features/severe/domain/alerts.dart';
import '../../features/severe/domain/official_warning.dart';

/// Resolves an l10n key (e.g. `alert.storm.title`) to a string in the active
/// language. The notification layer is intentionally UI-string-agnostic: the
/// caller (which holds an [AppLocalizations]) passes this in so notification
/// copy stays localized without the service depending on the l10n tables.
typedef L10n = String Function(String key);

/// A localized, ready-to-display notification derived from a [WeatherAlert].
/// [body] already has the `{v}` placeholder interpolated.
@immutable
class AlertNotification {
  /// Stable per-alert id (`storm`, `flood`, …) — also the dedupe key and the
  /// platform notification id seed.
  final String id;
  final Severity severity;
  final String title;
  final String body;

  const AlertNotification({
    required this.id,
    required this.severity,
    required this.title,
    required this.body,
  });

  /// Builds the localized notification for [a]. Mirrors the interpolation the
  /// severe screen does (`l.t(detailKey).replaceAll('{v}', value)`), so the
  /// notification text matches what the user sees in-app.
  factory AlertNotification.fromAlert(WeatherAlert a, L10n t, {String? prefix}) {
    final detail = a.value == null
        ? t(a.detailKey)
        : t(a.detailKey).replaceAll('{v}', '${a.value}');
    final title = prefix == null || prefix.isEmpty
        ? '${a.icon} ${t(a.titleKey)}'
        : '${a.icon} ${t(a.titleKey)} · $prefix';
    return AlertNotification(id: a.id, severity: a.severity, title: title, body: detail);
  }

  /// Builds the notification for an OFFICIAL warning. Its title/detail are already
  /// localized by the server, so no l10n lookup is needed — only the icon + place
  /// prefix are added (mirroring [fromAlert]).
  factory AlertNotification.fromWarning(OfficialWarning w, {String? prefix}) {
    final title = prefix == null || prefix.isEmpty
        ? '${w.icon} ${w.title}'
        : '${w.icon} ${w.title} · $prefix';
    final body = w.detail.isNotEmpty ? w.detail : w.area;
    return AlertNotification(id: w.id, severity: w.severity, title: title, body: body);
  }
}

/// Local-notification surface for WEATHERVIO.
///
/// Two responsibilities:
///  1. Raise a notification when a freshly derived severe-weather [WeatherAlert]
///     appears (see [syncAlerts] / [showAlert]).
///  2. Schedule a once-a-day "morning briefing" notification ([scheduleDailyBriefing]).
///
/// Implementations:
///  - [LocalNotificationService] — real delivery via `flutter_local_notifications`.
///  - [NoopNotificationService]  — logging stub for web/tests and the safe
///    default until the OS permission has been granted and native config landed.
///
/// All methods are safe to call before [init] returns nothing useful; callers
/// should `await init()` once at startup (see `main.dart`).
abstract class NotificationService {
  /// Initializes plugins, channels and the timezone database. Idempotent.
  /// Does NOT prompt the user for permission — call [requestPermission] from a
  /// user gesture (e.g. the Settings → Notifications tile) instead.
  Future<void> init();

  /// Requests OS notification permission (Android 13+ POST_NOTIFICATIONS, iOS
  /// alert/badge/sound). Returns true when granted (or already granted), false
  /// when denied or unavailable. No-op stub returns false.
  Future<bool> requestPermission();

  /// Whether notifications are currently permitted. Best-effort; returns false
  /// when unknown.
  Future<bool> isPermitted();

  /// Shows a single alert notification immediately (no dedupe).
  Future<void> showAlert(AlertNotification n);

  /// Diffs [alerts] against the alerts already notified today and raises a
  /// notification only for newly-appeared ids, then persists the new id set.
  /// This is the hook called whenever a fresh forecast is derived, so a steady
  /// storm doesn't re-notify on every refresh. [translate] localizes titles and
  /// details. [placeName] is appended to the title for context when given.
  Future<void> syncAlerts(List<WeatherAlert> alerts, L10n translate, {String? placeName});

  /// Diffs OFFICIAL [warnings] against those already notified today and raises a
  /// notification only for newly-appeared ids (on a dedicated high-importance
  /// channel, separate from the forecast-derived alerts). Warnings arrive already
  /// localized, so no translate callback is needed. [placeName] is appended to the
  /// title for context when given. Best-effort; safe to call before init.
  Future<void> syncWarnings(List<OfficialWarning> warnings, {String? placeName});

  /// (Re)schedules a daily briefing notification at [hour]:[minute] local time
  /// with the given [title]/[body]. Pass an empty/identical schedule to refresh
  /// its contents. Implementations use a zoned daily-repeating trigger.
  Future<void> scheduleDailyBriefing({
    required int hour,
    required int minute,
    required String title,
    required String body,
  });

  /// Cancels the scheduled daily briefing (e.g. when the user turns it off).
  Future<void> cancelDailyBriefing();

  /// Cancels every pending/active notification owned by the app.
  Future<void> cancelAll();
}

/// No-op implementation: logs intent in debug, delivers nothing. Used on web and
/// in tests, and as the initial override so the app compiles and runs even
/// before the native AndroidManifest / Info.plist wiring is in place.
class NoopNotificationService implements NotificationService {
  const NoopNotificationService();

  void _log(String msg) {
    if (kDebugMode) debugPrint('[NoopNotificationService] $msg');
  }

  @override
  Future<void> init() async => _log('init (no-op)');

  @override
  Future<bool> requestPermission() async {
    _log('requestPermission -> false (no-op)');
    return false;
  }

  @override
  Future<bool> isPermitted() async => false;

  @override
  Future<void> showAlert(AlertNotification n) async =>
      _log('showAlert [${n.severity.name}] ${n.title} — ${n.body}');

  @override
  Future<void> syncAlerts(List<WeatherAlert> alerts, L10n translate, {String? placeName}) async =>
      _log('syncAlerts ${alerts.map((a) => a.id).toList()} @ ${placeName ?? '-'}');

  @override
  Future<void> syncWarnings(List<OfficialWarning> warnings, {String? placeName}) async =>
      _log('syncWarnings ${warnings.map((w) => w.id).toList()} @ ${placeName ?? '-'}');

  @override
  Future<void> scheduleDailyBriefing({
    required int hour,
    required int minute,
    required String title,
    required String body,
  }) async =>
      _log('scheduleDailyBriefing $hour:$minute "$title"');

  @override
  Future<void> cancelDailyBriefing() async => _log('cancelDailyBriefing (no-op)');

  @override
  Future<void> cancelAll() async => _log('cancelAll (no-op)');
}
