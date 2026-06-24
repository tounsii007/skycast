import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

/// Softly pulses [child]'s opacity while [active] — a calm "alarm" used for
/// dangerously hot temperatures. Respects the platform "reduce motion" setting:
/// when animations are disabled it shows the child statically (the colour still
/// signals the alarm).
class Pulse extends StatelessWidget {
  final bool active;
  final Widget child;
  const Pulse({super.key, required this.active, required this.child});

  @override
  Widget build(BuildContext context) {
    final reduce = MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    if (!active || reduce) return child;
    return child
        .animate(onPlay: (c) => c.repeat(reverse: true))
        .fade(begin: 1, end: 0.45, duration: 750.ms, curve: Curves.easeInOut);
  }
}
