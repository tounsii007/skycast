import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/app_colors.dart';

/// Premium frosted-glass surface.
class GlassCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final bool strong;
  final double radius;
  final Color? borderColor;
  final VoidCallback? onTap;

  /// Accessibility label. On a tappable card it names the button for screen
  /// readers; on a static card it adds a grouping label. Optional — content
  /// text is still read either way.
  final String? semanticLabel;

  const GlassCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(18),
    this.strong = false,
    this.radius = 26,
    this.borderColor,
    this.onTap,
    this.semanticLabel,
  });

  @override
  Widget build(BuildContext context) {
    final br = BorderRadius.circular(radius);
    final isLight = AppColors.isLight;
    // Theme-aware frosted fill (the palette already defines light/dark glass) with
    // a soft top sheen so the light catches the upper edge — a modern glass look.
    final base = strong ? AppColors.glassFillStrong : AppColors.glassFill;
    final sheen = isLight
        ? Colors.white.withValues(alpha: strong ? 0.85 : 0.7)
        : Colors.white.withValues(alpha: strong ? 0.14 : 0.09);
    final card = ClipRRect(
      borderRadius: br,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 22, sigmaY: 22),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            borderRadius: br,
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [sheen, base, base],
              stops: const [0.0, 0.32, 1.0],
            ),
            border: Border.all(
              color: borderColor ?? (strong ? AppColors.borderStrong : AppColors.border),
              width: 1,
            ),
            boxShadow: [
              BoxShadow(
                color: isLight ? const Color(0x14143A6B) : const Color(0x66020610),
                blurRadius: isLight ? 18 : 30,
                offset: Offset(0, isLight ? 8 : 18),
              ),
            ],
          ),
          child: child,
        ),
      ),
    );
    if (onTap == null) {
      // `container: true` is what makes the label a node of its own. Without it
      // the annotation had nowhere to land and five screens' grouping labels —
      // pollen band, country temperature, the AQI/UV/pollen tiles, the nowcast —
      // were silently dropped from the accessibility tree.
      return semanticLabel == null
          ? card
          : Semantics(container: true, label: semanticLabel, child: card);
    }
    return Semantics(
      button: true,
      label: semanticLabel,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: br,
          onTap: () {
            HapticFeedback.selectionClick();
            onTap!();
          },
          child: card,
        ),
      ),
    );
  }
}

class SectionLabel extends StatelessWidget {
  final String text;
  const SectionLabel(this.text, {super.key});
  @override
  Widget build(BuildContext context) => Text(
        text.toUpperCase(),
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          letterSpacing: 1.6,
          color: AppColors.inkDim,
        ),
      );
}
