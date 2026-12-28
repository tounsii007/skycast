import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/network/warnings_api.dart';
import 'package:weathervio_mobile/core/notifications/notification_service.dart';
import 'package:weathervio_mobile/features/severe/domain/alerts.dart';
import 'package:weathervio_mobile/features/severe/domain/official_warning.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

/// Fake DioClient that returns a scripted payload and records the request, so the
/// WarningsApi can be tested without real network.
class _FakeDio extends DioClient {
  _FakeDio(this.handler);
  final dynamic Function(String url, Map<String, dynamic>? query) handler;
  String? lastUrl;
  Map<String, dynamic>? lastQuery;

  @override
  Future<dynamic> getJson(String url, {Map<String, dynamic>? query, CancelToken? cancel}) async {
    lastUrl = url;
    lastQuery = query;
    return handler(url, query);
  }
}

const _place = GeoPlace(
  id: 1,
  name: 'Marburg',
  latitude: 50.81,
  longitude: 8.77,
  country: 'Germany',
  countryCode: 'DE',
  admin1: 'Hesse',
  timezone: 'Europe/Berlin',
);

Map<String, dynamic> _warn(Map<String, dynamic> over) => {
      'id': 'w1',
      'severity': 'warning',
      'icon': '⛈️',
      'title': 'Gewitter · Rot',
      'detail': 'Kreis Marburg',
      'source': 'DWD',
      'kind': 'thunderstorm',
      'area': 'Kreis Marburg',
      ...over,
    };

void main() {
  group('OfficialWarning.fromJson', () {
    test('parses all fields and maps severity', () {
      final w = OfficialWarning.fromJson(_warn({}));
      expect(w.id, 'w1');
      expect(w.severity, Severity.warning);
      expect(w.source, 'DWD');
      expect(w.kind, 'thunderstorm');
      expect(w.title, 'Gewitter · Rot');
      expect(w.area, 'Kreis Marburg');
    });

    test('maps severity strings and defaults unknowns to advisory', () {
      expect(OfficialWarning.severityFrom('warning'), Severity.warning);
      expect(OfficialWarning.severityFrom('watch'), Severity.watch);
      expect(OfficialWarning.severityFrom('advisory'), Severity.advisory);
      expect(OfficialWarning.severityFrom('???'), Severity.advisory);
    });

    test('tolerates missing fields with safe defaults', () {
      final w = OfficialWarning.fromJson({'id': 'x'});
      expect(w.id, 'x');
      expect(w.icon, '⚠️');
      expect(w.kind, 'other');
      expect(w.severity, Severity.advisory);
    });
  });

  group('WarningsApi.fetch', () {
    test('keeps partial warnings and never treats missing status as an all-clear', () async {
      final partial = WarningsApi(_FakeDio((_, _) => {'status': 'partial', 'warnings': [_warn({})]}));
      final result = await partial.fetchResult(_place, 'de');
      expect(result.status, WarningStatus.partial);
      expect(result.warnings, hasLength(1));
      final legacy = WarningsApi(_FakeDio((_, _) => {'warnings': []}));
      expect((await legacy.fetchResult(_place, 'de')).status, WarningStatus.unavailable);
      final unsupported = WarningsApi(_FakeDio((_, _) => {'status': 'unsupported', 'warnings': []}));
      expect((await unsupported.fetchResult(_place, 'de')).status, WarningStatus.unsupported);
    });
    test('sends country code + lang + admin1 and parses warnings', () async {
      final dio = _FakeDio((url, q) => {
            'warnings': [_warn({}), _warn({'id': 'w2', 'severity': 'watch'})],
          });
      final out = await WarningsApi(dio).fetch(_place, 'de');
      expect(out, hasLength(2));
      expect(out.first.id, 'w1');
      expect(dio.lastUrl, contains('/api/warnings'));
      expect(dio.lastQuery!['country'], 'DE'); // ISO code, not "Germany"
      expect(dio.lastQuery!['lang'], 'de');
      expect(dio.lastQuery!['admin1'], 'Hesse');
    });

    test('returns [] on a thrown error (best-effort)', () async {
      final dio = _FakeDio((url, q) => throw Exception('network'));
      expect(await WarningsApi(dio).fetch(_place, 'en'), isEmpty);
    });

    test('returns [] when the payload has no warnings list', () async {
      final dio = _FakeDio((url, q) => {'warnings': null});
      expect(await WarningsApi(dio).fetch(_place, 'en'), isEmpty);
    });

    test('drops entries with no id', () async {
      final dio = _FakeDio((url, q) => {
            'warnings': [_warn({}), {'severity': 'warning'}], // 2nd has no id
          });
      final out = await WarningsApi(dio).fetch(_place, 'en');
      expect(out, hasLength(1));
    });
  });

  group('AlertNotification.fromWarning', () {
    test('uses the literal localized title/detail and appends the place', () {
      final w = OfficialWarning.fromJson(_warn({}));
      final n = AlertNotification.fromWarning(w, prefix: 'Marburg');
      expect(n.id, 'w1');
      expect(n.severity, Severity.warning);
      expect(n.title, '⛈️ Gewitter · Rot · Marburg');
      expect(n.body, 'Kreis Marburg');
    });

    test('falls back to area when detail is empty, no prefix', () {
      final w = OfficialWarning.fromJson(_warn({'detail': '', 'area': 'Hesse'}));
      final n = AlertNotification.fromWarning(w);
      expect(n.title, '⛈️ Gewitter · Rot');
      expect(n.body, 'Hesse');
    });
  });
}
