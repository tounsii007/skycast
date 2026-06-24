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
    final card = ClipRRect(
      borderRadius: br,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            borderRadius: br,
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: strong
                  ? const [Color(0x40142840), Color(0x18101C30)]
                  : const [Color(0x18121E36), Color(0x0E0C1626)],
            ),
            border: Border.all(
              color: borderColor ?? (strong ? AppColors.borderStrong : AppColors.border),
              width: 1,
            ),
            boxShadow: const [
              BoxShadow(color: Color(0x66020610), blurRadius: 30, offset: Offset(0, 18)),
            ],
          ),
          child: child,
        ),
      ),
    );
    if (onTap == null) {
      return semanticLabel == null ? card : Semantics(label: semanticLabel, child: card);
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
