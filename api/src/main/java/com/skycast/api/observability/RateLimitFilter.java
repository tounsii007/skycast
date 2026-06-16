package com.skycast.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skycast.api.ApiPaths;
import com.skycast.api.config.SkycastProperties;
import com.skycast.api.exception.GlobalExceptionHandler.ApiError;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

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
 * <p><b>Store:</b> the buckets live in a bounded in-memory {@link ConcurrentHashMap} with periodic
 * size-based eviction. This is correct for a <em>single</em> instance only — every node would keep
 * its own counters, so a horizontally-scaled deployment must swap this for a shared store
 * (e.g. bucket4j's distributed module backed by Redis or Hazelcast). The seam is the
 * {@link #bucketFor(String)} lookup.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RateLimitFilter extends OncePerRequestFilter {

    /**
     * Cap on the number of distinct client buckets held in memory, so a flood of unique source IPs
     * cannot grow the map without bound. When exceeded the map is cleared wholesale (cheap, and a
     * rare event); each cleared client simply starts with a fresh full bucket.
     */
    private static final int MAX_TRACKED_CLIENTS = 100_000;

    private final SkycastProperties.RateLimit cfg;
    private final ObjectMapper objectMapper;

    /** IP -> bucket. Bounded; see {@link #MAX_TRACKED_CLIENTS}. */
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter(SkycastProperties props, ObjectMapper objectMapper) {
        this.cfg = props.rateLimit();
        this.objectMapper = objectMapper;
    }

    /** Only the public read API is rate-limited; actuator/health, swagger and docs are exempt. */
    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        if (cfg == null || !cfg.enabled()) {
            return true;
        }
        return !request.getRequestURI().startsWith(ApiPaths.API_V1 + "/");
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {
        String clientIp = ClientIpResolver.resolve(request);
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
     * Returns the bucket for {@code clientIp}, creating it on first sight. The map is bounded: if it
     * has grown past {@link #MAX_TRACKED_CLIENTS} we clear it before inserting (see field javadoc).
     * Replace this method with a distributed lookup to make the limiter multi-instance-correct.
     */
    private Bucket bucketFor(String clientIp) {
        if (buckets.size() >= MAX_TRACKED_CLIENTS) {
            buckets.clear();
        }
        return buckets.computeIfAbsent(clientIp, ip -> newBucket());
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
        return buckets.size();
    }
}
