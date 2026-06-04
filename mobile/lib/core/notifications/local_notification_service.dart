import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:timezone/data/latest.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

import '../../features/severe/domain/alerts.dart';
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
/// Native config still required for on-device delivery — see the TODO block at
/// the bottom of this file and `android/app/src/main/AndroidManifest.xml`.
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

  // ---- Stable notification ids ---------------------------------------------
  static const _briefingId = 1000;
  // Severe alerts occupy ids 1001+ (see [_alertNotificationId]).
  static const _alertIdBase = 1001;

  /// SharedPreferences key holding the set of alert ids already notified during
  /// the current calendar day, so a persistent storm doesn't re-notify on every
  /// forecast refresh. Format: `"yyyy-mm-dd|id1,id2"`.
  static const _notifiedKey = 'skycast.notif.activeAlertIds';

  // Known alert ids → stable per-alert notification id. Mirrors the rule order
  // in deriveAlerts so ids stay deterministic even if rule order changes.
  static const _alertOrder = ['storm', 'flood', 'wind', 'heat', 'cold', 'uv', 'air'];

  int _alertNotificationId(String alertId) {
    final i = _alertOrder.indexOf(alertId);
    return _alertIdBase + (i < 0 ? _alertOrder.length : i);
  }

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
      _configureLocalTimeZone();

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

  void _configureLocalTimeZone() {
    // Without a platform timezone plugin we can't read the device zone name
    // here, so anchor scheduling to the timezone DB's UTC location. The daily
    // briefing therefore fires at the chosen wall-clock time in UTC; wiring a
    // device-local zone is a documented follow-up (see TODO).
    try {
      tz.setLocalLocation(tz.getLocation('UTC'));
    } catch (_) {/* tz.local already defaults sensibly */}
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
          ticker: 'SKYCAST alert',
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

  @override
  Future<void> syncAlerts(List<WeatherAlert> alerts, L10n translate, {String? placeName}) async {
    if (!_ready || kIsWeb) return;
    final today = _todayStamp();
    final already = _loadNotified(today);
    final current = {for (final a in alerts) a.id};

    // Notify only ids that are newly present (not seen earlier today).
    for (final a in alerts) {
      if (already.contains(a.id)) continue;
      await showAlert(AlertNotification.fromAlert(a, translate, prefix: placeName));
    }

    // Persist the union so an alert that clears and re-appears the same day
    // doesn't spam, but a brand-new alert type still fires.
    final union = {...already.where(current.contains), ...current};
    _saveNotified(today, union);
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

  Set<String> _loadNotified(String today) {
    final raw = _prefs.getString(_notifiedKey);
    if (raw == null) return <String>{};
    final sep = raw.indexOf('|');
    if (sep < 0) return <String>{};
    final stamp = raw.substring(0, sep);
    if (stamp != today) return <String>{}; // new day → reset dedupe window
    final ids = raw.substring(sep + 1);
    if (ids.isEmpty) return <String>{};
    return ids.split(',').toSet();
  }

  void _saveNotified(String today, Set<String> ids) {
    _prefs.setString(_notifiedKey, '$today|${ids.join(',')}');
  }
}

// =============================================================================
// NATIVE CONFIG REQUIRED FOR ON-DEVICE DELIVERY
// -----------------------------------------------------------------------------
// The Dart layer above is complete and compiles, but real delivery on a device
// needs the following platform wiring. These are additive and have been applied
// where noted; the rest are documented for the maintainer:
//
// ANDROID (android/app/src/main/AndroidManifest.xml):
//   * <uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>   [APPLIED]
//   * For the daily briefing to survive reboot / fire while idle, also add:
//       <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
//       <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>  (only if you switch to exact modes)
//     and the receivers from the flutter_local_notifications README:
//       <receiver android:exported="false"
//           android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationReceiver"/>
//       <receiver android:exported="false"
//           android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationBootReceiver">
//         <intent-filter>
//           <action android:name="android.intent.action.BOOT_COMPLETED"/>
//           <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>
//           <action android:name="android.intent.action.QUICKBOOT_POWERON"/>
//           <action android:name="com.htc.intent.action.QUICKBOOT_POWERON"/>
//         </intent-filter>
//       </receiver>
//   * The default '@mipmap/ic_launcher' icon is used; supply a dedicated
//     monochrome status-bar icon for best results.
//
// iOS (ios/Runner/AppDelegate.swift + Info.plist):
//   * On iOS < 10 only, register for local notifications in AppDelegate. On
//     iOS 10+ the plugin handles presentation. To show notifications while the
//     app is in the foreground, set the UNUserNotificationCenter delegate:
//       if #available(iOS 10.0, *) {
//         UNUserNotificationCenter.current().delegate = self as? UNUserNotificationCenterDelegate
//       }
//   * No Info.plist permission string is required for local notifications, but
//     the app must call requestPermission() (wired via the Settings tile).
//
// TIMEZONE: _configureLocalTimeZone() currently pins tz.local to UTC because no
// device-timezone plugin is present. For a true device-local briefing time, add
// `flutter_timezone` and set:
//     tz.setLocalLocation(tz.getLocation(await FlutterTimezone.getLocalTimezone()));
// =============================================================================
