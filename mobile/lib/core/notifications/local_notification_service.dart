import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_timezone/flutter_timezone.dart';
import 'package:timezone/data/latest.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

import '../../features/severe/domain/alerts.dart';
import '../../features/severe/domain/official_warning.dart';
import 'notification_service.dart';

/// Real local-notification delivery backed by `flutter_local_notifications`
/// (+ `timezone` for the zoned daily briefing).
///
/// Channels & ids:
///  - Severe alerts post to the high-importance `skycast_alerts` channel; each
///    alert id maps to a stable integer so re-posting the same alert updates
///    rather than stacks.
///  - The daily briefing posts to the default-importance `skycast_briefing`
///    channel under a single fixed id ([_briefingId]).
///
/// Native config for on-device delivery is wired:
/// `android/app/src/main/AndroidManifest.xml` (notification receivers +
/// POST_NOTIFICATIONS) and `ios/Runner/AppDelegate.swift`
/// (UNUserNotificationCenter delegate).
class LocalNotificationService implements NotificationService {
  LocalNotificationService(this._prefs);

  final SharedPreferences _prefs;
  final FlutterLocalNotificationsPlugin _plugin = FlutterLocalNotificationsPlugin();

  bool _ready = false;

  // ---- Channels -------------------------------------------------------------
  static const _alertChannelId = 'skycast_alerts';
  static const _alertChannelName = 'Severe weather alerts';
  static const _alertChannelDesc =
      'Estimated severe-weather alerts derived from the current forecast.';

  static const _briefChannelId = 'skycast_briefing';
  static const _briefChannelName = 'Daily briefing';
  static const _briefChannelDesc = 'Your once-a-day weather briefing.';

  // OFFICIAL government warnings get their own channel so users can control them
  // separately and so the copy isn't the "estimated" disclaimer of derived alerts.
  static const _warningChannelId = 'skycast_warnings';
  static const _warningChannelName = 'Official weather warnings';
  static const _warningChannelDesc =
      'Official severe-weather warnings issued by national weather authorities.';

  // ---- Stable notification ids ---------------------------------------------
  static const _briefingId = 1000;
  // Severe alerts occupy ids 1001+ (see [_alertNotificationId]).
  static const _alertIdBase = 1001;
  // Official warnings occupy ids 2000+ (hashed; see [_warningNotificationId]) so
  // they never collide with the fixed derived-alert ids above.
  static const _warningIdBase = 2000;
  static const _warningIdSpan = 6000;

  /// SharedPreferences key holding the set of alert ids already notified during
  /// the current calendar day, so a persistent storm doesn't re-notify on every
  /// forecast refresh. Format: `"yyyy-mm-dd|id1,id2"`.
  static const _notifiedKey = 'skycast.notif.activeAlertIds';
  // Separate dedupe window for official warnings (their ids are dynamic upstream
  // identifiers, kept apart so the two sync paths never clobber each other's set).
  static const _warnedKey = 'skycast.notif.activeWarningIds';

  // Known alert ids → stable per-alert notification id. Mirrors the rule order
  // in deriveAlerts so ids stay deterministic even if rule order changes.
  static const _alertOrder = ['storm', 'flood', 'wind', 'heat', 'cold', 'uv', 'air'];

  int _alertNotificationId(String alertId) {
    final i = _alertOrder.indexOf(alertId);
    return _alertIdBase + (i < 0 ? _alertOrder.length : i);
  }

  /// Stable id for an official warning, hashed into [_warningIdBase].._warningIdBase
  /// + _warningIdSpan so distinct upstream ids get distinct (re-postable) slots.
  int _warningNotificationId(String warningId) =>
      _warningIdBase + (warningId.hashCode & 0x7fffffff) % _warningIdSpan;

  @override
  Future<void> init() async {
    if (_ready) return;
    // Web has no native plugin; bail out cleanly (the app uses the no-op service
    // on web anyway, but guard here too so init() is always safe to await).
    if (kIsWeb) {
      _ready = true;
      return;
    }
    try {
      tz_data.initializeTimeZones();
      await _configureLocalTimeZone();

      const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
      // Permissions are requested explicitly via requestPermission(), not here.
      const darwinInit = DarwinInitializationSettings(
        requestAlertPermission: false,
        requestBadgePermission: false,
        requestSoundPermission: false,
      );
      const settings = InitializationSettings(android: androidInit, iOS: darwinInit);

      await _plugin.initialize(settings: settings);
      await _createChannels();
      _ready = true;
    } catch (e, st) {
      // Never let notification setup take down app startup.
      if (kDebugMode) debugPrint('[LocalNotificationService] init failed: $e\n$st');
    }
  }

  Future<void> _configureLocalTimeZone() async {
    // Resolve the device's IANA zone via flutter_timezone so the daily briefing
    // fires at the chosen wall-clock time in the user's ACTUAL timezone. The
    // plugin returns a TimezoneInfo whose `identifier` is a standard IANA name
    // (e.g. "Europe/Berlin") that the timezone DB can look up directly.
    try {
      final info = await FlutterTimezone.getLocalTimezone();
      tz.setLocalLocation(tz.getLocation(info.identifier));
    } catch (_) {
      // Fallback: anchor to UTC if the platform lookup or the zone name fails,
      // so scheduling never throws (the briefing then fires at UTC wall-clock).
      try {
        tz.setLocalLocation(tz.getLocation('UTC'));
      } catch (_) {/* tz.local already defaults sensibly */}
    }
  }

  Future<void> _createChannels() async {
    final android =
        _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    if (android == null) return;
    await android.createNotificationChannel(const AndroidNotificationChannel(
      _alertChannelId,
      _alertChannelName,
      description: _alertChannelDesc,
      importance: Importance.high,
    ));
    await android.createNotificationChannel(const AndroidNotificationChannel(
      _briefChannelId,
      _briefChannelName,
      description: _briefChannelDesc,
      importance: Importance.defaultImportance,
    ));
    await android.createNotificationChannel(const AndroidNotificationChannel(
      _warningChannelId,
      _warningChannelName,
      description: _warningChannelDesc,
      importance: Importance.high,
    ));
  }

  @override
  Future<bool> requestPermission() async {
    if (!_ready || kIsWeb) return false;
    try {
      final android =
          _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
      if (android != null) {
        final granted = await android.requestNotificationsPermission();
        return granted ?? false;
      }
      final ios =
          _plugin.resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>();
      if (ios != null) {
        final granted = await ios.requestPermissions(alert: true, badge: true, sound: true);
        return granted ?? false;
      }
    } catch (e) {
      if (kDebugMode) debugPrint('[LocalNotificationService] requestPermission failed: $e');
    }
    return false;
  }

  @override
  Future<bool> isPermitted() async {
    if (!_ready || kIsWeb) return false;
    try {
      final android =
          _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
      if (android != null) {
        return await android.areNotificationsEnabled() ?? false;
      }
      final ios =
          _plugin.resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>();
      if (ios != null) {
        return (await ios.checkPermissions())?.isEnabled ?? false;
      }
    } catch (_) {}
    return false;
  }

  NotificationDetails _alertDetails(Severity severity) => NotificationDetails(
        android: AndroidNotificationDetails(
          _alertChannelId,
          _alertChannelName,
          channelDescription: _alertChannelDesc,
          importance: severity == Severity.warning ? Importance.max : Importance.high,
          priority: severity == Severity.warning ? Priority.max : Priority.high,
          ticker: 'WEATHERVIO alert',
        ),
        iOS: const DarwinNotificationDetails(
          presentAlert: true,
          presentBadge: true,
          presentSound: true,
        ),
      );

  NotificationDetails _warningDetails(Severity severity) => NotificationDetails(
        android: AndroidNotificationDetails(
          _warningChannelId,
          _warningChannelName,
          channelDescription: _warningChannelDesc,
          importance: severity == Severity.warning ? Importance.max : Importance.high,
          priority: severity == Severity.warning ? Priority.max : Priority.high,
          ticker: 'WEATHERVIO official warning',
        ),
        iOS: const DarwinNotificationDetails(
          presentAlert: true,
          presentBadge: true,
          presentSound: true,
        ),
      );

  @override
  Future<void> showAlert(AlertNotification n) async {
    if (!_ready || kIsWeb) return;
    try {
      await _plugin.show(
        id: _alertNotificationId(n.id),
        title: n.title,
        body: n.body,
        notificationDetails: _alertDetails(n.severity),
        payload: 'alert:${n.id}',
      );
    } catch (e) {
      if (kDebugMode) debugPrint('[LocalNotificationService] showAlert failed: $e');
    }
  }

  /// Posts a single official-warning notification (official channel + hashed id).
  Future<void> _showWarning(AlertNotification n) async {
    if (!_ready || kIsWeb) return;
    try {
      await _plugin.show(
        id: _warningNotificationId(n.id),
        title: n.title,
        body: n.body,
        notificationDetails: _warningDetails(n.severity),
        payload: 'warning:${n.id}',
      );
    } catch (e) {
      if (kDebugMode) debugPrint('[LocalNotificationService] showWarning failed: $e');
    }
  }

  @override
  Future<void> syncAlerts(List<WeatherAlert> alerts, L10n translate, {String? placeName}) async {
    if (!_ready || kIsWeb) return;
    final today = _todayStamp();
    final already = _loadNotified(_notifiedKey, today);
    final current = {for (final a in alerts) a.id};

    // Notify only ids that are newly present (not seen earlier today).
    for (final a in alerts) {
      if (already.contains(a.id)) continue;
      await showAlert(AlertNotification.fromAlert(a, translate, prefix: placeName));
    }

    // Persist the union so an alert that clears and re-appears the same day
    // doesn't spam, but a brand-new alert type still fires.
    final union = {...already.where(current.contains), ...current};
    _saveNotified(_notifiedKey, today, union);
  }

  @override
  Future<void> syncWarnings(List<OfficialWarning> warnings, {String? placeName}) async {
    if (!_ready || kIsWeb) return;
    final today = _todayStamp();
    final already = _loadNotified(_warnedKey, today);
    final current = {for (final w in warnings) w.id};

    for (final w in warnings) {
      if (already.contains(w.id)) continue;
      await _showWarning(AlertNotification.fromWarning(w, prefix: placeName));
    }

    final union = {...already.where(current.contains), ...current};
    _saveNotified(_warnedKey, today, union);
  }

  @override
  Future<void> scheduleDailyBriefing({
    required int hour,
    required int minute,
    required String title,
    required String body,
  }) async {
    if (!_ready || kIsWeb) return;
    try {
      final when = _nextInstanceOf(hour, minute);
      await _plugin.zonedSchedule(
        id: _briefingId,
        title: title,
        body: body,
        scheduledDate: when,
        notificationDetails: NotificationDetails(
          android: AndroidNotificationDetails(
            _briefChannelId,
            _briefChannelName,
            channelDescription: _briefChannelDesc,
            importance: Importance.defaultImportance,
            priority: Priority.defaultPriority,
          ),
          iOS: const DarwinNotificationDetails(),
        ),
        androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
        matchDateTimeComponents: DateTimeComponents.time, // repeat daily
        payload: 'briefing',
      );
    } catch (e) {
      if (kDebugMode) debugPrint('[LocalNotificationService] scheduleDailyBriefing failed: $e');
    }
  }

  @override
  Future<void> cancelDailyBriefing() async {
    if (!_ready || kIsWeb) return;
    try {
      await _plugin.cancel(id: _briefingId);
    } catch (_) {}
  }

  @override
  Future<void> cancelAll() async {
    if (!_ready || kIsWeb) return;
    try {
      await _plugin.cancelAll();
    } catch (_) {}
  }

  // ---- helpers --------------------------------------------------------------

  tz.TZDateTime _nextInstanceOf(int hour, int minute) {
    final now = tz.TZDateTime.now(tz.local);
    var scheduled = tz.TZDateTime(tz.local, now.year, now.month, now.day, hour, minute);
    if (!scheduled.isAfter(now)) {
      scheduled = scheduled.add(const Duration(days: 1));
    }
    return scheduled;
  }

  String _todayStamp() {
    final d = DateTime.now();
    return '${d.year}-${d.month}-${d.day}';
  }

  Set<String> _loadNotified(String key, String today) {
    final raw = _prefs.getString(key);
    if (raw == null) return <String>{};
    final sep = raw.indexOf('|');
    if (sep < 0) return <String>{};
    final stamp = raw.substring(0, sep);
    if (stamp != today) return <String>{}; // new day → reset dedupe window
    final ids = raw.substring(sep + 1);
    if (ids.isEmpty) return <String>{};
    return ids.split(',').toSet();
  }

  void _saveNotified(String key, String today, Set<String> ids) {
    _prefs.setString(key, '$today|${ids.join(',')}');
  }
}

// =============================================================================
// NATIVE CONFIG FOR ON-DEVICE DELIVERY — status
// -----------------------------------------------------------------------------
// The Dart layer above is complete and the platform wiring it needs is in place:
//
// ANDROID (android/app/src/main/AndroidManifest.xml) — [APPLIED]:
//   * POST_NOTIFICATIONS (requested at runtime on Android 13+).
//   * RECEIVE_BOOT_COMPLETED so the daily briefing reschedules after a reboot.
//   * The flutter_local_notifications ScheduledNotificationReceiver +
//     ScheduledNotificationBootReceiver (with BOOT_COMPLETED / MY_PACKAGE_REPLACED
//     / QUICKBOOT_POWERON intent filters) are registered.
//   * The briefing uses an INEXACT alarm (AndroidScheduleMode.inexactAllowWhileIdle),
//     so SCHEDULE_EXACT_ALARM is intentionally NOT required.
//   * The default '@mipmap/ic_launcher' icon is used; a dedicated monochrome
//     status-bar icon could be supplied for best results (cosmetic only).
//
// iOS (ios/Runner) — [WIRED]: AppDelegate.swift sets the UNUserNotificationCenter
//   delegate (foreground presentation) and Info.plist carries the usage strings; the
//   Dart layer passes DarwinNotificationDetails and requests permission via
//   requestPermission(). Official-warning + alert + briefing notifications therefore
//   deliver on iOS once built on macOS/Xcode (local notifications need no background
//   modes). Remote/push (APNs) is not used — all notifications are local.
//
// TIMEZONE — [RESOLVED]: _configureLocalTimeZone() now resolves the device's IANA
//   zone via flutter_timezone, so the daily briefing fires at the user's real
//   wall-clock time (falling back to UTC only if the platform lookup fails).
// =============================================================================
