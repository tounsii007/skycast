import 'alerts.dart' show Severity;

/// An OFFICIAL government severe-weather warning fetched from the web app's
/// `/api/warnings` endpoint (NWS, Meteoalarm, DWD, ECCC, JMA, BOM, MetService,
/// WMO aggregator). Unlike [WeatherAlert] — whose title/detail are l10n KEYS for
/// forecast-derived estimates — these arrive ALREADY localized (the request sends
/// `lang`, so the server returns localized `kind / level` text) and
/// carry the issuing [source] for attribution. Literal text, not keys.
class OfficialWarning {
  /// Stable upstream id (e.g. a DWD IDENTIFIER) — the notification dedupe key.
  final String id;
  final Severity severity;
  final String icon;
  final String title; // server-localized
  final String detail; // server-localized (usually the affected area)
  final String source; // issuing authority, e.g. "DWD", "NWS", "Meteoalarm"
  final String kind; // classified type, e.g. "thunderstorm"
  final String area; // proper-noun area the warning covers

  const OfficialWarning({
    required this.id,
    required this.severity,
    required this.icon,
    required this.title,
    required this.detail,
    required this.source,
    required this.kind,
    required this.area,
  });

  static Severity severityFrom(String s) {
    switch (s) {
      case 'warning':
        return Severity.warning;
      case 'watch':
        return Severity.watch;
      default:
        return Severity.advisory;
    }
  }

  factory OfficialWarning.fromJson(Map<String, dynamic> j) {
    String str(dynamic v, [String fallback = '']) => v == null ? fallback : v.toString();
    return OfficialWarning(
      id: str(j['id']),
      severity: severityFrom(str(j['severity'])),
      icon: str(j['icon'], '⚠️'),
      title: str(j['title']),
      detail: str(j['detail']),
      source: str(j['source']),
      kind: str(j['kind'], 'other'),
      area: str(j['area']),
    );
  }
}
