import 'package:flutter/material.dart';
import '../l10n/app_localizations.dart';
import '../theme/app_colors.dart';

/// A consistent, actionable error state — icon + message + optional retry —
/// so a failed screen is never a dead end (replaces bare "couldnt load" text).
class ErrorRetry extends StatelessWidget {
  final String? message;
  final VoidCallback? onRetry;
  const ErrorRetry({super.key, this.message, this.onRetry});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.cloud_off_rounded, size: 40, color: AppColors.inkDim),
            const SizedBox(height: 12),
            Text(
              message ?? l.t('lbl.couldntLoad'),
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.ink, fontSize: 15),
            ),
            if (onRetry != null) ...[
              const SizedBox(height: 14),
              FilledButton.tonalIcon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh_rounded, size: 18),
                label: Text(l.t('lbl.retry')),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
