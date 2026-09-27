import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/app_colors.dart';
import '../widgets/glass_card.dart';
import 'icon_tile.dart';
import 'section_heading.dart';
import 'tokens.dart';

/// One way out of a view.
class ExploreLink {
  final IconData icon;
  final String label;

  /// Group colour, so a hazard link does not look like a settings link.
  final Color? tint;
  final VoidCallback onTap;

  const ExploreLink({
    required this.icon,
    required this.label,
    required this.onTap,
    this.tint,
  });
}

/// The card that closes a view: where to go from here.
///
/// A pushed view used to be a dead end — the only way on was back, then down a list
/// in the settings tab. The web app answered the same problem with one `ExploreMore`
/// card instead of a tail of separate nav cards, and for the same reason its own
/// audit gave: a page of eleven cards at identical spacing expresses no grouping at
/// all, so one more card at the bottom reads as more content rather than as a way
/// out. One card, rows of links, done.
class ExploreMore extends StatelessWidget {
  final String title;
  final List<ExploreLink> links;

  const ExploreMore({super.key, required this.title, required this.links});

  @override
  Widget build(BuildContext context) {
    if (links.isEmpty) return const SizedBox.shrink();
    return GlassCard(
      padding: const EdgeInsets.fromLTRB(Sp.lg, Sp.lg, Sp.lg, Sp.sm),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeading(title),
          const SizedBox(height: Sp.md),
          for (final link in links) _Row(link: link),
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  final ExploreLink link;
  const _Row({required this.link});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(Rd.chip),
          onTap: () {
            HapticFeedback.selectionClick();
            link.onTap();
          },
          child: Padding(
            // 44 px of row, so the target is the whole line rather than the glyph.
            padding: const EdgeInsets.symmetric(vertical: Sp.sm - 1),
            child: Row(
              children: [
                IconTile(link.icon, tint: link.tint, size: IconTileSize.sm),
                const SizedBox(width: Sp.md),
                Expanded(
                  child: Text(
                    link.label,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppColors.ink,
                    ),
                  ),
                ),
                Icon(Icons.chevron_right_rounded, size: 20, color: AppColors.inkDim),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
