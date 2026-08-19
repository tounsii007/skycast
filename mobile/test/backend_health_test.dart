// The connection diagnostics exist to distinguish "the container is down" from "the edge
// answered something that is not our API" — the classification is the whole feature, so it
// is pinned here without a socket in the loop.

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/network/backend_health.dart';

void main() {
  group('classifyProbe', () {
    test('a 2xx carrying JSON is healthy', () {
      expect(
        classifyProbe(status: 200, body: const {'current': {}}, expectsJson: true),
        ProbeState.ok,
      );
      expect(
        classifyProbe(status: 204, body: const [], expectsJson: true),
        ProbeState.ok,
      );
    });

    test('no status at all means nothing answered', () {
      expect(
        classifyProbe(status: null, body: null, expectsJson: true),
        ProbeState.unreachable,
      );
    });

    test('an edge 404 on a blocked path is answered-but-wrong, not healthy', () {
      // nginx returns 404 for the Spring-internal /api/v1 paths; a green tick there
      // would be exactly the wrong signal.
      expect(
        classifyProbe(status: 404, body: null, expectsJson: true),
        ProbeState.unexpected,
      );
      expect(
        classifyProbe(status: 502, body: null, expectsJson: true),
        ProbeState.unexpected,
      );
    });

    test('a 200 that is an HTML error page is answered-but-wrong', () {
      // A captive portal or a misrouted vhost happily returns 200 text/html.
      expect(
        classifyProbe(status: 200, body: '<!doctype html>', expectsJson: true),
        ProbeState.unexpected,
      );
    });

    test('a non-JSON surface (the tile streamer) only needs a 2xx', () {
      expect(
        classifyProbe(status: 200, body: const <int>[137, 80, 78, 71], expectsJson: false),
        ProbeState.ok,
      );
      expect(
        classifyProbe(status: 403, body: null, expectsJson: false),
        ProbeState.unexpected,
      );
    });
  });

  test('ProbeResult.healthy tracks the state', () {
    const ok = ProbeResult(id: 'api', url: 'u', state: ProbeState.ok, latency: Duration.zero);
    const bad = ProbeResult(id: 'api', url: 'u', state: ProbeState.unreachable, latency: Duration.zero);
    expect(ok.healthy, isTrue);
    expect(bad.healthy, isFalse);
  });
}
