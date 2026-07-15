import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/upstream.dart';
import '../../../core/providers/app_providers.dart';
import '../data/feedback_store.dart';
import '../domain/feedback.dart';

/// Local forecast-accuracy vote store (SharedPreferences-backed).
final feedbackStoreProvider = Provider<FeedbackStore>(
  (ref) => FeedbackStore(ref.read(sharedPreferencesProvider)),
);

/// Bumped after each vote so widgets watching it rebuild (the store itself is not a
/// Notifier — a tiny tick keeps the UI in sync without a heavier state object).
class _FeedbackTick extends Notifier<int> {
  @override
  int build() => 0;
  void bump() => state++;
}

final feedbackTickProvider = NotifierProvider<_FeedbackTick, int>(_FeedbackTick.new);

/// Records a vote locally (dedup per place/day) and best-effort beacons it to the
/// backend feedback endpoint (a no-op if that endpoint isn't deployed).
class FeedbackController {
  final Ref ref;
  FeedbackController(this.ref);

  Future<void> vote({
    required double lat,
    required double lon,
    required String cc,
    required Verdict verdict,
    DateTime? at,
  }) async {
    final now = at ?? DateTime.now();
    final token = placeToken(lat, lon);
    await ref.read(feedbackStoreProvider).record(token, now, verdict);
    ref.read(feedbackTickProvider.notifier).bump();
    // Best-effort community signal — mirrors the web /api/feedback beacon body.
    ref.read(dioClientProvider).beacon(Upstream.feedback, {
      'slug': token,
      'cc': cc,
      'verdict': verdictKey(verdict),
    });
  }
}

final feedbackControllerProvider = Provider<FeedbackController>((ref) => FeedbackController(ref));
