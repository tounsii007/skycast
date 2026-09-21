package com.weathervio.api.exception;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.QueryTimeoutException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.RestClientException;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.Instant;

/** Turns upstream/validation failures into clean JSON instead of stack traces. */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    public record ApiError(int status, String error, String message, String path, String timestamp) {}

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> badRequest(IllegalArgumentException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), req);
    }

    /**
     * Bean-validation and binding failures on @RequestParam (out-of-range lat/lon, blank/oversized q,
     * non-numeric or missing params) are client errors → 400, not 500. Without this they fall through
     * to the generic Exception handler below and surface as a misleading 500 logged at ERROR.
     */
    @ExceptionHandler({
            HandlerMethodValidationException.class,
            ConstraintViolationException.class,
            MethodArgumentTypeMismatchException.class,
            MissingServletRequestParameterException.class
    })
    public ResponseEntity<ApiError> badInput(Exception ex, HttpServletRequest req) {
        log.debug("Bad request to {}: {}", req.getRequestURI(), ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, "Invalid request parameter: " + ex.getMessage(), req);
    }

    /** Upstream returned an unusable body (null / {"error":true} / missing sections) → 502. */
    @ExceptionHandler(UpstreamException.class)
    public ResponseEntity<ApiError> upstreamBody(UpstreamException ex, HttpServletRequest req) {
        log.warn("Upstream contract violation for {}: {}", req.getRequestURI(), ex.getMessage());
        return build(HttpStatus.BAD_GATEWAY, ex.getMessage(), req);
    }

    /** Circuit breaker is open — a provider is failing fast. Tell the client to retry later (503). */
    @ExceptionHandler(CallNotPermittedException.class)
    public ResponseEntity<ApiError> breakerOpen(CallNotPermittedException ex, HttpServletRequest req) {
        log.warn("Circuit breaker open for {}: {}", req.getRequestURI(), ex.getMessage());
        return build(HttpStatus.SERVICE_UNAVAILABLE, "Weather provider temporarily unavailable, please retry", req);
    }

    /**
     * The places pool is exhausted (no connection within Hikari's connection-timeout) or a statement
     * hit its query timeout: the database is overloaded for a moment, not broken → 503 +
     * Retry-After, logged at WARN without a stack trace.
     *
     * <p>Until 21.09.2026 this fell through to {@link #generic} as a 500 logged at ERROR with a
     * full trace — 8,415 of them on that day, 7,859 inside one five-minute swap storm. The web
     * tier reads any 5xx from /places/resolve as "store unavailable", so the page outcome does not
     * change here; what changes is that the api stops calling a transient overload a bug, and
     * that the log is readable again.
     */
    @ExceptionHandler({CannotGetJdbcConnectionException.class, QueryTimeoutException.class})
    public ResponseEntity<ApiError> databaseBusy(Exception ex, HttpServletRequest req) {
        log.warn("Database busy for {}: {}", req.getRequestURI(), ex.getClass().getSimpleName());
        ResponseEntity<ApiError> r = build(HttpStatus.SERVICE_UNAVAILABLE, "Database busy, please retry", req);
        return ResponseEntity.status(r.getStatusCode()).header(HttpHeaders.RETRY_AFTER, "10").body(r.getBody());
    }

    @ExceptionHandler(RestClientException.class)
    public ResponseEntity<ApiError> upstream(RestClientException ex, HttpServletRequest req) {
        log.warn("Upstream weather provider failed: {}", ex.getMessage());
        return build(HttpStatus.BAD_GATEWAY, "Upstream weather provider unavailable", req);
    }

    /** Unmapped path (e.g. a typo, or a disabled endpoint like Swagger in prod) is a 404,
     *  not a 500 — otherwise every stray request is logged at ERROR and looks like a fault. */
    @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
    public ResponseEntity<ApiError> notFound(org.springframework.web.servlet.resource.NoResourceFoundException ex,
                                             HttpServletRequest req) {
        return build(HttpStatus.NOT_FOUND, "Not found", req);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> generic(Exception ex, HttpServletRequest req) {
        log.error("Unhandled error", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error", req);
    }

    private ResponseEntity<ApiError> build(HttpStatus status, String message, HttpServletRequest req) {
        return ResponseEntity.status(status).body(new ApiError(
                status.value(), status.getReasonPhrase(), message, req.getRequestURI(), Instant.now().toString()));
    }
}
