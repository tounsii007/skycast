import 'package:flutter/foundation.dart' show kIsWeb, kDebugMode, debugPrint;
import 'package:home_widget/home_widget.dart';

import '../utils/units.dart';
import '../../features/weather/domain/entities/weather_entities.dart';
import 'widget_payload.dart';

/// Pushes the current forecast to the native home-screen / lock-screen widgets
/// (Android AppWidget + iOS WidgetKit) via the `home_widget` shared store.
///
/// Display-only: the native widget just renders the pre-formatted strings from
/// [buildWidgetData]. Best-effort — no-ops on web/tests and swallows platform
/// errors so a widget failure never affects the app. Performance: it keeps the
/// last pushed signature and skips the native update when nothing visible changed.
class WidgetSync {
  WidgetSync._();

  /// iOS App Group (shared container between the app and the widget extension).
  /// Must match the App Group capability added to both targets in Xcode.
  static const appGroupId = 'group.com.weathervio.weathervio_mobile';
  static const _androidProvider = 'WeatherWidgetProvider';
  static const _iOSWidget = 'WeatherWidget';

  static String? _lastSignature;

  /// Writes [f]/[place] to the widget store and refreshes the OS widget — but
  /// only when the rendered content differs from the last push.
  static Future<void> update(
    Forecast f,
    GeoPlace place,
    UnitSystem units,
    String lang,
  ) async {
    if (kIsWeb) return;
    final data = buildWidgetData(f, place, units, lang);
    final signature = widgetSignature(data);
    if (signature == _lastSignature) return; // unchanged → no native update
    try {
      await HomeWidget.setAppGroupId(appGroupId);
      for (final entry in data.entries) {
        await HomeWidget.saveWidgetData<String>(entry.key, entry.value);
      }
      await HomeWidget.updateWidget(name: _androidProvider, iOSName: _iOSWidget);
      _lastSignature = signature;
    } catch (e) {
      if (kDebugMode) debugPrint('[WidgetSync] update failed: $e');
    }
  }

  /// Asks the launcher to pin (add) the home-screen widget. Supported only on
  /// Android 8+ launchers that allow programmatic pinning; returns false (a no-op)
  /// on iOS, web, older Android, or unsupported launchers — the caller then guides
  /// the user to add it manually. Best-effort; never throws.
  static Future<bool> requestPin() async {
    if (kIsWeb) return false;
    try {
      final supported = await HomeWidget.isRequestPinWidgetSupported() ?? false;
      if (!supported) return false;
      await HomeWidget.requestPinWidget(
        qualifiedAndroidName: 'com.weathervio.weathervio_mobile.$_androidProvider',
      );
      return true;
    } catch (e) {
      if (kDebugMode) debugPrint('[WidgetSync] requestPin failed: $e');
      return false;
    }
  }

  /// Test seam: reset the change-detection cache.
  static void resetForTest() => _lastSignature = null;
}
