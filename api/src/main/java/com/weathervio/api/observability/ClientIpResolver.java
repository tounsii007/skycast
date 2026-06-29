package com.weathervio.api.observability;

import jakarta.servlet.http.HttpServletRequest;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Set;

/**
 * Derives the real client IP for an inbound request, accounting for a reverse proxy / load balancer
 * in front of the API. Prefers the first <em>public</em> hop in {@code X-Forwarded-For}, then
 * {@code X-Real-IP}, then the socket peer ({@code getRemoteAddr()}).
 *
 * <p>"Reserved-range awareness": entries that are loopback, link-local, site-local (RFC 1918 private)
 * or otherwise non-routable are skipped when scanning {@code X-Forwarded-For}, because those are
 * proxy/internal hops rather than the originating client. This keeps per-IP rate-limit buckets keyed
 * on the actual caller instead of collapsing every request onto a single internal proxy address.
 *
 * <p><b>Forwarded-header trust.</b> {@code X-Forwarded-For}/{@code X-Real-IP} are client-spoofable
 * when the API is exposed directly: a single attacker could mint a fresh fake "client IP" per request
 * and evade the per-IP rate limit, or impersonate another caller's bucket. The forwarded headers are
 * therefore only honoured when {@code trustForwardedHeaders} is on AND the socket peer
 * ({@code getRemoteAddr()}) is in the configured {@code trustedProxies} allow-list (empty allow-list =
 * trust any peer, for the common "always behind one sanitizing proxy" deployment). Otherwise the
 * forwarded headers are ignored and the socket peer is used as the key, which is unspoofable.
 */
public final class ClientIpResolver {

    static final String X_FORWARDED_FOR = "X-Forwarded-For";
    static final String X_REAL_IP = "X-Real-IP";

    private ClientIpResolver() {}

    /**
     * Back-compat overload: trusts forwarded headers unconditionally (legacy behaviour, used where the
     * API is known to sit behind a sanitizing proxy). Prefer {@link #resolve(HttpServletRequest,
     * boolean, Set)} so the trust decision is config-driven.
     */
    public static String resolve(HttpServletRequest request) {
        return resolve(request, true, Set.of());
    }

    /**
     * Resolves the best client IP, never returning null (falls back to "unknown").
     *
     * @param trustForwardedHeaders when {@code false}, {@code X-Forwarded-For}/{@code X-Real-IP} are
     *                              ignored entirely and the socket peer is used (correct for a directly
     *                              exposed API where the headers are attacker-controlled).
     * @param trustedProxies        socket-peer IPs that are allowed to set forwarded headers; an empty
     *                              set means "trust any peer" (single-proxy deployments).
     */
    public static String resolve(HttpServletRequest request, boolean trustForwardedHeaders,
                                 Set<String> trustedProxies) {
        if (trustForwardedHeaders && peerIsTrusted(request, trustedProxies)) {
            String fromHeaders = fromForwardedHeaders(request);
            if (fromHeaders != null) {
                return fromHeaders;
            }
        }
        String remote = request.getRemoteAddr();
        return remote == null || remote.isBlank() ? "unknown" : remote;
    }

    /** True when the socket peer may set forwarded headers: allow-list empty (trust any) or it contains the peer. */
    private static boolean peerIsTrusted(HttpServletRequest request, Set<String> trustedProxies) {
        if (trustedProxies == null || trustedProxies.isEmpty()) {
            return true;
        }
        String peer = clean(request.getRemoteAddr() == null ? "" : request.getRemoteAddr());
        return trustedProxies.contains(peer);
    }

    /** Extracts the client IP from {@code X-Forwarded-For}/{@code X-Real-IP}, or null if neither is present. */
    private static String fromForwardedHeaders(HttpServletRequest request) {
        String forwarded = request.getHeader(X_FORWARDED_FOR);
        if (forwarded != null && !forwarded.isBlank()) {
            // X-Forwarded-For: client, proxy1, proxy2 — the left-most non-reserved hop is the client.
            for (String hop : forwarded.split(",")) {
                String candidate = clean(hop);
                if (!candidate.isEmpty() && isPublicRoutable(candidate)) {
                    return candidate;
                }
            }
            // All hops were reserved/internal — fall back to the first non-empty token so we still
            // bucket distinctly rather than dropping the header entirely.
            for (String hop : forwarded.split(",")) {
                String candidate = clean(hop);
                if (!candidate.isEmpty()) {
                    return candidate;
                }
            }
        }

        String realIp = request.getHeader(X_REAL_IP);
        if (realIp != null && !realIp.isBlank()) {
            return clean(realIp);
        }

        // Neither forwarded header present — let the caller fall back to the socket peer.
        return null;
    }

    /** Strips an optional {@code [..]:port} / {@code ip:port} suffix and surrounding whitespace/brackets. */
    private static String clean(String raw) {
        String s = raw.trim();
        if (s.startsWith("[")) {
            int close = s.indexOf(']');
            return close > 0 ? s.substring(1, close) : s.substring(1);
        }
        // IPv4 with a port (single colon). Bare IPv6 has multiple colons and no brackets — leave it.
        int colon = s.indexOf(':');
        if (colon > 0 && s.indexOf(':', colon + 1) < 0) {
            return s.substring(0, colon);
        }
        return s;
    }

    /** True when the address is a globally routable client address (not loopback/private/reserved). */
    private static boolean isPublicRoutable(String ip) {
        try {
            InetAddress addr = InetAddress.getByName(ip);
            return !(addr.isLoopbackAddress()
                    || addr.isLinkLocalAddress()
                    || addr.isSiteLocalAddress()
                    || addr.isAnyLocalAddress()
                    || addr.isMulticastAddress());
        } catch (UnknownHostException e) {
            // Not a parseable literal IP — treat as opaque/public so we still bucket on it.
            return true;
        }
    }
}
