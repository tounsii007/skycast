import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/notifications/briefing_preferences.dart';
import 'package:weathervio_mobile/core/notifications/briefing_copy.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';

void main() {
  test('reminder time and disable survive a fresh provider container', () async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    final first = ProviderContainer(overrides: [sharedPreferencesProvider.overrideWithValue(prefs)]);
    expect(first.read(briefingPreferencesProvider).minutes, 420);
    await first.read(briefingPreferencesProvider.notifier).update(enabled: false, minutes: 510);
    first.dispose();
    final restored = ProviderContainer(overrides: [sharedPreferencesProvider.overrideWithValue(prefs)]);
    addTearDown(restored.dispose);
    expect(restored.read(briefingPreferencesProvider), (enabled: false, minutes: 510));
    await restored.read(briefingPreferencesProvider.notifier).update(minutes: 2000);
    expect(restored.read(briefingPreferencesProvider).minutes, 1439);
  });

  test('every supported language has a timeless reminder', () {
    expect(briefingCopy.keys.toSet(), AppLocalizations.supportedCodes.toSet());
    for (final copy in briefingCopy.values) {
      expect(copy.$1, isNotEmpty);
      expect(copy.$2, isNotEmpty);
      expect(copy.$2, isNot(contains('°')));
    }
  });
}
