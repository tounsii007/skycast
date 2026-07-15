import 'entities/weather_entities.dart';

/// The next sun event (sunrise or sunset) relative to [now], with the time until it.
/// Powers the sunrise card's countdown chip (mirrors the web next-sun-event countdown).
class SunEvent {
  final bool isSunset; // false = sunrise
  final DateTime at;
  final Duration until;
  const SunEvent(this.isSunset, this.at, this.until);
}

/// Find the next sunrise/sunset at/after [now] across the daily series. Returns null when
/// there is no future event in the data (so the UI hides the chip).
SunEvent? nextSunEvent(List<DayPoint> daily, DateTime now) {
  final events = <(bool, DateTime)>[];
  for (final d in daily) {
    events.add((false, d.sunrise));
    events.add((true, d.sunset));
  }
  events.sort((a, b) => a.$2.compareTo(b.$2));
  for (final e in events) {
    if (e.$2.isAfter(now)) {
      return SunEvent(e.$1, e.$2, e.$2.difference(now));
    }
  }
  return null;
}

/// Compact "3h 12m" / "45m" formatting for a positive duration.
String formatCountdown(Duration d) {
  final h = d.inHours;
  final m = d.inMinutes % 60;
  if (h <= 0) return '${m}m';
  return '${h}h ${m}m';
}
