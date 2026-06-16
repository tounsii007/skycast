package com.skycast.api.observability;

import jakarta.servlet.http.HttpServletRequest;

import java.net.InetAddress;
import java.net.UnknownHostException;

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
 * <p>Note that {@code X-Forwarded-For} is client-spoofable when the API is exposed directly; this
 * resolver is appropriate when the API sits behind a trusted proxy that sets/sanitizes the header.
 */
public final class ClientIpResolver {

    static final String X_FORWARDED_FOR = "X-Forwarded-For";
    static final String X_REAL_IP = "X-Real-IP";

    private ClientIpResolver() {}

    /** Resolves the best client IP for {@code request}, never returning null (falls back to "unknown"). */
    public static String resolve(HttpServletRequest request) {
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

        String remote = request.getRemoteAddr();
        return remote == null || remote.isBlank() ? "unknown" : remote;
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
