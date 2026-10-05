package com.weathervio.api.observability;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

/**
 * Pure-unit coverage of client-IP derivation under the rightmost-trusted-hop anti-spoofing model:
 * the client is the entry our own proxy appended (right-most for a single hop), spoofed left-most
 * entries are ignored, headers are only trusted from an internal/allow-listed peer, and X-Real-IP /
 * socket-peer fallbacks. No servlet container.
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
    void proxyAppendedHopWinsOverSpoofedLeftmost() {
        // Attacker pre-seeds XFF with a fake public IP; our single nginx edge (internal peer)
        // appends the real client on the RIGHT. The right-most hop must win — the spoof is ignored.
        var req = request("203.0.113.99, 203.0.113.7", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.7");
    }

    @Test
    void singleForwardedHopIsTheClient() {
        // Well-behaved client, no pre-seeded XFF: nginx appends just the real client.
        var req = request("203.0.113.7", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req)).isEqualTo("203.0.113.7");
    }

    @Test
    void multipleProxyHopsCountFromTheRight() {
        // Two trusted proxies (e.g. CDN + nginx): XFF = client, cdn, ngin33. forwardedHops=2 -> the
        // client is 2 from the right; spoofed entries further left are never read.
        var req = request("1.2.3.4, 203.0.113.7, 10.0.0.2", null, "10.0.0.1");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of(), 2)).isEqualTo("203.0.113.7");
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
    void ignoresForwardedHeadersFromPublicPeerWithNoAllowList() {
        // No allow-list AND the socket peer is public-routable (a direct internet hit that bypassed
        // our proxy) → headers untrusted, the unspoofable socket peer wins. This is the zero-config
        // protection against off-proxy exposure.
        var req = request("203.0.113.7", "203.0.113.8", "198.51.100.1");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of()))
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
        // The socket peer IS the configured sanitizing proxy → trust its appended (right-most) hop.
        var req = request("203.0.113.7", null, "198.51.100.1");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of("198.51.100.1")))
                .isEqualTo("203.0.113.7");
    }

    @Test
    void trustsForwardedHeadersFromAnIpv6UniqueLocalPeer() {
        // A proxy that reached us over the edge network's IPv6 (fd4a:7e2b:1c3d::/64) is our own
        // infrastructure — but no JDK predicate says so for fc00::/7, so it counted as a public peer
        // and its appended hop was discarded. Same blind spot that throttled the SSR tier for two
        // days; the whole story is at ClientIpResolver#isInternal.
        var req = request("203.0.113.7", null, "fd4a:7e2b:1c3d::4");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of()))
                .isEqualTo("203.0.113.7");
    }

    @Test
    void stillIgnoresForwardedHeadersFromAGloballyRoutableIpv6Peer() {
        // The counter-test: trusting fc00::/7 must not turn into trusting IPv6 as such.
        var req = request("203.0.113.7", null, "2001:db8::99");
        assertThat(ClientIpResolver.resolve(req, true, java.util.Set.of()))
                .isEqualTo("2001:db8::99");
    }
}
