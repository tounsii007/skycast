import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/app_providers.dart';

/// App theme preference: system (default), light or dark. Persisted so the
/// choice survives restarts. The root binds [AppColors.active] to the brightness
/// MaterialApp actually resolves from this.
class ThemeModeNotifier extends Notifier<ThemeMode> {
  static const _key = 'skycast.themeMode';

  @override
  ThemeMode build() {
    switch (ref.read(sharedPreferencesProvider).getString(_key)) {
      case 'light':
        return ThemeMode.light;
      case 'dark':
        return ThemeMode.dark;
      default:
        return ThemeMode.system;
    }
  }

  void setMode(ThemeMode mode) {
    state = mode;
    final prefs = ref.read(sharedPreferencesProvider);
    if (mode == ThemeMode.system) {
      prefs.remove(_key);
    } else {
      prefs.setString(_key, mode == ThemeMode.light ? 'light' : 'dark');
    }
  }
}

final themeModeProvider =
    NotifierProvider<ThemeModeNotifier, ThemeMode>(ThemeModeNotifier.new);
