import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/glass_card.dart';
import '../domain/feedback.dart';
import 'feedback_providers.dart';

/// "Was today's forecast accurate?" — a lightweight 👍/👎 engagement signal per place,
/// the mobile counterpart of the web ForecastFeedback. The vote is stored locally (dedup
/// per place/day, so the user is asked at most once a day per spot) AND beaconed into the
/// same community tally the web pages write to, keyed by the web's city slug — so the
/// crowd score shown here is the crowd score shown on the site.
class ForecastFeedbackCard extends ConsumerWidget {
  final double lat;
  final double lon;
  final String countryCode;

  /// Place name, slugified into the shared community key. Empty keeps the vote local.
  final String placeName;

  const ForecastFeedbackCard({
    super.key,
    required this.lat,
    required this.lon,
    this.countryCode = '',
    this.placeName = '',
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
    final community = ref
        .watch(communityAccuracyProvider((name: placeName, countryCode: countryCode)))
        .asData
        ?.value;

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
          if (community != null) ...[
            const SizedBox(height: 10),
            Row(children: [
              Icon(Icons.groups_2_outlined, size: 15, color: AppColors.accent),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  l.t('fb.community').replaceAll('{p}', '$community'),
                  style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.accent),
                ),
              ),
            ]),
          ],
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
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: Material(
      color: Colors.transparent,
      child: InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: () {
        HapticFeedback.selectionClick();
        ref.read(feedbackControllerProvider).vote(
              lat: lat, lon: lon, cc: countryCode, verdict: verdict, placeName: placeName,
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
      ),
      ),
    );
  }
}
