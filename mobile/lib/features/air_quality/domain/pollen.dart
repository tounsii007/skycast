import 'package:flutter/material.dart';
import '../../weather/domain/entities/weather_entities.dart';

/// Pollen domain — turns the six Open-Meteo allergen concentrations
/// (alder, birch, grass, mugwort, olive, ragweed, all in grains/m³) into the
/// three botanical groups a person actually reacts to (trees / grasses / weeds),
/// a four-step severity band per the European pollen-index convention, and the
/// matching colours. Pure + testable; the dedicated Pollen view renders it.

/// Allergen groups, in display order.
enum PollenGroup { trees, grasses, weeds }

/// Which raw allergen keys feed each group. Trees aggregate alder + birch +
/// olive; weeds aggregate mugwort + ragweed; grass is its own group.
const Map<PollenGroup, List<String>> pollenGroupKeys = {
  PollenGroup.trees: ['alder', 'birch', 'olive'],
  PollenGroup.grasses: ['grass'],
  PollenGroup.weeds: ['mugwort', 'ragweed'],
};

/// i18n key for a group's name (`pollen.trees` / `.grasses` / `.weeds`).
String pollenGroupKey(PollenGroup g) => switch (g) {
      PollenGroup.trees => 'pollen.trees',
      PollenGroup.grasses => 'pollen.grasses',
      PollenGroup.weeds => 'pollen.weeds',
    };

/// Material icon for a group (deciduous tree / grass / generic flora).
IconData pollenGroupIcon(PollenGroup g) => switch (g) {
      PollenGroup.trees => Icons.park_rounded,
      PollenGroup.grasses => Icons.grass_rounded,
      PollenGroup.weeds => Icons.local_florist_rounded,
    };

/// Severity band 0..3 (none/low → very-high) for a concentration in grains/m³.
/// Thresholds follow the common European pollen index (≈ low<20, moderate<50,
/// high<100, very-high≥100); 0 grains stays band 0 ("none").
int pollenLevel(double grainsPerM3) {
  if (!grainsPerM3.isFinite || grainsPerM3 <= 0) return 0;
  return switch (grainsPerM3) {
    < 20 => 0,
    < 50 => 1,
    < 100 => 2,
    _ => 3,
  };
}

/// Band colours (low → very-high), green→red so "more pollen = worse" reads
/// instantly. Fixed hues (not theme-tinted) for stable banding in light + dark.
const List<Color> pollenColors = [
  Color(0xFF34B36B), // low / none — green
  Color(0xFFE0930A), // moderate — amber
  Color(0xFFF97316), // high — orange
  Color(0xFFEF4444), // very high — red
];

/// i18n keys for the four bands. Reuses the shared `lvl.*` labels (already
/// localized across all 30 locales) so the Pollen view needs no new band keys.
const List<String> pollenLevelKeys = ['lvl.low', 'lvl.normal', 'lvl.high', 'lvl.veryHigh'];

/// Aggregated value for a group: the worst (max) of its allergens, since a
/// person reacts to whichever is highest. Missing allergens are ignored;
/// returns 0 when the group has no data.
double groupValue(Map<String, double> pollen, PollenGroup g) {
  double m = 0;
  for (final k in pollenGroupKeys[g]!) {
    final v = pollen[k];
    if (v != null && v.isFinite && v > m) m = v;
  }
  return m;
}

/// The single dominant allergen across all groups (key + value), or null when
/// every reading is zero. Drives the hero "dominant today" headline.
MapEntry<String, double>? dominantAllergen(Map<String, double> pollen) {
  MapEntry<String, double>? best;
  for (final e in pollen.entries) {
    if (!e.value.isFinite || e.value <= 0) continue;
    if (best == null || e.value > best.value) best = e;
  }
  return best;
}

/// Overall pollen band = the worst group band (what to warn the user about).
int overallLevel(Map<String, double> pollen) {
  var worst = 0;
  for (final g in PollenGroup.values) {
    final lvl = pollenLevel(groupValue(pollen, g));
    if (lvl > worst) worst = lvl;
  }
  return worst;
}

/// Typical Northern-Hemisphere seasonal intensity (0..1) per month (Jan..Dec)
/// for each group — a clearly-labelled "typical season" guide, not a forecast.
/// Trees peak in spring, grasses early/mid-summer, weeds late summer/autumn.
const Map<PollenGroup, List<double>> _seasonNorth = {
  PollenGroup.trees: [0.1, 0.3, 0.7, 1.0, 0.8, 0.3, 0.1, 0.0, 0.0, 0.0, 0.0, 0.1],
  PollenGroup.grasses: [0.0, 0.0, 0.1, 0.3, 0.8, 1.0, 0.9, 0.6, 0.3, 0.1, 0.0, 0.0],
  PollenGroup.weeds: [0.0, 0.0, 0.0, 0.0, 0.1, 0.3, 0.6, 0.9, 1.0, 0.6, 0.2, 0.0],
};

/// Typical seasonal intensity per month for [g], shifted by six months for the
/// southern hemisphere ([southern] = latitude < 0).
List<double> pollenSeason(PollenGroup g, {required bool southern}) {
  final base = _seasonNorth[g]!;
  if (!southern) return base;
  return [for (var i = 0; i < 12; i++) base[(i + 6) % 12]];
}

/// Per-day overall max across all allergens (the worst reading each day),
/// aligned to [f.days]. Drives the multi-day outlook strip.
List<double> overallDailySeries(PollenForecast f) {
  final n = f.days.length;
  final out = List<double>.filled(n, 0);
  for (final s in f.daily.values) {
    for (var i = 0; i < n && i < s.length; i++) {
      if (s[i] > out[i]) out[i] = s[i];
    }
  }
  return out;
}

/// Index of the worst day in [series] (-1 if empty or all zero).
int peakDayIndex(List<double> series) {
  var idx = -1;
  var m = 0.0;
  for (var i = 0; i < series.length; i++) {
    if (series[i] > m) {
      m = series[i];
      idx = i;
    }
  }
  return idx;
}

/// Display name for a raw allergen key (botanical, kept stable across locales —
/// these are the species labels Open-Meteo uses).
const Map<String, String> allergenNames = {
  'alder': 'Alder',
  'birch': 'Birch',
  'grass': 'Grass',
  'mugwort': 'Mugwort',
  'olive': 'Olive',
  'ragweed': 'Ragweed',
};
