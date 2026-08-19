import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/upstream.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/utils/slug.dart';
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

/// Identifies a place to the SHARED community tally: the same city slug + country code
/// the web pages vote under, so a phone vote and a browser vote land in one bucket.
/// Null when the name carries no Latin characters to slugify (the endpoint would drop
/// such a vote), in which case the vote stays purely local.
({String slug, String cc})? communityKey(String placeName, String countryCode) {
  final slug = slugify(placeName);
  if (!isValidSlug(slug)) return null;
  final cc = countryCode.toUpperCase();
  return (slug: slug, cc: RegExp(r'^[A-Z]{2}$').hasMatch(cc) ? cc : '');
}

/// The community accuracy score for a place — how the crowd (web + mobile) rates this
/// forecast — or null while loading, when the place has no usable slug, or on any
/// failure. Best-effort by design: the card simply omits the line.
final communityAccuracyProvider =
    FutureProvider.family<int?, ({String name, String countryCode})>((ref, place) async {
  final key = communityKey(place.name, place.countryCode);
  if (key == null) return null;
  try {
    final data = await ref.read(dioClientProvider).getJson(
      Upstream.feedback,
      query: {'slug': key.slug, if (key.cc.isNotEmpty) 'cc': key.cc},
    ).timeout(const Duration(seconds: 4));
    final pct = (data as Map<String, dynamic>)['pct'];
    return pct is num ? pct.round() : null;
  } catch (_) {
    return null;
  }
});

/// Records a vote locally (dedup per place/day) and best-effort beacons it to the shared
/// community tally the web app writes to.
class FeedbackController {
  final Ref ref;
  FeedbackController(this.ref);

  Future<void> vote({
    required double lat,
    required double lon,
    required String cc,
    required Verdict verdict,
    String placeName = '',
    DateTime? at,
  }) async {
    final now = at ?? DateTime.now();
    // The LOCAL dedup key stays lat/lon — it must be unique per coordinate, and a user
    // who searched a place by name should not be re-asked for the same spot.
    final token = placeToken(lat, lon);
    await ref.read(feedbackStoreProvider).record(token, now, verdict);
    ref.read(feedbackTickProvider.notifier).bump();

    // The COMMUNITY beacon is keyed by the web's city slug, which is what the endpoint
    // validates and buckets on — a lat/lon token fails `^[a-z0-9-]{1,80}$` server-side
    // and would be dropped without a trace.
    final key = communityKey(placeName, cc);
    if (key == null) return;
    ref.read(dioClientProvider).beacon(Upstream.feedback, {
      'slug': key.slug,
      'cc': key.cc,
      'verdict': verdictKey(verdict),
    });
    ref.invalidate(communityAccuracyProvider);
  }
}

final feedbackControllerProvider = Provider<FeedbackController>((ref) => FeedbackController(ref));
