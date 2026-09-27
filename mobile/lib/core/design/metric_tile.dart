import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../widgets/glass_card.dart';
import 'icon_tile.dart';
import 'tokens.dart';

/// One measured value: what it is, what it reads, and its unit.
///
/// The value is the largest thing in the tile and the label the smallest, because
/// a reader scanning a grid of these is looking for the number first. The unit is
/// held apart from the number in a lighter weight so "18 km/h" cannot be misread
/// as a four-digit figure.
class MetricTile extends StatelessWidget {
  final String label;
  final String value;

  /// Unit or qualifier printed after the value in a smaller, lighter face.
  final String? unit;

  /// Small glyph above the label. Optional — a grid of six tiles reads better
  /// with icons, a pair of them without.
  final IconData? icon;

  /// Tints the icon and the value. Use it where the value carries a band
  /// (temperature, AQI, UV); leave it out for neutral readings.
  final Color? tint;

  /// A second line under the value — a range, a trend, a time.
  final String? foot;

  final VoidCallback? onTap;

  const MetricTile({
    super.key,
    required this.label,
    required this.value,
    this.unit,
    this.icon,
    this.tint,
    this.foot,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: const EdgeInsets.fromLTRB(Sp.md + 2, Sp.md, Sp.md + 2, Sp.md),
      radius: Rd.tile + 4,
      onTap: onTap,
      // One reading, not four: a reader sweeping a grid of these wants
      // "Wind: 18 km/h", never "Wind", "18", "km/h", "gusts 30" as separate stops.
      child: Semantics(
        container: true,
        excludeSemantics: true,
        label: ['$label: $value', ?unit, if (foot != null) '— $foot'].join(' '),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                if (icon != null) ...[
                  IconTile(icon!, size: IconTileSize.xs, tint: tint),
                  const SizedBox(width: Sp.sm),
                ],
                Expanded(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.inkDim,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: Sp.sm),
            // The number may be long in an imperial unit or a right-to-left script,
            // so it shrinks rather than wraps — a wrapped value would change the
            // tile's height and break the grid's baseline.
            FittedBox(
              fit: BoxFit.scaleDown,
              alignment: AlignmentDirectional.centerStart,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  Text(
                    value,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      height: 1.1,
                      letterSpacing: -0.5,
                      color: tint ?? AppColors.ink,
                    ),
                  ),
                  if (unit != null) ...[
                    const SizedBox(width: 3),
                    Text(
                      unit!,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: AppColors.inkDim,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            if (foot != null) ...[
              const SizedBox(height: 3),
              Text(
                foot!,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 11.5, color: AppColors.inkSoft),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Lays tiles out two to a row, and gives a lone last tile the whole width.
///
/// The app previously reached for `GridView.count` with three or four columns. At
/// 390 px that leaves each tile about 100 px wide — enough for the number and not
/// for its label, which then truncated in every language but English. Two columns
/// is the web app's phone rule for the same grid.
///
/// A grid that ends in a hole looks like a rendering fault, so an odd tile count
/// stretches the last one instead of leaving a gap beside it.
class MetricGrid extends StatelessWidget {
  final List<Widget> tiles;
  final double gap;

  /// Force a fixed column count. Defaults to two; three is only sensible for
  /// values of two or three characters with no label longer than a word.
  final int columns;

  const MetricGrid(this.tiles, {super.key, this.gap = Sp.md, this.columns = 2});

  @override
  Widget build(BuildContext context) {
    if (tiles.isEmpty) return const SizedBox.shrink();
    final rows = <Widget>[];
    for (var i = 0; i < tiles.length; i += columns) {
      final end = i + columns < tiles.length ? i + columns : tiles.length;
      final slice = tiles.sublist(i, end);
      // IntrinsicHeight is what makes two tiles in a row end at the same line
      // even when one of them carries a `foot` and the other does not. Without it
      // `stretch` has no height to stretch to inside a vertical list.
      rows.add(
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (var j = 0; j < slice.length; j++) ...[
                if (j > 0) SizedBox(width: gap),
                Expanded(child: slice[j]),
              ],
            ],
          ),
        ),
      );
    }
    return Column(
      children: [
        for (var i = 0; i < rows.length; i++) ...[if (i > 0) SizedBox(height: gap), rows[i]],
      ],
    );
  }
}
