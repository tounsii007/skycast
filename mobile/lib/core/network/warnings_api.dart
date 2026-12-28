import 'dio_client.dart';
import '../config/app_config.dart';
import '../../features/severe/domain/official_warning.dart';
import '../../features/weather/domain/entities/weather_entities.dart';

enum WarningStatus { ok, partial, unavailable, unsupported }

class OfficialWarningsResult {
  final WarningStatus status;
  final List<OfficialWarning> warnings;
  const OfficialWarningsResult(this.status, [this.warnings = const []]);
}

/// Client for OFFICIAL severe-weather warnings. These live on the Next.js WEB app
/// (`/api/warnings`), which resolves them server-side from the national authorities
/// (NWS, Meteoalarm, DWD, ECCC, JMA, BOM, MetService, WMO). Warnings are KEYLESS,
/// so — unlike the copilot, which must hop through the Java backend to keep the
/// Anthropic key server-side — the app calls the public web endpoint directly.
///
/// The origin comes from [AppConfig.webBase] (WEATHERVIO_ORIGIN / WEATHERVIO_WEB), so it
/// is covered by the same release-transport check as every other endpoint.
/// Every call is best-effort: any failure yields an empty list so the severe screen
/// and notifications simply fall back to the forecast-derived estimates.
class WarningsApi {
  static const webBase = AppConfig.webBase;

  final DioClient client;
  WarningsApi(this.client);

  /// Official warnings covering [place], localized into [lang] by the server, or
  /// [] on any failure. The country is sent as an ISO code (what the endpoint
  /// routes on); admin1 is forwarded for name-matched sources (Meteoalarm, JMA).
  Future<List<OfficialWarning>> fetch(GeoPlace place, String lang) async {
    return (await fetchResult(place, lang)).warnings;
  }

  Future<OfficialWarningsResult> fetchResult(GeoPlace place, String lang) async {
    try {
      final data = await client.getJson('$webBase/api/warnings', query: {
        'lat': place.latitude,
        'lon': place.longitude,
        'country': place.countryCode.isNotEmpty ? place.countryCode : place.country,
        'name': place.name,
        if (place.admin1 != null && place.admin1!.isNotEmpty) 'admin1': place.admin1,
        'lang': lang,
        'derived': '0',
      }).timeout(const Duration(seconds: 6));
      final list = (data as Map<String, dynamic>)['warnings'];
      if (list is! List) return const OfficialWarningsResult(WarningStatus.unavailable);
      final warnings = list
          .whereType<Map<String, dynamic>>()
          .map(OfficialWarning.fromJson)
          .where((w) => w.id.isNotEmpty)
          .toList();
      final status = switch (data['status']) {
        'ok' => WarningStatus.ok,
        'partial' => WarningStatus.partial,
        'unsupported' => WarningStatus.unsupported,
        _ => WarningStatus.unavailable,
      };
      return OfficialWarningsResult(status, warnings);
    } catch (_) {
      return const OfficialWarningsResult(WarningStatus.unavailable);
    }
  }
}
