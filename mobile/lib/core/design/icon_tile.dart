import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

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

  /// Sit on the plain surface with a hairline instead of a tinted wash — for a
  /// neutral control that should not claim a colour.
  final bool outlined;

  /// The brand gradient with a white glyph, and a soft glow at [IconTileSize.lg] and
  /// up. Three places wanted this and each built it by hand: the copilot's head, the
  /// insight card and the profile avatar. It is the same mark the nav bar's centre
  /// button carries, so it belongs to the set rather than to three files.
  final bool brand;

  const IconTile(
    this.icon, {
    super.key,
    this.tint,
    this.size = IconTileSize.md,
    this.solid = false,
    this.outlined = false,
    this.brand = false,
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
        gradient: brand ? AppColors.brandGradient : null,
        color: brand
            ? null
            : (outlined
                ? AppColors.surface
                : (solid ? c : c.withValues(alpha: fillAlpha))),
        borderRadius: BorderRadius.circular(_box * 0.31),
        border: (solid || brand)
            ? null
            : Border.all(color: outlined ? AppColors.border : c.withValues(alpha: 0.28)),
        boxShadow: brand && _box >= 44
            ? [BoxShadow(color: AppColors.primary.withValues(alpha: 0.4), blurRadius: 16)]
            : null,
      ),
      child: Center(
        // The glyph carries no semantics of its own: every caller puts the
        // meaning in the neighbouring label, and a second reading of it would
        // only make the screen reader repeat itself.
        child: Icon(
          icon,
          size: _glyph,
          color: (solid || brand)
              ? Colors.white
              : (outlined ? (tint ?? AppColors.inkSoft) : c),
        ),
      ),
    );
  }
}

/// A tappable [IconTile] with a touch target that meets the platform minimum.
///
/// Two of these were hand-built at 38 x 38 — the radar player's play button and the
/// overview's share/locate pair. Thirty-eight pixels is under every platform's
/// minimum (Material asks 48, Apple 44), and a `GestureDetector` around a `Container`
/// also gives no ripple, no tooltip and no button role for a screen reader. The tile
/// stays the size it looks; the target around it grows to 44.
class IconAction extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;

  /// The tooltip, and the button's accessible name. Required because a control
  /// whose only label is a picture is unusable with a screen reader.
  final String label;

  final Color? tint;
  final IconTileSize size;
  final bool outlined;

  const IconAction(
    this.icon, {
    super.key,
    required this.onTap,
    required this.label,
    this.tint,
    this.size = IconTileSize.md,
    this.outlined = false,
  });

  @override
  Widget build(BuildContext context) {
    final tile = IconTile(icon, tint: tint, size: size, outlined: outlined);
    return Semantics(
      button: true,
      label: label,
      child: Tooltip(
        message: label,
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(Rd.tile),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
              child: Center(child: tile),
            ),
          ),
        ),
      ),
    );
  }
}
