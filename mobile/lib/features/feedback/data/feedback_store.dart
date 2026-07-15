import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../domain/feedback.dart';

/// Local per-place forecast-accuracy vote store. Persists the user's own votes so they
/// are asked at most once per place per day, and can be shown their personal accuracy
/// track record. Backed by a single JSON map in SharedPreferences.
class FeedbackStore {
  final SharedPreferences prefs;
  FeedbackStore(this.prefs);

  static const _key = 'feedback_votes_v1';

  Map<String, String> _read() {
    final raw = prefs.getString(_key);
    if (raw == null || raw.isEmpty) return {};
    try {
      final m = jsonDecode(raw);
      if (m is Map) {
        return {for (final e in m.entries) '${e.key}': '${e.value}'};
      }
    } catch (_) {/* corrupt → start fresh */}
    return {};
  }

  Future<void> _write(Map<String, String> m) => prefs.setString(_key, jsonEncode(m));

  /// The verdict already cast for [placeKey] on [date], or null if not yet voted.
  Verdict? verdictFor(String placeKey, DateTime date) =>
      normalizeVerdict(_read()[voteKey(placeKey, date)]);

  bool hasVoted(String placeKey, DateTime date) => _read().containsKey(voteKey(placeKey, date));

  /// Record (or overwrite) the vote for [placeKey] on [date].
  Future<void> record(String placeKey, DateTime date, Verdict v) async {
    final m = _read();
    m[voteKey(placeKey, date)] = verdictKey(v);
    await _write(m);
  }

  /// Aggregate the user's own votes into (accurate, off) counts.
  ({int accurate, int off}) tally() {
    var a = 0, o = 0;
    for (final v in _read().values) {
      final n = normalizeVerdict(v);
      if (n == Verdict.accurate) a++;
      if (n == Verdict.off) o++;
    }
    return (accurate: a, off: o);
  }
}
