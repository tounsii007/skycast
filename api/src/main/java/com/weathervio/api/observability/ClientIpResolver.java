package com.weathervio.api.observability;

import jakarta.servlet.http.HttpServletRequest;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Derives the real client IP for an inbound request, accounting for a reverse proxy / load balancer
 * in front of the API.
 *
 * <p><b>Anti-spoofing model (rightmost trusted hop).</b> {@code X-Forwarded-For} is
 * <em>append-only</em>: each proxy tacks the socket peer it saw onto the RIGHT. A caller can
 * pre-seed the header with any left-most values it likes, so the left-most entry is attacker-
 * controlled — reading it (the old "first public hop" heuristic) is exactly the rate-limit-bypass
 * hole. The only entries we can believe are the ones <em>our own</em> proxy tier appended, i.e. the
 * right-most {@code forwardedHops} entries. With one trusted proxy (the nginx edge appends
 * {@code $remote_addr}, the true client), the client is the right-most entry and cannot be spoofed.
 *
 * <p><b>Peer trust.</b> Forwarded headers are honoured only when {@code trustForwardedHeaders} is on
 * AND the socket peer is trusted: either it is in the explicit {@code trustedProxies} allow-list, or
 * — when no allow-list is configured — it is an INTERNAL address (loopback/private/link-local), which
 * means the request arrived through our reverse proxy on the private network. A direct hit from the
 * public internet has a routable socket peer, so its spoofable headers are ignored and the
 * unspoofable socket peer becomes the key. Never returns {@code null} (falls back to "unknown").
 */
public final class ClientIpResolver {

    static final String X_FORWARDED_FOR = "X-Forwarded-For";
    static final String X_REAL_IP = "X-Real-IP";

    private ClientIpResolver() {}

    /**
     * Back-compat overload: trust forwarded headers from any internal peer, assuming a single trusted
     * proxy hop (the common "behind exactly one sanitizing proxy" deployment).
     */
    public static String resolve(HttpServletRequest request) {
        return resolve(request, true, Set.of(), 1);
    }

    /** Overload preserving the prior 3-arg signature; assumes a single trusted proxy hop. */
    public static String resolve(HttpServletRequest request, boolean trustForwardedHeaders,
                                 Set<String> trustedProxies) {
        return resolve(request, trustForwardedHeaders, trustedProxies, 1);
    }

    /**
     * Resolves the best client IP.
     *
     * @param trustForwardedHeaders when {@code false}, {@code X-Forwarded-For}/{@code X-Real-IP} are
     *                              ignored entirely and the socket peer is used (correct for a directly
     *                              exposed API where the headers are attacker-controlled).
     * @param trustedProxies        socket-peer IPs allowed to set forwarded headers; empty = trust any
     *                              INTERNAL (private/loopback) peer, ignore headers from public peers.
     * @param forwardedHops         number of trusted proxies in front of the app. The client is taken
     *                              from {@code X-Forwarded-For} counting this many entries from the
     *                              right; must match the real proxy count (1 for a single nginx edge).
     */
    public static String resolve(HttpServletRequest request, boolean trustForwardedHeaders,
                                 Set<String> trustedProxies, int forwardedHops) {
        if (trustForwardedHeaders && peerIsTrusted(request, trustedProxies)) {
            String fromHeaders = fromForwardedHeaders(request, Math.max(1, forwardedHops));
            if (fromHeaders != null) {
                return fromHeaders;
            }
        }
        String remote = request.getRemoteAddr();
        return remote == null || remote.isBlank() ? "unknown" : remote;
    }

    /**
     * True when the socket peer may set forwarded headers: it is in the explicit allow-list, or — with
     * no allow-list — it is an internal (non-public-routable) address, i.e. our own reverse proxy.
     */
    private static boolean peerIsTrusted(HttpServletRequest request, Set<String> trustedProxies) {
        String peer = clean(request.getRemoteAddr() == null ? "" : request.getRemoteAddr());
        if (peer.isEmpty()) {
            return false;
        }
        if (trustedProxies != null && !trustedProxies.isEmpty()) {
            return trustedProxies.contains(peer);
        }
        // No allow-list: only trust headers relayed by an internal peer (our proxy on the private net).
        return !isPublicRoutable(peer);
    }

    /**
     * Returns the client IP from {@code X-Forwarded-For} — the entry our proxy tier appended, i.e.
     * {@code hops} places from the right — or {@code X-Real-IP}, or {@code null} if neither is present.
     * The index is clamped so a shorter-than-expected chain yields the left-most real token instead of
     * underflowing; left-of-that (caller-supplied, spoofable) entries are never read.
     */
    private static String fromForwardedHeaders(HttpServletRequest request, int hops) {
        String forwarded = request.getHeader(X_FORWARDED_FOR);
        if (forwarded != null && !forwarded.isBlank()) {
            List<String> tokens = new ArrayList<>();
            for (String hop : forwarded.split(",")) {
                String candidate = clean(hop);
                if (!candidate.isEmpty()) {
                    tokens.add(candidate);
                }
            }
            if (!tokens.isEmpty()) {
                int idx = Math.max(0, tokens.size() - hops);
                return tokens.get(idx);
            }
        }
        String realIp = request.getHeader(X_REAL_IP);
        if (realIp != null && !realIp.isBlank()) {
            return clean(realIp);
        }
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
