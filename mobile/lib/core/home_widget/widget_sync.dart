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

  /// Test seam: reset the change-detection cache.
  static void resetForTest() => _lastSignature = null;
}
