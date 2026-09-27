import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../config/app_config.dart';
import '../providers/app_providers.dart';
import 'upstream.dart';
import 'warnings_api.dart';
import 'weathervio_api.dart';

/// Outcome of probing one backend surface.
enum ProbeState {
  /// Answered with usable data.
  ok,

  /// Answered, but not with what this endpoint is supposed to return (a proxy error
  /// page, an edge 404 on a path that is blocked in production, an HTML login wall).
  unexpected,

  /// Nothing answered: DNS, TLS, timeout, refused connection, no route.
  unreachable,
}

/// One probed surface: what it is, whether it answered, and how fast.
class ProbeResult {
  /// Stable id — also the l10n key suffix (`diag.probe.<id>`).
  final String id;

  /// The URL that was probed, shown verbatim so a misconfigured
  /// `--dart-define` is visible rather than merely suspected.
  final String url;
  final ProbeState state;
  final Duration latency;

  /// HTTP status when there was one, else null.
  final int? status;

  /// Short failure note (an exception type, or what came back instead). Never contains
  /// coordinates, place names or anything else user-identifying.
  final String? detail;

  const ProbeResult({
    required this.id,
    required this.url,
    required this.state,
    required this.latency,
    this.status,
    this.detail,
  });

  bool get healthy => state == ProbeState.ok;
}

/// Classifies a probe response. PURE — separated from the I/O so the (fiddly) rules
/// are unit-tested without a socket.
///
/// A reachable-but-wrong answer is deliberately NOT reported as healthy: the production
/// edge answers 404 for the Spring-internal paths and can serve an HTML error page for a
/// misrouted one, and "the host replied" would be a useless green tick in both cases.
ProbeState classifyProbe({
  required int? status,
  required Object? body,
  required bool expectsJson,
}) {
  if (status == null) return ProbeState.unreachable;
  if (status < 200 || status >= 300) return ProbeState.unexpected;
  if (!expectsJson) return ProbeState.ok;
  if (body is Map || body is List) return ProbeState.ok;
  return ProbeState.unexpected;
}

/// Probes the deployed surfaces the app depends on, so a user (or a developer staring at
/// an app that shows nothing) can tell WHICH tier is down rather than guessing: the Java
/// `api` container's own aggregation, its Open-Meteo passthrough, its tile streamer, and
/// the Next `backend` container's keyless warnings endpoint.
///
/// Every probe is cheap, anonymous and coordinate-free where possible — Null Island is
/// used for the weather probes precisely so the check never reports where the user is.
class BackendHealth {
  final Dio dio;
  BackendHealth(this.dio);

  static const _timeout = Duration(seconds: 8);

  Future<List<ProbeResult>> probeAll() => Future.wait([
        _probe(
          id: 'api',
          url: '${WeathervioApi.base}/forecast',
          query: const {'lat': 0, 'lon': 0},
        ),
        _probe(
          id: 'upstream',
          url: Upstream.forecast,
          query: const {'latitude': 0, 'longitude': 0, 'current': 'temperature_2m'},
        ),
        _probe(
          id: 'tiles',
          // The single z0 world tile — the smallest thing the streamer can be asked for.
          // Esri, not CARTO: since the map stopped drawing CARTO tiles this probe would
          // otherwise test a dependency the app no longer has, and CARTO answers a keyless
          // request with a 200 either way, so it could never have reported the difference.
          url: Upstream.tile(
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/0/0/0'),
          expectsJson: false,
        ),
        _probe(
          id: 'warnings',
          url: '${WarningsApi.webBase}/api/warnings',
          query: const {'lat': 0, 'lon': 0, 'country': 'DE', 'name': 'probe', 'lang': 'en'},
        ),
      ]);

  Future<ProbeResult> _probe({
    required String id,
    required String url,
    Map<String, dynamic>? query,
    bool expectsJson = true,
  }) async {
    final started = DateTime.now();
    try {
      final res = await dio
          .get<dynamic>(
            url,
            queryParameters: query,
            options: Options(
              // Read the status ourselves so a 404/502 is a classified result, not a throw.
              validateStatus: (_) => true,
              responseType: expectsJson ? ResponseType.json : ResponseType.bytes,
              receiveTimeout: _timeout,
              sendTimeout: _timeout,
            ),
          )
          .timeout(_timeout);
      final state = classifyProbe(
        status: res.statusCode,
        body: res.data,
        expectsJson: expectsJson,
      );
      return ProbeResult(
        id: id,
        url: url,
        state: state,
        latency: DateTime.now().difference(started),
        status: res.statusCode,
        detail: state == ProbeState.ok ? null : 'HTTP ${res.statusCode}',
      );
    } catch (e) {
      return ProbeResult(
        id: id,
        url: url,
        state: ProbeState.unreachable,
        latency: DateTime.now().difference(started),
        detail: e is DioException ? e.type.name : e.runtimeType.toString(),
      );
    }
  }
}

final backendHealthProvider = Provider<BackendHealth>(
  (ref) => BackendHealth(ref.read(dioClientProvider).dio),
);

/// Runs the probes on demand (the diagnostics sheet watches it; nothing else does, so a
/// user who never opens it never pays for the calls).
final backendProbeProvider = FutureProvider.autoDispose<List<ProbeResult>>(
  (ref) => ref.read(backendHealthProvider).probeAll(),
);

/// The origin every probe URL is derived from — shown at the top of the sheet so the
/// build's actual target is never in doubt.
String get configuredOrigin => AppConfig.origin;
