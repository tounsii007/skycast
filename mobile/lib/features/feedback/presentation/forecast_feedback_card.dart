import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/glass_card.dart';
import '../domain/feedback.dart';
import 'feedback_providers.dart';

/// "Was today's forecast accurate?" — a lightweight 👍/👎 engagement signal per place,
/// the mobile counterpart of the web M9 ForecastFeedback. Votes are stored locally
/// (dedup per place/day) and best-effort beaconed. Once voted, shows a thank-you and the
/// user's personal accuracy track record.
class ForecastFeedbackCard extends ConsumerWidget {
  final double lat;
  final double lon;
  final String countryCode;
  const ForecastFeedbackCard({
    super.key,
    required this.lat,
    required this.lon,
    this.countryCode = '',
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.watch(feedbackTickProvider); // rebuild after a vote
    final l = context.l10n;
    final store = ref.read(feedbackStoreProvider);
    final today = DateTime.now();
    final token = placeToken(lat, lon);
    final existing = store.verdictFor(token, today);
    final tally = store.tally();
    final pct = accuracyPct(tally.accurate, tally.off);
    final voted = existing != null;

    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(Icons.verified_outlined, size: 18, color: AppColors.primary),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                voted ? l.t('fb.thanks') : l.t('fb.question'),
                style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.ink),
              ),
            ),
          ]),
          const SizedBox(height: 12),
          if (!voted)
            Row(children: [
              Expanded(
                child: _voteButton(
                  context, ref,
                  icon: Icons.thumb_up_alt_outlined,
                  label: l.t('fb.accurate'),
                  color: AppColors.success,
                  verdict: Verdict.accurate,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _voteButton(
                  context, ref,
                  icon: Icons.thumb_down_alt_outlined,
                  label: l.t('fb.off'),
                  color: AppColors.warning,
                  verdict: Verdict.off,
                ),
              ),
            ])
          else
            Row(children: [
              Icon(
                existing == Verdict.accurate ? Icons.thumb_up_alt_rounded : Icons.thumb_down_alt_rounded,
                size: 16,
                color: existing == Verdict.accurate ? AppColors.success : AppColors.warning,
              ),
              const SizedBox(width: 8),
              if (pct != null)
                Expanded(
                  child: Text(
                    l.t('fb.yourAccuracy').replaceAll('{n}', '${tally.accurate + tally.off}').replaceAll('{p}', '$pct'),
                    style: TextStyle(fontSize: 12.5, color: AppColors.inkDim),
                  ),
                ),
            ]),
          const SizedBox(height: 8),
          Text(l.t('fb.help'), style: TextStyle(fontSize: 11, height: 1.4, color: AppColors.inkDim.withValues(alpha: 0.85))),
        ],
      ),
    );
  }

  Widget _voteButton(
    BuildContext context,
    WidgetRef ref, {
    required IconData icon,
    required String label,
    required Color color,
    required Verdict verdict,
  }) {
    return GestureDetector(
      onTap: () {
        HapticFeedback.selectionClick();
        ref.read(feedbackControllerProvider).vote(
              lat: lat, lon: lon, cc: countryCode, verdict: verdict,
            );
      },
      child: Container(
        height: 44,
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: color.withValues(alpha: 0.35)),
        ),
        child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
          Icon(icon, size: 17, color: color),
          const SizedBox(width: 8),
          Text(label, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: color)),
        ]),
      ),
    );
  }
}
