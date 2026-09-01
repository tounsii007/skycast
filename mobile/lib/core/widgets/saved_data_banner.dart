import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

import '../l10n/app_localizations.dart';
import '../providers/app_providers.dart';
import '../theme/app_colors.dart';

/// Says, once per screen, that what is on it came off the disk rather than the network.
///
/// The stamp matters as much as the sentence: "saved data" alone leaves the user
/// guessing whether they are looking at this morning or last Tuesday, and a weather app
/// that cannot answer that is worse than one that admits it failed.
class SavedDataNotice extends StatelessWidget {
  /// When the served copy was stored. Null renders the plain sentence.
  final DateTime? savedAt;

  /// Now, injectable so the "today vs earlier" wording is testable.
  final DateTime? now;

  const SavedDataNotice({super.key, this.savedAt, this.now});

  /// Time of day for a copy saved today, date + time for an older one. Returns an
  /// empty string when the locale's date symbols are unavailable — a missing stamp
  /// must never take the whole screen down.
  static String stamp(DateTime savedAt, DateTime now) {
    try {
      final sameDay =
          savedAt.year == now.year && savedAt.month == now.month && savedAt.day == now.day;
      return sameDay
          ? DateFormat.jm().format(savedAt)
          : '${DateFormat.MMMd().format(savedAt)} ${DateFormat.jm().format(savedAt)}';
    } catch (_) {
      return '';
    }
  }

  @override
  Widget build(BuildContext context) {
    final base = context.l10n.t('lbl.offlineCached');
    final at = savedAt;
    final s = at == null ? '' : stamp(at, now ?? DateTime.now());
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.warning.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.warning.withValues(alpha: 0.4)),
      ),
      child: Row(children: [
        Icon(Icons.cloud_off_rounded, size: 16, color: AppColors.warning),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            s.isEmpty ? base : '$base · $s',
            style:
                TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.warning),
          ),
        ),
      ]),
    );
  }
}

/// The notice for one screen, or nothing at all while that screen's data is fresh.
/// Drop it at the top of a screen's list: `const SavedDataBanner(tag: 'climate')`.
class SavedDataBanner extends ConsumerWidget {
  final String tag;

  /// Space below the notice, skipped along with it when the data is fresh.
  final double gap;

  const SavedDataBanner({super.key, required this.tag, this.gap = 14});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final savedAt = ref.watch(offlineStatusProvider.select((m) => m[tag]));
    if (savedAt == null) return const SizedBox.shrink();
    return Padding(
      padding: EdgeInsets.only(bottom: gap),
      child: SavedDataNotice(savedAt: savedAt),
    );
  }
}
