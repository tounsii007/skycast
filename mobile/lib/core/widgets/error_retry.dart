import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../l10n/app_localizations.dart';
import '../theme/app_colors.dart';

/// A consistent, actionable error/empty state — icon + message + optional
/// subtitle + optional retry — so a failed screen is never a dead end. Fades and
/// rises in for a modern feel. The single source of truth for error states.
class ErrorRetry extends StatelessWidget {
  final String? message;
  final String? subtitle;
  final IconData icon;
  final VoidCallback? onRetry;
  const ErrorRetry({
    super.key,
    this.message,
    this.subtitle,
    this.icon = Icons.cloud_off_rounded,
    this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 44, color: AppColors.inkDim),
            const SizedBox(height: 12),
            Text(
              message ?? l.t('lbl.couldntLoad'),
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.ink, fontSize: 16),
            ),
            if (subtitle != null) ...[
              const SizedBox(height: 4),
              Text(
                subtitle!,
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.inkDim, fontSize: 13),
              ),
            ],
            if (onRetry != null) ...[
              const SizedBox(height: 16),
              FilledButton.tonalIcon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh_rounded, size: 18),
                label: Text(l.t('lbl.retry')),
              ),
            ],
          ],
        ),
      ),
    ).animate().fadeIn(duration: 350.ms).slideY(begin: 0.08, end: 0, curve: Curves.easeOutCubic);
  }
}
