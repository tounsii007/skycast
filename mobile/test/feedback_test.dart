import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/features/feedback/data/feedback_store.dart';
import 'package:weathervio_mobile/features/feedback/domain/feedback.dart';

void main() {
  group('normalizeVerdict', () {
    test('accepts canonical + synonym forms', () {
      expect(normalizeVerdict('accurate'), Verdict.accurate);
      expect(normalizeVerdict('up'), Verdict.accurate);
      expect(normalizeVerdict('1'), Verdict.accurate);
      expect(normalizeVerdict('off'), Verdict.off);
      expect(normalizeVerdict('down'), Verdict.off);
      expect(normalizeVerdict('inaccurate'), Verdict.off);
    });
    test('rejects junk', () {
      expect(normalizeVerdict('maybe'), isNull);
      expect(normalizeVerdict(null), isNull);
    });
  });

  group('accuracyPct', () {
    test('rounds the accurate share, null when empty', () {
      expect(accuracyPct(3, 1), 75);
      expect(accuracyPct(0, 0), isNull);
      expect(accuracyPct(1, 0), 100);
    });
  });

  test('voteKey is stable per place per calendar day', () {
    final a = voteKey('12.34,56.78', DateTime(2026, 6, 29, 9));
    final b = voteKey('12.34,56.78', DateTime(2026, 6, 29, 23));
    final c = voteKey('12.34,56.78', DateTime(2026, 6, 30, 1));
    expect(a, b);
    expect(a, isNot(c));
  });

  test('placeToken rounds to ~1km', () {
    expect(placeToken(12.3456, 56.7891), '12.35,56.79');
  });

  group('FeedbackStore', () {
    late FeedbackStore store;
    setUp(() async {
      SharedPreferences.setMockInitialValues({});
      store = FeedbackStore(await SharedPreferences.getInstance());
    });

    test('records, reads and dedups a vote', () async {
      final d = DateTime(2026, 6, 29, 12);
      expect(store.hasVoted('p', d), false);
      await store.record('p', d, Verdict.accurate);
      expect(store.hasVoted('p', d), true);
      expect(store.verdictFor('p', d), Verdict.accurate);
      // overwrite same day
      await store.record('p', d, Verdict.off);
      expect(store.verdictFor('p', d), Verdict.off);
    });

    test('tally aggregates across places/days', () async {
      await store.record('a', DateTime(2026, 6, 29), Verdict.accurate);
      await store.record('b', DateTime(2026, 6, 29), Verdict.accurate);
      await store.record('a', DateTime(2026, 6, 30), Verdict.off);
      final t = store.tally();
      expect(t.accurate, 2);
      expect(t.off, 1);
      expect(accuracyPct(t.accurate, t.off), 67);
    });
  });
}
