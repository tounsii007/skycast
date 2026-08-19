// The mobile vote has to land in the SAME /api/feedback bucket the web pages write to.
// Two things decide that: the slug (validated server-side) and the country code.

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/feedback/presentation/feedback_providers.dart';

void main() {
  group('communityKey', () {
    test('builds the web city slug + an ISO-2 country code', () {
      expect(communityKey('Berlin', 'DE'), (slug: 'berlin', cc: 'DE'));
      expect(communityKey('München', 'de'), (slug: 'munchen', cc: 'DE'));
      expect(communityKey('Đà Nẵng', 'VN'), (slug: 'da-nang', cc: 'VN'));
    });

    test('drops a country code the endpoint would reject rather than sending it', () {
      expect(communityKey('Berlin', ''), (slug: 'berlin', cc: ''));
      expect(communityKey('Berlin', 'Germany'), (slug: 'berlin', cc: ''));
    });

    test('no usable slug → no community key, so the vote stays local', () {
      // A place whose name slugifies to nothing fails `^[a-z0-9-]{1,80}$` server-side;
      // beaconing it would be a vote silently dropped on arrival.
      expect(communityKey('東京', 'JP'), isNull);
      expect(communityKey('', 'DE'), isNull);
    });
  });
}
