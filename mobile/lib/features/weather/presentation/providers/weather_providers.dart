import 'dart:convert';
import 'dart:ui' show PlatformDispatcher;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/app_providers.dart';
import '../../../../core/l10n/locale_provider.dart';
import '../../../../core/utils/units.dart';
import '../../../severe/domain/official_warning.dart';
import '../../data/geolocation.dart';
import '../../domain/entities/weather_entities.dart';

const defaultPlace = GeoPlace(
  id: 5391959,
  name: 'San Francisco',
  latitude: 37.7749,
  longitude: -122.4194,
  country: 'United States',
  countryCode: 'US',
  admin1: 'California',
  timezone: 'America/Los_Angeles',
  population: 864816,
  featureCode: 'PPLA2',
);

class PlaceNotifier extends Notifier<GeoPlace> {
  static const _key = 'skycast.place';

  @override
  GeoPlace build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_key);
    if (raw != null) {
      try {
        return GeoPlace.fromJson(jsonDecode(raw) as Map<String, dynamic>);
      } catch (_) {}
    }
    return defaultPlace;
  }

  void select(GeoPlace place) {
    state = place;
    ref.read(sharedPreferencesProvider).setString(_key, jsonEncode(place.toJson()));
    ref.read(recentsProvider.notifier).remember(place);
  }

  /// On app open: detect the precise current location and switch to it. The
  /// place name is requested in [lang] (the device language). Silently keeps the
  /// existing place if permission is denied or detection fails.
  Future<void> autoLocate(String lang) async {
    final place = await detectCurrentPlace(ref.read(dioClientProvider), lang: lang);
    if (place != null) select(place);
  }

  static const _langKey = 'skycast.place.lang';

  /// Re-fetches the current place's name/region/country in [lang] (by reverse-
  /// geocoding its coordinates) so the hero subtitle never reads in a stale
  /// language. Idempotent per language.
  Future<void> ensureLocalized(String lang) async {
    final prefs = ref.read(sharedPreferencesProvider);
    if (prefs.getString(_langKey) == lang) return;
    final fresh = await _relocalizePlace(ref, state, lang);
    state = fresh;
    prefs.setString(_key, jsonEncode(fresh.toJson()));
    prefs.setString(_langKey, lang);
  }

  // GeoPlace equality is coordinate-based (id/lat/lon), so a re-localized place
  // (same spot, translated text) is "equal". Notify anyway when the displayed
  // text changes so subtitles refresh; coordinate watchers stay unaffected.
  @override
  bool updateShouldNotify(GeoPlace previous, GeoPlace next) =>
      previous != next ||
      previous.name != next.name ||
      previous.subtitle != next.subtitle;
}

final selectedPlaceProvider = NotifierProvider<PlaceNotifier, GeoPlace>(PlaceNotifier.new);

class RecentsNotifier extends Notifier<List<GeoPlace>> {
  static const _key = 'skycast.recents';

  @override
  List<GeoPlace> build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_key);
    if (raw != null) {
      try {
        return (jsonDecode(raw) as List)
            .map((e) => GeoPlace.fromJson(e as Map<String, dynamic>))
            .toList();
      } catch (_) {}
    }
    return [defaultPlace];
  }

  void remember(GeoPlace place) {
    final next = [place, ...state.where((p) => p.id != place.id)].take(8).toList();
    state = next;
    ref.read(sharedPreferencesProvider).setString(
          _key,
          jsonEncode(next.map((p) => p.toJson()).toList()),
        );
  }

  static const _langKey = 'skycast.recents.lang';

  /// Re-localizes every saved place to [lang] (by reverse-geocoding each one's
  /// coordinates) so recents/favourites read consistently in the active language
  /// wherever they appear (search sheet, home favourites). Idempotent per
  /// language; entries that can't be reverse-geocoded keep their previous text.
  Future<void> ensureLocalized(String lang) async {
    final prefs = ref.read(sharedPreferencesProvider);
    if (prefs.getString(_langKey) == lang) return;
    final next = await Future.wait(state.map((p) => _relocalizePlace(ref, p, lang)));
    state = next;
    prefs.setString(_key, jsonEncode(next.map((p) => p.toJson()).toList()));
    prefs.setString(_langKey, lang);
  }
}

final recentsProvider = NotifierProvider<RecentsNotifier, List<GeoPlace>>(RecentsNotifier.new);

/// Hand-starred favourite places — persisted separately from the auto-populated
/// search [recentsProvider] (history). Mirrors the web's distinct Favorites vs
/// Verlauf lists, so a place can be pinned without depending on recency.
class FavoritesNotifier extends Notifier<List<GeoPlace>> {
  static const _key = 'skycast.favorites';

  @override
  List<GeoPlace> build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_key);
    if (raw != null) {
      try {
        return (jsonDecode(raw) as List)
            .map((e) => GeoPlace.fromJson(e as Map<String, dynamic>))
            .toList();
      } catch (_) {}
    }
    return const [];
  }

  bool _sameSpot(GeoPlace a, GeoPlace b) =>
      a.id == b.id ||
      ((a.latitude - b.latitude).abs() < 0.01 && (a.longitude - b.longitude).abs() < 0.01);

  bool isFavorite(GeoPlace p) => state.any((x) => _sameSpot(x, p));

  void toggle(GeoPlace p) {
    final next = isFavorite(p)
        ? state.where((x) => !_sameSpot(x, p)).toList()
        : [p, ...state].take(50).toList();
    state = next;
    ref.read(sharedPreferencesProvider).setString(
          _key,
          jsonEncode(next.map((x) => x.toJson()).toList()),
        );
  }
}

final favoritesProvider = NotifierProvider<FavoritesNotifier, List<GeoPlace>>(FavoritesNotifier.new);

/// Re-localizes [p] to [lang] by reverse-geocoding its coordinates, so the
/// name/region/country are refreshed from the lat/lon rather than the stored
/// name. This is robust to the script the place is currently stored in (e.g.
/// Greek or Cyrillic), where a forward search by the stale name would fail.
/// Preserves the place id and coordinates so the active forecast never refetches,
/// and returns [p] unchanged on any failure.
Future<GeoPlace> _relocalizePlace(Ref ref, GeoPlace p, String lang) =>
    reverseLocalizePlace(ref.read(dioClientProvider), p, lang);

class UnitsNotifier extends Notifier<UnitSystem> {
  static const _key = 'skycast.units';

  @override
  UnitSystem build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_key);
    return raw == 'imperial' ? UnitSystem.imperial : UnitSystem.metric;
  }

  void set(UnitSystem u) {
    state = u;
    ref.read(sharedPreferencesProvider).setString(_key, u.name);
  }

  void toggle() => set(state == UnitSystem.metric ? UnitSystem.imperial : UnitSystem.metric);
}

final unitsProvider = NotifierProvider<UnitsNotifier, UnitSystem>(UnitsNotifier.new);

/// Whether the last forecast load was served from the offline cache (true) or
/// fresh from the network (false). Drives the "showing saved data" banner.
class OfflineNotifier extends Notifier<bool> {
  @override
  bool build() => false;
  void set(bool v) {
    if (state != v) state = v;
  }
}

final offlineProvider = NotifierProvider<OfflineNotifier, bool>(OfflineNotifier.new);

/// Live forecast for the selected place. Watches only the coordinates so a
/// language-only re-localization of the place (same spot, translated text)
/// never triggers a redundant refetch. Caches the last good result and falls
/// back to it offline, flagging [offlineProvider] so the UI can say so.
final forecastProvider = FutureProvider<Forecast>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final prefs = ref.read(sharedPreferencesProvider);
  final key = 'skycast.cache.forecast.${lat.toStringAsFixed(2)},${lon.toStringAsFixed(2)}';
  try {
    final f = await ref.watch(weatherRepositoryProvider).getForecast(lat, lon);
    prefs.setString(key, jsonEncode(f.toJson()));
    ref.read(offlineProvider.notifier).set(false);
    return f;
  } catch (e) {
    final cached = prefs.getString(key);
    if (cached != null) {
      try {
        final f = Forecast.fromJson(jsonDecode(cached) as Map<String, dynamic>);
        ref.read(offlineProvider.notifier).set(true);
        return f;
      } catch (_) {/* corrupt cache — fall through to rethrow */}
    }
    rethrow;
  }
});

/// Official government severe-weather warnings for the selected place, localized
/// into the active app language (server-side). Best-effort: yields [] on any
/// failure, so the severe screen / notifications fall back to derived estimates.
/// Watches only the coordinates + language, so a language-only re-localization of
/// the place text doesn't refetch.
final officialWarningsProvider = FutureProvider<List<OfficialWarning>>((ref) async {
  final place = ref.watch(selectedPlaceProvider);
  final lang = ref.watch(localeProvider)?.languageCode ??
      PlatformDispatcher.instance.locale.languageCode;
  return ref.read(warningsApiProvider).fetch(place, lang);
});

final airQualityProvider = FutureProvider<AirQuality>((ref) async {
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final prefs = ref.read(sharedPreferencesProvider);
  final key = 'skycast.cache.aqi.${lat.toStringAsFixed(2)},${lon.toStringAsFixed(2)}';
  try {
    final a = await ref.watch(weatherRepositoryProvider).getAirQuality(lat, lon);
    prefs.setString(key, jsonEncode(a.toJson()));
    return a;
  } catch (e) {
    final cached = prefs.getString(key);
    if (cached != null) {
      try {
        return AirQuality.fromJson(jsonDecode(cached) as Map<String, dynamic>);
      } catch (_) {/* corrupt cache — fall through to rethrow */}
    }
    rethrow;
  }
});
