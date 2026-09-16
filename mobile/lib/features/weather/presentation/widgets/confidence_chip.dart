import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../domain/forecast_confidence.dart';

/// A small pill showing the multi-model forecast confidence, "Model agreement · High confidence".
/// Renders nothing for [ForecastConfidence.unknown] (single-model / no signal), so it's safe to
/// drop in unconditionally. Pure → widget-tested.
///
/// Layout: one line when "[title] · [label]" fits the row; otherwise [title] and [label] stack
/// on two lines. The chip had no Flexible before, so a label wider than the row — de, sv and vi
/// on a 360-dp phone, where the hero leaves 252 dp for the text — overflowed the RenderFlex. A
/// plain Flexible would wrap in the middle of a phrase ("… · Mittlere" / "Verlässlichkeit"), so
/// the break goes between the two parts instead.
class ConfidenceChip extends StatelessWidget {
  const ConfidenceChip({super.key, required this.level, required this.title, required this.label});

  final ForecastConfidence level;

  /// What is rated — "Model agreement".
  final String title;

  /// The rating — "High confidence".
  final String label;

  /// Horizontal padding (8 + 8), icon (12) and gap (4): everything in the row besides the text.
  static const double _chrome = 32;

  /// Text and tint colour of the chip.
  ///
  /// Light: the -800 tones of the web pill. AppColors.success/danger are tuned for bare text; on
  /// the chip's 16 % tint they measured 3.39 and 3.91 : 1, and the fixed orange 1.83 : 1.
  /// Dark: the app's own status colours, 4.96 : 1 or better on the opaque chip fill below.
  static Color tone(ForecastConfidence level, {required bool light}) => switch (level) {
        ForecastConfidence.high => light ? const Color(0xFF006045) : AppColors.dark.success,
        ForecastConfidence.medium => light ? const Color(0xFF973C00) : const Color(0xFFFF9F43),
        ForecastConfidence.low => light ? const Color(0xFFA50036) : AppColors.dark.danger,
        ForecastConfidence.unknown => light ? AppColors.light.inkDim : AppColors.dark.inkDim,
      };

  /// The chip fill: the tint laid over the palette surface, so it is OPAQUE. The hero's glass is
  /// only 15 % (dark) / 70 % (light) opaque — with a translucent tint a bright sky behind the card
  /// dragged every colour below AA (dark over a sunny top band: 1.8–3.0 : 1).
  static Color fill(Color tone, Color surface) => Color.alphaBlend(tone.withValues(alpha: 0.16), surface);

  @override
  Widget build(BuildContext context) {
    if (level == ForecastConfidence.unknown) return const SizedBox.shrink();
    final color = tone(level, light: AppColors.isLight);
    final icon = switch (level) {
      ForecastConfidence.high => Icons.verified_rounded,
      ForecastConfidence.medium => Icons.adjust_rounded,
      ForecastConfidence.low => Icons.help_outline_rounded,
      ForecastConfidence.unknown => Icons.help_outline_rounded,
    };
    final style = TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: color);
    final oneLine = '$title · $label';

    return LayoutBuilder(builder: (context, constraints) {
      // Measure the one-line form exactly as Text lays it out: same merged style, scaler, locale.
      final painter = TextPainter(
        text: TextSpan(text: oneLine, style: DefaultTextStyle.of(context).style.merge(style)),
        textDirection: Directionality.of(context),
        textScaler: MediaQuery.textScalerOf(context),
        locale: Localizations.maybeLocaleOf(context),
        maxLines: 1,
      )..layout();
      final fits = !constraints.hasBoundedWidth || painter.width <= constraints.maxWidth - _chrome;
      final lineHeight = painter.preferredLineHeight;
      painter.dispose();

      return MergeSemantics(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
          decoration: BoxDecoration(
            color: fill(color, AppColors.surface),
            // A full capsule on one line (~19 dp high), a rounded rectangle on two.
            borderRadius: BorderRadius.circular(10),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // As tall as one text line, so the icon stays centred on the FIRST line.
              SizedBox(width: 12, height: lineHeight, child: Icon(icon, size: 12, color: color)),
              const SizedBox(width: 4),
              Flexible(
                child: fits
                    ? Text(oneLine, style: style)
                    : Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [Text(title, style: style), Text(label, style: style)],
                      ),
              ),
            ],
          ),
        ),
      );
    });
  }
}
