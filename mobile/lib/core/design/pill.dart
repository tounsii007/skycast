import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

/// A short tinted badge: a band name, a severity, a count, a source.
///
/// The shape had been written out seven times — six padding combinations, three
/// fill alphas, two radii (20 and 99, which look the same only because the box is
/// short) and four font sizes between 10 and 12. None of that was a decision; it
/// was seven people writing the same Container.
///
/// The tint carries the meaning, so a pill says what it is with colour and does
/// not need a frame as well.
class Pill extends StatelessWidget {
  final String text;

  /// Meaning colour. Defaults to the brand primary.
  final Color? tint;

  /// A small leading dot in the tint, for a pill that names a state rather than a
  /// value ("warming", "calmer").
  final bool dot;

  /// A neutral pill on the plain surface, for a tag that carries no severity.
  final bool neutral;

  /// A leading glyph in the tint, where the pill names a hazard and the word alone
  /// would take a second to place.
  final IconData? icon;

  const Pill(
    this.text, {
    super.key,
    this.tint,
    this.dot = false,
    this.neutral = false,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final c = neutral ? AppColors.inkSoft : (tint ?? AppColors.primary);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Sp.sm + 2, vertical: Sp.xs),
      decoration: BoxDecoration(
        color: neutral
            ? AppColors.surfaceHi.withValues(alpha: 0.6)
            : c.withValues(alpha: AppColors.isLight ? 0.13 : 0.16),
        borderRadius: BorderRadius.circular(Rd.pill),
        border: neutral ? Border.all(color: AppColors.border) : null,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 12, color: c),
            const SizedBox(width: 4),
          ],
          if (dot) ...[
            Container(
              width: 5,
              height: 5,
              decoration: BoxDecoration(color: c, shape: BoxShape.circle),
            ),
            const SizedBox(width: 5),
          ],
          // A pill states one short fact. Without a limit it takes whatever width its
          // text asks for, and beside an Expanded title that is the title's width it
          // takes — up to 36 % of the row for the severe card's CAPITALS.
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                height: 1.2,
                color: c,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
