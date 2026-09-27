import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

/// Size steps for [IconTile] — the same five the web `IconTile` carries.
enum IconTileSize { xs, sm, md, lg, xl }

/// A tinted rounded square holding one icon.
///
/// This is the app's single answer to "a small picture next to a label". It
/// replaces two older habits: an emoji in a `Text` (which renders in the system
/// font, ignores the theme and reads differently on every OS) and a bare
/// coloured `Icon` floating against glass with nothing to anchor it.
///
/// The tint drives fill, hairline and glyph together, so one colour argument is
/// enough to say "this is a warning" or "this belongs to the air-quality group".
class IconTile extends StatelessWidget {
  final IconData icon;

  /// Group/severity colour. Defaults to the brand primary.
  final Color? tint;

  final IconTileSize size;

  /// Paint the tint as a solid fill with a white glyph — for the one tile that
  /// leads a page or a hero card, where a wash would read as disabled.
  final bool solid;

  const IconTile(
    this.icon, {
    super.key,
    this.tint,
    this.size = IconTileSize.md,
    this.solid = false,
  });

  double get _box => switch (size) {
        IconTileSize.xs => 24,
        IconTileSize.sm => 30,
        IconTileSize.md => 36,
        IconTileSize.lg => 44,
        IconTileSize.xl => 56,
      };

  double get _glyph => switch (size) {
        IconTileSize.xs => 14,
        IconTileSize.sm => 17,
        IconTileSize.md => 20,
        IconTileSize.lg => 24,
        IconTileSize.xl => 30,
      };

  @override
  Widget build(BuildContext context) {
    final c = tint ?? AppColors.primary;
    // A light surface needs a touch more wash to separate the tile from white
    // glass; on the dark palette the same alpha would look like a smudge.
    final fillAlpha = AppColors.isLight ? 0.13 : 0.17;
    return Container(
      width: _box,
      height: _box,
      decoration: BoxDecoration(
        color: solid ? c : c.withValues(alpha: fillAlpha),
        borderRadius: BorderRadius.circular(_box * 0.31),
        border: solid ? null : Border.all(color: c.withValues(alpha: 0.28)),
      ),
      child: Center(
        // The glyph carries no semantics of its own: every caller puts the
        // meaning in the neighbouring label, and a second reading of it would
        // only make the screen reader repeat itself.
        child: Icon(icon, size: _glyph, color: solid ? Colors.white : c),
      ),
    );
  }
}
