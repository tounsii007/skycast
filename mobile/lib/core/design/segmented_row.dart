import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

/// One choice in a [SegmentedRow].
class Segment<T> {
  final T value;

  /// Shown in the segment. Either this or [icon] — a segment with both is a button.
  final String? label;
  final IconData? icon;

  /// Required when the segment shows only an icon: a control whose sole label is a
  /// picture cannot be operated with a screen reader.
  final String? semanticLabel;

  const Segment(this.value, {this.label, this.icon, this.semanticLabel})
      : assert(label != null || icon != null, 'a segment needs a label or an icon'),
        assert(label != null || semanticLabel != null,
            'an icon-only segment needs a semanticLabel');
}

/// A row of mutually exclusive choices inside one track.
///
/// Three views drew this by hand — the history window (14/21/30 days), the outlook's
/// layer picker and the map's basemap row — with the same track, the same 0.2 wash on
/// the active segment and three different corner radii. All three also used a
/// `GestureDetector` around a `Container`, which gives no ripple, no pressed state and
/// no radio semantics; and at 8 px of vertical padding the target came out around 34 px
/// high, under every platform's minimum.
class SegmentedRow<T> extends StatelessWidget {
  final List<Segment<T>> segments;
  final T value;
  final ValueChanged<T> onChanged;

  /// Share the available width between the segments. Pass false where the row sits
  /// beside something else and has no width of its own to divide — an Expanded child
  /// in an unbounded Row cannot be laid out at all.
  final bool expanded;

  const SegmentedRow({
    super.key,
    required this.segments,
    required this.value,
    required this.onChanged,
    this.expanded = true,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(Rd.tile),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        mainAxisSize: expanded ? MainAxisSize.max : MainAxisSize.min,
        children: [
          for (final s in segments)
            _maybeExpanded(
              expanded,
              Semantics(
                inMutuallyExclusiveGroup: true,
                selected: s.value == value,
                button: true,
                label: s.semanticLabel ?? s.label,
                excludeSemantics: true,
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(Rd.chip),
                    onTap: () {
                      if (s.value == value) return;
                      HapticFeedback.selectionClick();
                      onChanged(s.value);
                    },
                    child: AnimatedContainer(
                      duration: Mo.fast,
                      curve: Curves.easeOut,
                      height: 38,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: s.value == value
                            ? AppColors.primary.withValues(alpha: 0.2)
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(Rd.chip),
                      ),
                      padding: expanded
                          ? EdgeInsets.zero
                          : const EdgeInsets.symmetric(horizontal: Sp.md),
                      child: s.icon != null
                          ? Icon(
                              s.icon,
                              size: 18,
                              color: s.value == value ? AppColors.primary : AppColors.inkSoft,
                            )
                          : Text(
                              s.label!,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: s.value == value ? AppColors.primary : AppColors.inkDim,
                              ),
                            ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  static Widget _maybeExpanded(bool expanded, Widget child) =>
      expanded ? Expanded(child: child) : child;
}
