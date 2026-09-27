import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'tokens.dart';

/// What a [Notice] is saying.
enum NoticeTone { info, warn, danger, success }

/// A short aside in the flow of a view: a caveat, a data-source note, a "we are
/// serving you yesterday's copy" admission.
///
/// Every screen used to draw its own version of this box — same shape, different
/// alpha, different corner, sometimes an emoji for the icon. One widget means the
/// user learns the shape once, and it means the tint comes from the palette
/// rather than a hard-coded amber that turns illegible on the light theme.
class Notice extends StatelessWidget {
  final NoticeTone tone;

  /// The body. Set in [AppColors.ink] so a long sentence stays comfortable to
  /// read; the tint lives in the icon and the frame.
  final String text;

  /// Optional lead line, set in the tone colour.
  final String? title;

  /// Overrides the tone's default glyph.
  final IconData? icon;

  /// One line, tinted text, tighter box — for the banner kind of notice that
  /// sits above a screen's content rather than inside it.
  final bool compact;

  /// Action at the end of the row (a "retry", a "learn more").
  final Widget? trailing;

  /// Extra content under the text, inside the same box — a link out, a small list.
  /// Use it where the aside has a next step rather than a single action.
  final Widget? child;

  const Notice(
    this.text, {
    super.key,
    this.tone = NoticeTone.info,
    this.title,
    this.icon,
    this.compact = false,
    this.trailing,
    this.child,
  });

  Color get _tint => switch (tone) {
        NoticeTone.info => AppColors.primary,
        NoticeTone.warn => AppColors.warning,
        NoticeTone.danger => AppColors.danger,
        NoticeTone.success => AppColors.success,
      };

  IconData get _icon =>
      icon ??
      switch (tone) {
        NoticeTone.info => Icons.info_outline_rounded,
        NoticeTone.warn => Icons.warning_amber_rounded,
        NoticeTone.danger => Icons.error_outline_rounded,
        NoticeTone.success => Icons.check_circle_outline_rounded,
      };

  @override
  Widget build(BuildContext context) {
    final c = _tint;
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: Sp.md + 2,
        vertical: compact ? Sp.sm + 2 : Sp.md,
      ),
      decoration: BoxDecoration(
        color: c.withValues(alpha: AppColors.isLight ? 0.11 : 0.14),
        borderRadius: BorderRadius.circular(Rd.tile),
        border: Border.all(color: c.withValues(alpha: 0.38)),
      ),
      child: Row(
        crossAxisAlignment: compact ? CrossAxisAlignment.center : CrossAxisAlignment.start,
        children: [
          Icon(_icon, size: compact ? 16 : 18, color: c),
          const SizedBox(width: Sp.sm + 2),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (title != null) ...[
                  Text(
                    title!,
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: c),
                  ),
                  const SizedBox(height: 2),
                ],
                Text(
                  text,
                  style: TextStyle(
                    fontSize: 12.5,
                    height: compact ? 1.2 : 1.45,
                    fontWeight: compact ? FontWeight.w600 : FontWeight.w400,
                    // A one-line banner earns the tint; a paragraph does not —
                    // coloured body text is measurably slower to read.
                    color: compact && title == null ? c : AppColors.ink,
                  ),
                ),
                if (child != null) ...[const SizedBox(height: Sp.sm), child!],
              ],
            ),
          ),
          if (trailing != null) ...[const SizedBox(width: Sp.sm), trailing!],
        ],
      ),
    );
  }
}

/// The note that names where a screen's numbers come from, or how old they are.
/// It closes a view — the web app puts the same line last, after the content the
/// reader came for.
class FreshnessNote extends StatelessWidget {
  final String text;
  const FreshnessNote(this.text, {super.key});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(Sp.xs, Sp.lg, Sp.xs, 0),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(Icons.info_outline_rounded, size: 13, color: AppColors.inkDim),
            const SizedBox(width: 6),
            Expanded(
              child: Text(
                text,
                style: TextStyle(fontSize: 11.5, height: 1.45, color: AppColors.inkDim),
              ),
            ),
          ],
        ),
      );
}
