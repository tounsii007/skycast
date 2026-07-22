package com.weathervio.api.observability;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Records every response that is NOT a success into a dedicated log: the request LINK
 * (method + uri + query), the resulting HTTP STATUS, how long it took, and — when there is one —
 * the EXCEPTION that caused it, with its stack trace.
 *
 * <p>Routed to the {@code http.errors} logger, which logback-spring.xml sends to its own daily
 * {@code http-errors-YYYY-MM-DD.log} file (additivity=false), so the non-2xx list stays readable
 * instead of being buried in the general application log.
 *
 * <p>Runs just inside {@link CorrelationIdFilter} so every line carries the correlation id and can
 * be joined with the nginx {@code errors-YYYY-MM-DD.log} entry for the same request.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RequestOutcomeFilter extends OncePerRequestFilter {

    private static final Logger HTTP_ERRORS = LoggerFactory.getLogger("http.errors");

    /** Set by the servlet container when an error page is dispatched for a thrown exception. */
    private static final String SERVLET_EXCEPTION_ATTR = "jakarta.servlet.error.exception";
    /** Set by Spring's DispatcherServlet when a handler threw and was resolved to a status. */
    private static final String SPRING_EXCEPTION_ATTR =
            "org.springframework.web.servlet.DispatcherServlet.EXCEPTION";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long startNanos = System.nanoTime();
        Throwable failure = null;
        try {
            chain.doFilter(request, response);
        } catch (ServletException | IOException | RuntimeException e) {
            failure = e;
            throw e;
        } finally {
            int status = response.getStatus();
            if (failure != null || status >= 400) {
                if (failure == null) {
                    failure = firstThrowable(request.getAttribute(SPRING_EXCEPTION_ATTR),
                                             request.getAttribute(SERVLET_EXCEPTION_ATTR));
                }
                long ms = (System.nanoTime() - startNanos) / 1_000_000L;
                String link = link(request);
                if (failure == null) {
                    HTTP_ERRORS.warn("{} {} -> {} ({} ms) client={}",
                            request.getMethod(), link, status, ms, clientIp(request));
                } else if (isUpstreamStatus(failure)) {
                    // EXPECTED external condition (e.g. the provider throttling us with 429). The
                    // message already names the cause; a stack trace here is pure noise and, when a
                    // provider limit is hit, repeats thousands of times per minute.
                    HTTP_ERRORS.warn("{} {} -> {} ({} ms) client={} upstream={}",
                            request.getMethod(), link, status, ms, clientIp(request), oneLine(failure));
                } else {
                    // Unexpected — a real defect. Trailing Throwable → SLF4J appends the stack trace.
                    HTTP_ERRORS.warn("{} {} -> {} ({} ms) client={} exception={}",
                            request.getMethod(), link, status, ms, clientIp(request), failure.toString(), failure);
                }
            }
        }
    }

    /**
     * True when the failure is just an upstream provider answering with an error status
     * (anywhere in the cause chain) — an external, expected condition rather than a bug here.
     */
    private static boolean isUpstreamStatus(Throwable failure) {
        for (Throwable t = failure; t != null && t != t.getCause(); t = t.getCause()) {
            if (t instanceof RestClientResponseException) {
                return true;
            }
        }
        return false;
    }

    /** Exception rendered as ONE line — newlines in a provider's body would break the log format. */
    private static String oneLine(Throwable failure) {
        String s = failure.toString();
        return s.length() > 400 ? s.substring(0, 400).replaceAll("\\s+", " ") + "…"
                                : s.replaceAll("\\s+", " ");
    }

    private static Throwable firstThrowable(Object... candidates) {
        for (Object c : candidates) {
            if (c instanceof Throwable t) {
                return t;
            }
        }
        return null;
    }

    /** Full link as requested, so the log line can be replayed/clicked. */
    private static String link(HttpServletRequest request) {
        String query = request.getQueryString();
        return query == null || query.isBlank()
                ? request.getRequestURI()
                : request.getRequestURI() + "?" + query;
    }

    /** Best-effort client address (the proxy sets X-Forwarded-For; fall back to the peer). */
    private static String clientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            int comma = xff.indexOf(',');
            return (comma > 0 ? xff.substring(0, comma) : xff).trim();
        }
        String remote = request.getRemoteAddr();
        return remote == null ? "-" : remote;
    }
}
