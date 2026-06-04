import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/app_providers.dart';
import 'app_localizations.dart';

/// Selected app language. `null` means "follow the system locale" — the default,
/// so a fresh install shows in the device language automatically.
class LocaleNotifier extends Notifier<Locale?> {
  static const _key = 'skycast.locale';

  @override
  Locale? build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_key);
    if (raw != null && raw.isNotEmpty) return Locale(raw);
    return null;
  }

  /// Pass null to follow the system language again.
  void setLanguage(String? code) {
    state = code == null ? null : Locale(code);
    final prefs = ref.read(sharedPreferencesProvider);
    if (code == null) {
      prefs.remove(_key);
    } else {
      prefs.setString(_key, code);
    }
  }

  /// Auto-pick a language from a detected location — only if the user is still
  /// on "system default" (we never override an explicit manual choice).
  void deriveFromCountry(String countryCode) {
    if (state != null) return;
    final lang = languageForCountry(countryCode);
    if (lang != null) {
      state = Locale(lang);
      ref.read(sharedPreferencesProvider).setString(_key, lang);
    }
  }
}

final localeProvider = NotifierProvider<LocaleNotifier, Locale?>(LocaleNotifier.new);

/// Maps an ISO country to a supported app language (best-effort heuristic).
String? languageForCountry(String cc) {
  const map = {
    'DE': 'de', 'AT': 'de', 'CH': 'de', 'LI': 'de',
    'FR': 'fr', 'BE': 'fr', 'LU': 'fr', 'MC': 'fr', 'SN': 'fr', 'CI': 'fr',
    'TN': 'ar', 'MA': 'ar', 'DZ': 'ar', 'EG': 'ar', 'SA': 'ar', 'AE': 'ar',
    'QA': 'ar', 'KW': 'ar', 'JO': 'ar', 'LB': 'ar', 'IQ': 'ar',
    'ES': 'es', 'MX': 'es', 'AR': 'es', 'CO': 'es', 'CL': 'es', 'PE': 'es', 'VE': 'es',
    'GB': 'en', 'US': 'en', 'AU': 'en', 'CA': 'en', 'IE': 'en', 'NZ': 'en',
  };
  final lang = map[cc.toUpperCase()];
  return lang != null && AppLocalizations.supportedCodes.contains(lang) ? lang : null;
}
