import 'entities/weather_entities.dart';

/// A morning/afternoon/evening slice of the near-term forecast with its temperature
/// range — the daypart min-max shown under the 48h temperature ribbon (mirrors the web
/// NextHours dayparts).
class Daypart {
  final DateTime day;
  final int part; // 0 morning, 1 afternoon, 2 evening
  final double min;
  final double max;
  const Daypart(this.day, this.part, this.min, this.max);
}

/// l10n key for a daypart index.
String daypartKey(int part) => switch (part) {
      0 => 'part.morning',
      1 => 'part.afternoon',
      _ => 'part.evening',
    };

int _partOf(int hour) {
  if (hour >= 6 && hour < 12) return 0; // morning
  if (hour >= 12 && hour < 18) return 1; // afternoon
  return 2; // evening / night rolled in
}

/// Reduce hourly points into consecutive morning/afternoon/evening ranges, over at most
/// [maxParts] parts starting at/after [from] (defaults to the first point). Hours outside
/// 06:00–24:00 (deep night) are attached to the adjacent evening block via [_partOf].
List<Daypart> computeDayparts(List<HourPoint> hourly, {int maxParts = 6, DateTime? from}) {
  if (hourly.isEmpty) return const [];
  final start = from ?? hourly.first.time;
  final out = <Daypart>[];
  DateTime? curDay;
  int? curPart;
  double lo = 0, hi = 0;
  var count = 0;

  void flush() {
    final d = curDay;
    final p = curPart;
    if (d != null && p != null && count > 0) {
      out.add(Daypart(d, p, lo, hi));
    }
  }

  for (final h in hourly) {
    if (h.time.isBefore(start)) continue;
    final day = DateTime(h.time.year, h.time.month, h.time.day);
    final part = _partOf(h.time.hour);
    if (curDay == null || day != curDay || part != curPart) {
      flush();
      if (out.length >= maxParts) return out;
      curDay = day;
      curPart = part;
      lo = h.temperature;
      hi = h.temperature;
      count = 1;
    } else {
      if (h.temperature < lo) lo = h.temperature;
      if (h.temperature > hi) hi = h.temperature;
      count++;
    }
  }
  if (out.length < maxParts) flush();
  return out.take(maxParts).toList();
}
