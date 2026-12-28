import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/app_providers.dart';

typedef BriefingPreferences = ({bool enabled, int minutes});

class BriefingPreferencesNotifier extends Notifier<BriefingPreferences> {
  @override
  BriefingPreferences build() {
    final prefs = ref.read(sharedPreferencesProvider);
    return (
      enabled: prefs.getBool('briefing.enabled') ?? true,
      minutes: (prefs.getInt('briefing.minutes') ?? 420).clamp(0, 1439),
    );
  }

  Future<void> update({bool? enabled, int? minutes}) async {
    state = (
      enabled: enabled ?? state.enabled,
      minutes: (minutes ?? state.minutes).clamp(0, 1439),
    );
    final prefs = ref.read(sharedPreferencesProvider);
    await prefs.setBool('briefing.enabled', state.enabled);
    await prefs.setInt('briefing.minutes', state.minutes);
  }
}

final briefingPreferencesProvider = NotifierProvider<BriefingPreferencesNotifier, BriefingPreferences>(BriefingPreferencesNotifier.new);
