import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../domain/forecast_confidence.dart';

/// A small pill showing the multi-model forecast confidence (high/medium/low).
/// Renders nothing for [ForecastConfidence.unknown] (single-model / no signal),
/// so it's safe to drop in unconditionally. Pure → widget-tested.
class ConfidenceChip extends StatelessWidget {
  const ConfidenceChip({super.key, required this.level, required this.label});

  final ForecastConfidence level;
  final String label;

  @override
  Widget build(BuildContext context) {
    if (level == ForecastConfidence.unknown) return const SizedBox.shrink();
    final color = switch (level) {
      ForecastConfidence.high => AppColors.success,
      ForecastConfidence.medium => const Color(0xFFFF9F43),
      ForecastConfidence.low => AppColors.danger,
      ForecastConfidence.unknown => AppColors.inkDim,
    };
    final icon = switch (level) {
      ForecastConfidence.high => Icons.verified_rounded,
      ForecastConfidence.medium => Icons.adjust_rounded,
      ForecastConfidence.low => Icons.help_outline_rounded,
      ForecastConfidence.unknown => Icons.help_outline_rounded,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 12, color: color),
        const SizedBox(width: 4),
        Text(label, style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: color)),
      ]),
    );
  }
}
