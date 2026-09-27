import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'icon_tile.dart';

/// Turns the emoji the domain layer uses as an icon key into a themed glyph.
///
/// The emoji stay where they are on purpose. `Recommendation.icon` and
/// `WeatherAlert.icon` are compared against a fixture shared with the web app —
/// they are the parity contract for "both apps recommend the same thing", and the
/// official-warning feed sends its own. Changing them would break that contract
/// for a cosmetic reason.
///
/// What was wrong was rendering them. An emoji in a `Text` is painted by the
/// system emoji font: it ignores the theme, it ignores the text colour, it is a
/// different picture on every OS and vendor version, it carries no accessible
/// name, and next to Material glyphs everywhere else in the app it reads as a
/// chat message rather than a control. So the key stays and the view looks it up.
///
/// An unknown key — a new emoji from the warnings feed, say — resolves to a
/// warning glyph rather than a blank: the app must never silently drop the mark
/// that says "pay attention to this row".
({IconData icon, Color tint}) glyphFor(String key) {
  // The fixture compare strips variation selectors; so does this, or '☀️' and
  // '☀' would be two different keys.
  final k = key.replaceAll('️', '').replaceAll('‍', '');
  final hit = _glyphs[k];
  if (hit != null) return (icon: hit.$1, tint: hit.$2());
  return (icon: Icons.warning_amber_rounded, tint: AppColors.warning);
}

/// True when [key] is a glyph this app knows how to draw. The guard test uses it
/// to prove the map still covers every key the domain can produce.
bool hasGlyph(String key) =>
    _glyphs.containsKey(key.replaceAll('️', '').replaceAll('‍', ''));

// The tint is a closure because AppColors delegates to whichever palette is
// active; a const Color here would freeze the dark theme's hue.
final Map<String, (IconData, Color Function())> _glyphs = {
  // Clothing
  '🧥': (Icons.checkroom_rounded, () => AppColors.cold),
  '🧶': (Icons.layers_rounded, () => AppColors.primary),
  '👕': (Icons.dry_cleaning_rounded, () => AppColors.primary),
  '🩳': (Icons.air_rounded, () => AppColors.accent),
  '🥵': (Icons.local_fire_department_rounded, () => AppColors.hot),
  '☔': (Icons.umbrella_rounded, () => AppColors.accent),

  // Health
  '🧴': (Icons.wb_sunny_rounded, () => AppColors.warning),
  '🥶': (Icons.ac_unit_rounded, () => AppColors.cold),
  '😷': (Icons.masks_rounded, () => AppColors.warning),
  '✅': (Icons.check_circle_rounded, () => AppColors.success),

  // Indoor activities
  '🏛': (Icons.museum_rounded, () => AppColors.violet),
  '☕': (Icons.local_cafe_rounded, () => AppColors.warning),
  '🎬': (Icons.movie_rounded, () => AppColors.violet),
  '🖼': (Icons.photo_library_rounded, () => AppColors.violet),
  '🛍': (Icons.shopping_bag_rounded, () => AppColors.violet),
  '🍳': (Icons.restaurant_rounded, () => AppColors.warning),
  '📚': (Icons.local_library_rounded, () => AppColors.violet),
  '🧘': (Icons.self_improvement_rounded, () => AppColors.violet),
  '🧗': (Icons.fitness_center_rounded, () => AppColors.violet),

  // Outdoor activities
  '☂': (Icons.umbrella_rounded, () => AppColors.accent),
  '⛷': (Icons.downhill_skiing_rounded, () => AppColors.cold),
  '☃': (Icons.ac_unit_rounded, () => AppColors.cold),
  '🍫': (Icons.coffee_rounded, () => AppColors.warning),
  '🥾': (Icons.hiking_rounded, () => AppColors.success),
  '📸': (Icons.photo_camera_rounded, () => AppColors.primary),
  '📷': (Icons.photo_camera_rounded, () => AppColors.primary),
  '🚶': (Icons.directions_walk_rounded, () => AppColors.success),
  '🪁': (Icons.air_rounded, () => AppColors.accent),
  '🏊': (Icons.pool_rounded, () => AppColors.accent),
  '🌳': (Icons.park_rounded, () => AppColors.success),
  '🌅': (Icons.wb_twilight_rounded, () => AppColors.warning),
  '🍦': (Icons.icecream_rounded, () => AppColors.accent),
  '⛸': (Icons.ice_skating_rounded, () => AppColors.cold),
  '🏃': (Icons.directions_run_rounded, () => AppColors.success),
  '🚴': (Icons.directions_bike_rounded, () => AppColors.success),
  '🧺': (Icons.local_dining_rounded, () => AppColors.success),

  // Pollen
  '🌿': (Icons.grass_rounded, () => AppColors.success),
  '🤧': (Icons.sick_rounded, () => AppColors.danger),
  '🌼': (Icons.local_florist_rounded, () => AppColors.warning),

  // Alerts and records
  '⛈': (Icons.thunderstorm_rounded, () => AppColors.danger),
  '🌊': (Icons.waves_rounded, () => AppColors.accent),
  '💨': (Icons.air_rounded, () => AppColors.accent),
  '🔥': (Icons.local_fire_department_rounded, () => AppColors.hot),
  '☀': (Icons.wb_sunny_rounded, () => AppColors.warning),
  '❄': (Icons.ac_unit_rounded, () => AppColors.cold),
  '🌧': (Icons.water_drop_rounded, () => AppColors.accent),
  '🌙': (Icons.bedtime_rounded, () => AppColors.violet),
  '🌡': (Icons.thermostat_rounded, () => AppColors.hot),
  '⚠': (Icons.warning_amber_rounded, () => AppColors.warning),
  '⚡': (Icons.bolt_rounded, () => AppColors.warning),
};

/// An [IconTile] for a domain icon key.
///
/// Every place that used to write `Text(r.icon)` writes this instead, so a
/// recommendation row, a severe alert and a climate record all carry the same
/// shape of mark.
class GlyphTile extends StatelessWidget {
  final String iconKey;
  final IconTileSize size;

  /// Overrides the key's own tone. The severe view passes its severity colour, so
  /// a warning row is amber throughout rather than amber-framed-around-blue.
  final Color? tint;

  const GlyphTile(
    this.iconKey, {
    super.key,
    this.size = IconTileSize.sm,
    this.tint,
  });

  @override
  Widget build(BuildContext context) {
    final g = glyphFor(iconKey);
    return IconTile(g.icon, size: size, tint: tint ?? g.tint);
  }
}
