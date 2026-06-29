import '../utils/units.dart';
import '../utils/weather_codes.dart';
import '../../features/weather/domain/entities/weather_entities.dart';

/// Emoji for a home-screen widget (RemoteViews/WidgetKit render text, not Flutter
/// icons), derived from the WMO code + day/night.
String widgetEmoji(int code, {bool isDay = true}) {
  switch (weatherKind(code)) {
    case WeatherKind.clear:
      return isDay ? '☀️' : '🌙';
    case WeatherKind.partly:
      return isDay ? '⛅' : '☁️';
    case WeatherKind.cloudy:
      return '☁️';
    case WeatherKind.fog:
      return '🌫️';
    case WeatherKind.drizzle:
      return '🌦️';
    case WeatherKind.rain:
      return '🌧️';
    case WeatherKind.snow:
      return '❄️';
    case WeatherKind.thunder:
      return '⛈️';
  }
}

/// Builds the flat string map the native widget reads (Android SharedPreferences /
/// iOS App Group). Pure + unit-tested; the platform write lives in [WidgetSync].
/// Values are pre-formatted in the user's units and language so the native side
/// needs zero logic — it just sets text.
Map<String, String> buildWidgetData(
  Forecast f,
  GeoPlace place,
  UnitSystem units,
  String lang,
) {
  final c = f.current;
  final today = f.daily.isNotEmpty ? f.daily.first : null;
  String two(int n) => n.toString().padLeft(2, '0');
  final t = c.time;
  return {
    'place': place.name,
    'temp': fmtTemp(c.temperature, units),
    'feels': fmtTemp(c.apparentTemperature, units),
    'condition': localizedCondition(weatherKind(c.weatherCode), lang),
    'high': today != null ? fmtTemp(today.tempMax, units) : '',
    'low': today != null ? fmtTemp(today.tempMin, units) : '',
    'icon': widgetEmoji(c.weatherCode, isDay: c.isDay),
    // 24h HH:mm — locale-independent and init-free, so this best-effort payload
    // never throws (DateFormat.jm(lang) needs locale data that may be absent).
    'updated': '${two(t.hour)}:${two(t.minute)}',
  };
}

/// A stable signature of the rendered values, so the widget is only re-pushed to
/// the OS when its visible content actually changes (avoids redundant native
/// updates on every forecast refresh).
String widgetSignature(Map<String, String> data) {
  final keys = data.keys.toList()..sort();
  return [for (final k in keys) '$k=${data[k]}'].join('|');
}
