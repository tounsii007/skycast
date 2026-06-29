import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_backend.dart';

void main() {
  const direct = 'https://api.anthropic.com/v1/messages';
  const proxy = 'https://proxy.example.com/v1/messages';

  group('llmKeyAllowed (release key-embedding guard)', () {
    test('disabled without an endpoint or a key', () {
      expect(llmKeyAllowed('', 'sk', release: false), isFalse);
      expect(llmKeyAllowed(direct, '', release: false), isFalse);
    });
    test('debug/profile may call the first-party API directly', () {
      expect(llmKeyAllowed(direct, 'sk', release: false), isTrue);
    });
    test('release REFUSES a raw key against the first-party API', () {
      expect(llmKeyAllowed(direct, 'sk', release: true), isFalse);
    });
    test('release allows a key-injecting proxy endpoint', () {
      expect(llmKeyAllowed(proxy, 'sk', release: true), isTrue);
    });
  });
}
