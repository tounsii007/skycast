package com.weathervio.api.observability;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

/**
 * Pure-unit coverage of client-IP derivation: X-Forwarded-For first public hop, reserved-range
 * skipping, X-Real-IP and socket-peer fallbacks, and IPv4 port stripping. No servlet container.
 */
class ClientIpResolverTest {

    private static HttpServletRequest request(String xff, String realIp, String remote) {
        HttpServletRequest r = Mockito.mock(HttpServletRequest.class);
        when(r.getHeader(ClientIpResolver.X_FORWARDED_FOR)).thenReturn(xff);
        when(r.getHeader(ClientIpResolver.X_REAL_IP)).thenReturn(realIp);
        when(r.getRemoteAddr()).thenReturn(remote);
        return r;
    }

    @Test
    void firstPublicForwardedHopWins() {
        // client, proxy1, proxy2 — the left-most public address is the real client.
        var req = request("203.0.113.7, 10.0.0.1, 172.16.0.5", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.7");
    }

    @Test
    void reservedHopsAreSkippedToReachThePublicClient() {
        // A leading private hop (e.g. an internal LB) must not become the bucket key.
        var req = request("10.1.2.3, 198.51.100.42", null, "10.1.2.3");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("198.51.100.42");
    }

    @Test
    void allPrivateForwardedFallsBackToFirstToken() {
        var req = request("10.0.0.1, 192.168.1.5", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("10.0.0.1");
    }

    @Test
    void stripsIpv4Port() {
        var req = request("203.0.113.9:54321", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.9");
    }

    @Test
    void fallsBackToRealIpHeader() {
        var req = request(null, "203.0.113.50", "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.50");
    }

    @Test
    void fallsBackToRemoteAddrWhenNoHeaders() {
        var req = request(null, null, "203.0.113.99");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.99");
    }

    @Test
    void neverReturnsNull() {
        var req = request(null, null, null);
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("unknown");
    }

    // --- forwarded-header trust gating (anti-spoofing) ---

    @Test
    void ignoresForwardedHeadersWhenTrustDisabled() {
        // Directly-exposed API: a spoofed XFF must NOT become the key — use the
        // unspoofable socket peer instead.
        var req = request("203.0.113.7", "203.0.113.8", "198.51.100.1");
        assertThat(ClientIpResolver.resolve(req, false, java.util.Set.of()))
                .isEqualTo("198.51.100.1");
    }

    @Test
    void ignoresForwardedHeadersWhenPeerNotInTrustedProxyAllowList() {
        // Allow-list set but the socket peer isn't in it → headers untrusted,
        // socket peer wins (a spoofer behind an untrusted hop can't mint buckets).
        var req = request("203.0.113.7", null, "198.51.100.9");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of("198.51.100.1")))
                .isEqualTo("198.51.100.9");
    }

    @Test
    void honoursForwardedClientWhenPeerIsAnAllowedProxy() {
        // The socket peer IS the configured sanitizing proxy → trust its XFF.
        var req = request("203.0.113.7", null, "198.51.100.1");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of("198.51.100.1")))
                .isEqualTo("203.0.113.7");
    }
}
