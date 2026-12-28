import 'dart:convert';
import 'dart:ui' show PlatformDispatcher;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/json_cache.dart';
import '../../../../core/network/warnings_api.dart';
import '../../../../core/providers/app_providers.dart';
import '../../../../core/config/app_config.dart';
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

/// Screen tag under which the forecast reports its staleness. See
/// [offlineStatusProvider] and `SavedDataBanner`.
const forecastTag = 'forecast';

/// Live forecast for the selected place. Watches only the coordinates so a
/// language-only re-localization of the place (same spot, translated text)
/// never triggers a redundant refetch. Falls back to the last good copy when the
/// network fails, reporting its age so the home screen can say so.
final forecastProvider = FutureProvider<Forecast>((ref) async {
  if (AppConfig.controlledWeather) throw UnsupportedError('legacy_forecast_unavailable');
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final hit = await ref.read(jsonCacheProvider).model<Forecast>(
        JsonCache.placeKey('forecast', lat, lon),
        () => ref.watch(weatherRepositoryProvider).getForecast(lat, lon),
        toJson: (f) => f.toJson(),
        fromJson: (j) => Forecast.fromJson((j as Map).cast<String, dynamic>()),
      );
  ref.read(offlineStatusProvider.notifier).report(forecastTag, hit.savedAt);
  return hit.value;
});

/// Official government severe-weather warnings for the selected place, localized
/// into the active app language (server-side). Best-effort: yields [] on any
/// failure, so the severe screen / notifications fall back to derived estimates.
/// Watches only the coordinates + language, so a language-only re-localization of
/// the place text doesn't refetch.
final officialWarningsResultProvider = FutureProvider<OfficialWarningsResult>((ref) async {
  final place = ref.watch(selectedPlaceProvider);
  final lang = ref.watch(localeProvider)?.languageCode ??
      PlatformDispatcher.instance.locale.languageCode;
  return ref.read(warningsApiProvider).fetchResult(place, lang);
});

final officialWarningsProvider = FutureProvider<List<OfficialWarning>>((ref) async {
  return (await ref.watch(officialWarningsResultProvider.future)).warnings;
});

/// Screen tag for air quality. Separate from [forecastTag]: the two come from
/// different endpoints and can perfectly well be fresh and saved at the same time.
const airQualityTag = 'air';

final airQualityProvider = FutureProvider<AirQuality>((ref) async {
  if (AppConfig.controlledWeather) throw UnsupportedError('air_data_unavailable');
  final (lat, lon) = ref.watch(selectedPlaceProvider.select((p) => (p.latitude, p.longitude)));
  final hit = await ref.read(jsonCacheProvider).model<AirQuality>(
        JsonCache.placeKey('aqi', lat, lon),
        () => ref.watch(weatherRepositoryProvider).getAirQuality(lat, lon),
        toJson: (a) => a.toJson(),
        fromJson: (j) => AirQuality.fromJson((j as Map).cast<String, dynamic>()),
      );
  ref.read(offlineStatusProvider.notifier).report(airQualityTag, hit.savedAt);
  return hit.value;
});
