package com.weathervio.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weathervio.api.ApiPaths;
import com.weathervio.api.exception.GlobalExceptionHandler.ApiError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.ServletInputStream;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Auth gate for the keyed LLM relay ({@code /api/v1/llm/**}). Unlike the keyless weather
 * passthrough, these endpoints inject the backend's PAID provider keys, so leaving them
 * open is a denial-of-wallet risk. This filter enforces, fail-closed:
 *
 * <ul>
 *   <li>a shared secret ({@code COPILOT_RELAY_TOKEN}) — clients send it as {@code X-Copilot-Token}
 *       or the {@code x-api-key} header the mobile copilot already sets. If the token is UNSET the
 *       relay is DISABLED (503), so the paid endpoints are never anonymously reachable by default;</li>
 *   <li>a request-body size cap ({@code COPILOT_RELAY_MAX_BODY_BYTES}, default 64&nbsp;KB) so a caller
 *       cannot push huge prompts through your paid quota.</li>
 * </ul>
 *
 * Runs after the correlation-id filter and BEFORE the rate limiter (order +5), so rejected
 * requests never consume a rate-limit token.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 5)
public class LlmRelayAuthFilter extends OncePerRequestFilter {

    private static final long SAFE_DEFAULT_DAILY_BUDGET = 200;
    private final ObjectMapper objectMapper;
    private final String relayToken;
    private final long maxBodyBytes;
    private final long dailyBudget;

    /**
     * Lock-free daily request counter. Because the relay guards ONE shared secret (the mobile bundle
     * ships it, so it is eff­ectively extractable), a per-token budget is a hard global ceiling on how
     * many paid provider calls a leaked token can drive in a day — the last line of defence for
     * denial-of-wallet, independent of the per-IP rate limit (which a distributed attacker can spread).
     * Rolls over at UTC midnight. A missing/non-positive configuration is clamped
     * to a finite safety default, so enabling the relay can never mean unlimited spend.
     */
    private final AtomicReference<DailyCounter> counter =
            new AtomicReference<>(new DailyCounter(Long.MIN_VALUE, new AtomicLong()));

    private record DailyCounter(long epochDay, AtomicLong count) {}

    public LlmRelayAuthFilter(ObjectMapper objectMapper,
                              @Value("${copilot.relay.token:}") String relayToken,
                              @Value("${copilot.relay.max-body-bytes:65536}") long maxBodyBytes,
                              @Value("${copilot.relay.daily-budget:200}") long dailyBudget) {
        this.objectMapper = objectMapper;
        this.relayToken = relayToken == null ? "" : relayToken.trim();
        this.maxBodyBytes = maxBodyBytes;
        // SECURITY: reject the historical "0 = unlimited" posture even if an old
        // deployment environment still supplies zero.
        this.dailyBudget = dailyBudget > 0 ? dailyBudget : SAFE_DEFAULT_DAILY_BUDGET;
    }

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        return !request.getRequestURI().startsWith(ApiPaths.API_V1 + "/llm");
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {
        // Fail-closed: no configured token → the paid relay is disabled entirely.
        if (relayToken.isBlank()) {
            log.warn("LLM relay hit but COPILOT_RELAY_TOKEN is unset — relay is disabled (503). Set the token to enable it.");
            write(request, response, HttpStatus.SERVICE_UNAVAILABLE, "LLM relay is not configured");
            return;
        }
        // Cheap up-front reject: a DECLARED Content-Length over the cap is refused before we
        // even read (saves buffering an obviously-oversized body). This is only a fast path —
        // the authoritative cap is the capped read below, which also covers chunked requests
        // that omit Content-Length (the header-only bypass this replaces).
        if (request.getContentLengthLong() > maxBodyBytes) {
            write(request, response, HttpStatus.PAYLOAD_TOO_LARGE, "Request body exceeds the relay limit");
            return;
        }
        // Authenticate BEFORE reading the body, so an unauthenticated caller can never make us
        // consume (and buffer) their payload.
        String presented = header(request, "X-Copilot-Token");
        if (presented.isBlank()) presented = header(request, "x-api-key");
        if (!constantTimeEquals(presented, relayToken)) {
            write(request, response, HttpStatus.UNAUTHORIZED, "Missing or invalid relay token");
            return;
        }
        // Hard daily ceiling on the shared token: even a leaked token can't drive unbounded paid
        // spend. Checked before reading the body / forwarding, so a throttled call costs nothing.
        if (!withinDailyBudget()) {
            response.setHeader(HttpHeaders.RETRY_AFTER, Long.toString(secondsToUtcMidnight()));
            write(request, response, HttpStatus.TOO_MANY_REQUESTS, "Daily LLM relay budget exhausted");
            return;
        }
        // Authoritative size cap: read the body ONCE, bounded. A chunked request with no
        // Content-Length can't slip an unbounded prompt through to a paid provider — the read
        // aborts the moment it exceeds the cap. The body is then replayed to the controller
        // from memory (bounded to <= cap, cheap for these small chat payloads).
        byte[] body = readCapped(request.getInputStream());
        if (body == null) {
            write(request, response, HttpStatus.PAYLOAD_TOO_LARGE, "Request body exceeds the relay limit");
            return;
        }
        chain.doFilter(new CachedBodyHttpServletRequest(request, body), response);
    }

    /**
     * Reads the request body, aborting as soon as it exceeds {@link #maxBodyBytes}. Returns the
     * buffered bytes when within the cap, or {@code null} when the stream carries more (over the
     * cap) — the caller then answers {@code 413} without forwarding anything upstream. Reads in
     * fixed 8&nbsp;KB chunks so a huge stream is never materialised beyond the cap.
     */
    private byte[] readCapped(ServletInputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] chunk = new byte[8192];
        long total = 0;
        int n;
        while ((n = in.read(chunk)) != -1) {
            total += n;
            if (total > maxBodyBytes) return null;
            out.write(chunk, 0, n);
        }
        return out.toByteArray();
    }

    /**
     * Charges one request against today's budget. Returns {@code true} while at/under the cap, or
     * false once the finite cap is exhausted. Lock-free: the day-bucket is rotated
     * with a single {@code updateAndGet} (idempotent — only allocates a fresh counter when the UTC day
     * actually changed), then the count is atomically incremented.
     */
    private boolean withinDailyBudget() {
        long today = LocalDate.now(ZoneOffset.UTC).toEpochDay();
        DailyCounter c = counter.updateAndGet(cur -> cur.epochDay() == today ? cur : new DailyCounter(today, new AtomicLong()));
        return c.count().incrementAndGet() <= dailyBudget;
    }

    /** Seconds until the next UTC midnight, when the daily budget resets (min 1 for a sane Retry-After). */
    private static long secondsToUtcMidnight() {
        long now = LocalTime.now(ZoneOffset.UTC).toSecondOfDay();
        return Math.max(1, 86_400 - now);
    }

    private static String header(HttpServletRequest request, String name) {
        String v = request.getHeader(name);
        return v == null ? "" : v.trim();
    }

    /** Length-leak-free comparison. */
    private static boolean constantTimeEquals(String a, String b) {
        if (a.isEmpty()) return false;
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    private void write(HttpServletRequest request, HttpServletResponse response,
                       HttpStatus status, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        ApiError body = new ApiError(status.value(), status.getReasonPhrase(), message,
                request.getRequestURI(), Instant.now().toString());
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
