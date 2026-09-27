import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

/// One choice in a scrolling row of them: a category, a sort order, a filter.
///
/// Named `SelectChip` rather than `ChoiceChip` because Material already exports that
/// name, and an ambiguous import is a worse tax than a slightly unusual word.
///
/// It is not a [Pill] — a pill states a fact and a chip takes a tap — and it is not a
/// [SegmentedRow] either: those share one track and one width, while these scroll
/// sideways and each is as wide as its label.
///
/// The two rows in the explore view drew it by hand with two radii and two accent
/// colours, and both were `GestureDetector` around a `Container`: no ripple, no
/// pressed state, no "selected" for a screen reader, and a target about 29 px high.
class SelectChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  /// Optional leading glyph, tinted with the chip.
  final IconData? icon;

  /// The colour of the chosen state. Defaults to the brand primary.
  final Color? tint;

  const SelectChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
    this.icon,
    this.tint,
  });

  @override
  Widget build(BuildContext context) {
    final c = tint ?? AppColors.primary;
    final fg = selected ? c : AppColors.inkSoft;
    return Padding(
      padding: const EdgeInsetsDirectional.only(end: Sp.sm),
      child: Semantics(
        button: true,
        selected: selected,
        label: label,
        excludeSemantics: true,
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(Rd.pill),
            onTap: () {
              HapticFeedback.selectionClick();
              onTap();
            },
            child: AnimatedContainer(
              duration: Mo.fast,
              curve: Curves.easeOut,
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: Sp.lg - 2),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: selected ? c.withValues(alpha: 0.18) : AppColors.surface,
                borderRadius: BorderRadius.circular(Rd.pill),
                border: Border.all(
                  color: selected ? c.withValues(alpha: 0.5) : AppColors.border,
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (icon != null) ...[
                    Icon(icon, size: 16, color: fg),
                    const SizedBox(width: 6),
                  ],
                  Text(
                    label,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: fg,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
