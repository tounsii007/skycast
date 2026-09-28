import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../widgets/glass_card.dart';
import 'section_heading.dart';
import 'tokens.dart';

/// The frame every bottom sheet sits in.
///
/// Seven sheets built this by hand and no two agreed. Five wrote
/// `GlassCard(strong: true, radius: 28)`, the country sheet built its own gradient
/// `Container` with top-only corners; the grab handle appeared five times as a
/// `Container(width: 40, height: 4)` with a radius of 2 in four places and 99 in the
/// fifth; the inner padding came in five combinations from `(20,4,20,24)` to
/// `(12,16,12,24)`; and four of the seven had no [SafeArea], so their last row sat
/// under the home indicator. Only the search sheet padded for the keyboard, which is
/// the one sheet where it was obvious — the others would have needed it the moment
/// they grew a text field.
///
/// Two details are deliberate corrections rather than a vote of the majority:
///
///  * **Top-only corners.** A sheet is flush against the bottom screen edge, so
///    rounding its lower corners rounds them against nothing. Material rounds the top
///    pair only, and so did the one sheet whose author looked at it on a device.
///  * **Stretched children.** Five sheets left the `Column` at its default centre
///    alignment, which quietly centred their headings; a heading that starts at the
///    same x as the content under it is the whole point of [SectionHeading].
class SheetScaffold extends StatelessWidget {
  /// Heading text. Omit it for a sheet that leads with a head row of its own — the
  /// country sheet opens with a flag, a name and a temperature chip.
  final String? title;

  /// One line under [title].
  final String? subtitle;

  /// Content below the handle and the heading.
  final List<Widget> children;

  /// Fraction of the screen the sheet should fill. Only the country picker needs
  /// this: a four-column grid of every country has no natural height, so without a
  /// bound it asks for the whole screen and overflows.
  final double? heightFactor;

  const SheetScaffold({
    super.key,
    required this.children,
    this.title,
    this.subtitle,
    this.heightFactor,
  });

  @override
  Widget build(BuildContext context) {
    final body = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Under `stretch` an Align still centres its child, so the handle stays put.
        Align(
          child: Container(
            width: 40,
            height: 4,
            margin: const EdgeInsets.only(bottom: Sp.md),
            decoration: BoxDecoration(
              color: AppColors.border,
              borderRadius: BorderRadius.circular(Rd.pill),
            ),
          ),
        ),
        if (title != null) SectionHeading(title!, sub: subtitle, top: 0),
        ...children,
      ],
    );

    return Padding(
      // A no-op while the keyboard is down, and the difference between a usable and
      // an unreachable text field once it is up.
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: GlassCard(
        strong: true,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(Rd.sheet)),
        padding: EdgeInsets.zero,
        child: SafeArea(
          top: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(Sp.lg, Sp.md, Sp.lg, Sp.lg),
            child: heightFactor == null
                ? body
                : SizedBox(
                    height: MediaQuery.of(context).size.height * heightFactor!,
                    child: body,
                  ),
          ),
        ),
      ),
    );
  }
}

/// Opens [child] as a sheet in the app's frame.
///
/// The five arguments below were repeated at every call site, and two sites got them
/// wrong: the widget preview asked Material for its own opaque surface and its own
/// drag handle (so it was the one sheet that did not look like the app), and the theme
/// picker left `isScrollControlled` off, which caps a sheet at half the screen.
Future<T?> showAppSheet<T>(
  BuildContext context, {
  required Widget Function(BuildContext) builder,
}) =>
    showModalBottomSheet<T>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: builder,
    );
