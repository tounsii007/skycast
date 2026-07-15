// Pure helpers for the per-place "was today's forecast accurate?" signal — the mobile
// counterpart of the web M9 feedback (web/src/lib/feedback.ts). Kept pure so validation +
// aggregation is unit-tested independently of storage. On mobile the vote is stored locally
// (the user's own accuracy track record) and best-effort beaconed to the backend.

enum Verdict { accurate, off }

/// Canonical string for storage / the beacon body.
String verdictKey(Verdict v) => v == Verdict.accurate ? 'accurate' : 'off';

/// Normalize a raw stored/received value to a [Verdict], or null when unrecognized.
Verdict? normalizeVerdict(Object? raw) {
  final s = (raw ?? '').toString().toLowerCase().trim();
  if (s == 'accurate' || s == 'up' || s == 'yes' || s == '1') return Verdict.accurate;
  if (s == 'off' || s == 'down' || s == 'no' || s == '0' || s == 'inaccurate') return Verdict.off;
  return null;
}

/// Percentage of "accurate" votes, or null when there are none yet (so the UI hides the
/// score rather than showing a meaningless 0%).
int? accuracyPct(int accurate, int off) {
  final total = accurate + off;
  if (total <= 0) return null;
  return ((accurate / total) * 100).round();
}

/// A stable per-place, per-day key so a user is asked at most once per place per day.
/// [placeKey] is a lat/lon token; [date] is truncated to the calendar day.
String voteKey(String placeKey, DateTime date) {
  final d = '${date.year.toString().padLeft(4, '0')}-'
      '${date.month.toString().padLeft(2, '0')}-'
      '${date.day.toString().padLeft(2, '0')}';
  return '$placeKey@$d';
}

/// Compact lat/lon place token (2 dp ≈ 1 km) for [voteKey].
String placeToken(double lat, double lon) => '${lat.toStringAsFixed(2)},${lon.toStringAsFixed(2)}';
