package com.weathervio.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.exception.GlobalExceptionHandler.ApiError;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.InetAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Per-IP token-bucket rate limit on the public read API ({@code /api/v1/**}). Each client IP gets a
 * bucket that allows a short burst and refills at a sustained per-minute rate (configured under
 * {@code skycast.rate-limit}). When a client exhausts its bucket the request is rejected with
 * {@code 429 Too Many Requests}, a {@code Retry-After} header (seconds until a token is available)
 * and the standard {@link ApiError} JSON body — so a throttled client sees the same error contract
 * as every other failure.
 *
 * <p><b>Ordering:</b> this filter runs immediately after {@link CorrelationIdFilter}
 * ({@code HIGHEST_PRECEDENCE}); it is {@code HIGHEST_PRECEDENCE + 10}. That keeps the correlation id
 * in the MDC when a 429 is logged, so rejected requests are still correlated/traceable.
 *
 * <p><b>Store:</b> the buckets live in a bounded in-memory Caffeine {@link Cache} with size-based
 * <em>LRU-style</em> eviction. This is correct for a <em>single</em> instance only — every node would
 * keep its own counters, so a horizontally-scaled deployment must swap this for a shared store
 * (e.g. bucket4j's distributed module backed by Redis or Hazelcast). The seam is the
 * {@link #bucketFor(String)} lookup.
 *
 * <p><b>Forwarded-header trust:</b> {@code X-Forwarded-For}/{@code X-Real-IP} are only honoured when
 * {@code skycast.rate-limit.trust-forwarded-headers} is on (and, if configured, the socket peer is in
 * {@code skycast.rate-limit.trusted-proxies}); otherwise the unspoofable socket peer is the bucket key.
 * See {@link ClientIpResolver}.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RateLimitFilter extends OncePerRequestFilter {

    /**
     * Cap on the number of distinct client buckets held in memory, so a flood of unique source IPs
     * cannot grow the store without bound. The Caffeine cache evicts the least-recently-used entries
     * once this size is reached — so an attacker spraying unique IPs only ages out other <em>idle</em>
     * clients, instead of the old behaviour that cleared the ENTIRE map and reset every active client.
     */
    private static final int MAX_TRACKED_CLIENTS = 100_000;

    private final WeathervioProperties.RateLimit cfg;
    private final ObjectMapper objectMapper;

    /**
     * Whether to trust {@code X-Forwarded-For}/{@code X-Real-IP}. Default {@code true} (the API is
     * normally deployed behind a sanitizing proxy); set to {@code false} when the API is exposed
     * directly so a client can't spoof a fresh fake IP per request to evade the limit.
     */
    private final boolean trustForwardedHeaders;

    /**
     * Socket-peer IPs allowed to set forwarded headers. Empty (default) = trust any INTERNAL
     * (private/loopback) peer — correct for the common "always behind our own proxy on the private
     * network" deployment. Populate it to pin trust to known load-balancer addresses when the app is
     * reachable by more than one path. See {@link ClientIpResolver#resolve}.
     */
    private final Set<String> trustedProxies;

    /**
     * Number of trusted proxies in front of the app. The client IP is read from {@code
     * X-Forwarded-For} counting this many entries from the RIGHT (the entries our own proxy tier
     * appended), so a caller cannot spoof it by pre-seeding left-most values. Must match the real
     * chain length: 1 for a single nginx edge, 2 when an extra CDN/LB also appends.
     */
    private final int forwardedHops;

    /** IP -> bucket. Bounded with LRU eviction; see {@link #MAX_TRACKED_CLIENTS}. */
    private final Cache<String, Bucket> buckets = Caffeine.newBuilder()
            .maximumSize(MAX_TRACKED_CLIENTS)
            .build();

    @Autowired
    public RateLimitFilter(WeathervioProperties props, ObjectMapper objectMapper,
                           @Value("${skycast.rate-limit.trust-forwarded-headers:true}") boolean trustForwardedHeaders,
                           @Value("${skycast.rate-limit.trusted-proxies:}") String trustedProxiesCsv,
                           @Value("${skycast.rate-limit.forwarded-hops:1}") int forwardedHops) {
        this.cfg = props.rateLimit();
        this.objectMapper = objectMapper;
        this.trustForwardedHeaders = trustForwardedHeaders;
        this.forwardedHops = Math.max(1, forwardedHops);
        this.trustedProxies = Arrays.stream(trustedProxiesCsv == null ? new String[0] : trustedProxiesCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toUnmodifiableSet());
    }

    /**
     * Convenience constructor preserving the prior 2-arg signature (trust forwarded headers from any
     * internal peer, single proxy hop — the documented "behind a sanitizing proxy" default). Spring
     * uses the {@code @Value} constructor above; this keeps direct/unit construction terse.
     */
    public RateLimitFilter(WeathervioProperties props, ObjectMapper objectMapper) {
        this(props, objectMapper, true, "", 1);
    }

    /** Only the public read API is rate-limited; actuator/health, swagger and docs are exempt. */
    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        if (cfg == null || !cfg.enabled()) {
            return true;
        }
        String uri = request.getRequestURI();
        if (!uri.startsWith(ApiPaths.API_V1 + "/")) {
            return true;
        }
        // The SEO/places + app-state APIs are INTERNAL server-to-server surfaces: the Next.js SSR
        // tier calls them to render pages / build the sitemap / persist RUM+feedback+push, so a
        // public per-browser-IP limit would throttle the app's OWN traffic. Exempt them ONLY for a
        // genuine internal caller — a private/loopback socket peer with NO forwarding header. Public
        // traffic reaches the api through nginx, which ALWAYS appends X-Forwarded-For, so browser
        // hits to these paths keep being limited by real IP.
        return isInternalApi(uri) && isDirectInternalCall(request);
    }

    /** The internal server-to-server API surfaces (SEO/places + app-state writes). */
    private static boolean isInternalApi(String uri) {
        String base = ApiPaths.API_V1;
        return uri.startsWith(base + "/places/")
                || uri.startsWith(base + "/vitals")
                || uri.startsWith(base + "/feedback")
                || uri.startsWith(base + "/push/")
                || uri.startsWith(base + "/seo/")
                || uri.startsWith(base + "/stats/");
    }

    /** True when the request came DIRECTLY from a trusted internal peer (no proxy header, and the
     *  socket peer is a loopback/private address) — i.e. our own SSR tier on the private network. */
    private static boolean isDirectInternalCall(HttpServletRequest request) {
        if (request.getHeader("X-Forwarded-For") != null || request.getHeader("X-Real-IP") != null) {
            return false; // arrived via a proxy → treat as public, keep it limited
        }
        try {
            InetAddress addr = InetAddress.getByName(request.getRemoteAddr());
            return addr.isLoopbackAddress() || addr.isSiteLocalAddress()
                    || addr.isLinkLocalAddress() || addr.isAnyLocalAddress();
        } catch (Exception e) {
            return false; // unresolvable → fail closed (stay limited)
        }
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {
        String clientIp = ClientIpResolver.resolve(request, trustForwardedHeaders, trustedProxies, forwardedHops);
        Bucket bucket = bucketFor(clientIp);

        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
        if (probe.isConsumed()) {
            response.setHeader("X-RateLimit-Remaining", Long.toString(probe.getRemainingTokens()));
            chain.doFilter(request, response);
            return;
        }

        long retryAfterSeconds = Math.max(1, Duration.ofNanos(probe.getNanosToWaitForRefill()).toSeconds());
        log.warn("rate limit exceeded for {} on {} — retry after {}s",
                clientIp, request.getRequestURI(), retryAfterSeconds);
        writeTooManyRequests(request, response, retryAfterSeconds);
    }

    /**
     * Returns the bucket for {@code clientIp}, creating it on first sight. The store is a bounded
     * Caffeine cache: once it holds {@link #MAX_TRACKED_CLIENTS} entries it evicts the
     * least-recently-used ones, so a unique-IP flood ages out only idle clients instead of wiping
     * every active client's state. Replace this with a distributed lookup to make the limiter
     * multi-instance-correct.
     */
    private Bucket bucketFor(String clientIp) {
        return buckets.get(clientIp, ip -> newBucket());
    }

    /** A bucket with capacity {@code burst}, greedily refilled to {@code requestsPerMinute} per minute. */
    private Bucket newBucket() {
        long capacity = Math.max(1, cfg.burst());
        long refillPerMinute = Math.max(1, cfg.requestsPerMinute());
        Bandwidth limit = Bandwidth.builder()
                .capacity(capacity)
                .refillGreedy(refillPerMinute, Duration.ofMinutes(1))
                .build();
        return Bucket.builder().addLimit(limit).build();
    }

    private void writeTooManyRequests(HttpServletRequest request, HttpServletResponse response,
                                      long retryAfterSeconds) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setHeader(HttpHeaders.RETRY_AFTER, Long.toString(retryAfterSeconds));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        ApiError body = new ApiError(
                HttpStatus.TOO_MANY_REQUESTS.value(),
                HttpStatus.TOO_MANY_REQUESTS.getReasonPhrase(),
                "Rate limit exceeded, please retry in " + retryAfterSeconds + "s",
                request.getRequestURI(),
                Instant.now().toString());
        objectMapper.writeValue(response.getOutputStream(), body);
    }

    /** Visible for testing — current number of tracked client buckets. */
    long trackedClients() {
        // Caffeine evicts/maintains asynchronously; run pending maintenance so the count is exact.
        buckets.cleanUp();
        return buckets.estimatedSize();
    }
}
