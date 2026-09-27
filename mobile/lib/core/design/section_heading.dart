import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

/// The heading above a group of cards.
///
/// It replaces `SectionLabel`, which set every section in 11 px letter-spaced
/// capitals. Capitals were the fashionable eyebrow when this app was written and
/// they cost real legibility: they defeat word-shape reading, they are read out
/// letter-by-letter by some screen readers, and in the thirty-odd languages this
/// app ships they mangle scripts that have no case at all. The web app dropped
/// the same eyebrows; this is the mobile half of that change.
///
/// [trailing] holds the section's own action (a "details" link, a unit toggle),
/// so a heading and its button stay one widget instead of an ad-hoc `Row` with
/// an `Expanded` around the label.
class SectionHeading extends StatelessWidget {
  final String text;

  /// One line of context under the heading. Use it where the section needs a
  /// sentence rather than a legend.
  final String? sub;

  /// Action aligned to the end of the heading row.
  final Widget? trailing;

  /// Space above the heading. The default separates it from the card before it;
  /// pass 0 for the first heading on a screen.
  final double top;

  const SectionHeading(
    this.text, {
    super.key,
    this.sub,
    this.trailing,
    this.top = Sp.xl,
  });

  @override
  Widget build(BuildContext context) {
    final title = Text(
      text,
      style: TextStyle(
        fontSize: 15.5,
        fontWeight: FontWeight.w700,
        height: 1.25,
        letterSpacing: -0.1,
        color: AppColors.ink,
      ),
    );
    return Padding(
      padding: EdgeInsetsDirectional.only(top: top, bottom: Sp.md, start: Sp.xs),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(child: Semantics(header: true, child: title)),
              ?trailing,
            ],
          ),
          if (sub != null) ...[
            const SizedBox(height: 3),
            Text(
              sub!,
              style: TextStyle(fontSize: 12.5, height: 1.4, color: AppColors.inkSoft),
            ),
          ],
        ],
      ),
    );
  }
}

/// The heading inside a card, where the card's own padding already supplies the
/// space a [SectionHeading] would add. Same type scale, no outer margin — the
/// web keeps card headings free of icons too, so the eye can tell "this names a
/// region of the page" from "this names one number".
class CardHeading extends StatelessWidget {
  final String text;
  final Widget? trailing;

  const CardHeading(this.text, {super.key, this.trailing});

  @override
  Widget build(BuildContext context) => Row(
        children: [
          Expanded(
            child: Semantics(
              header: true,
              child: Text(
                text,
                style: TextStyle(
                  fontSize: 14.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.ink,
                ),
              ),
            ),
          ),
          ?trailing,
        ],
      );
}
