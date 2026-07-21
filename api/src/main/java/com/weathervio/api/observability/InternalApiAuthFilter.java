package com.weathervio.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weathervio.api.exception.GlobalExceptionHandler.ApiError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 20)
public class InternalApiAuthFilter extends OncePerRequestFilter {
    public static final String TOKEN_HEADER = "X-Skycast-Internal-Token";
    private static final String[] PROTECTED_ROOTS = {
            "/api/v1/places", "/api/v1/push", "/api/v1/seo", "/api/v1/stats",
            "/api/v1/vitals", "/api/v1/feedback"
    };

    private final ObjectMapper objectMapper;
    private final byte[] expectedToken;

    public InternalApiAuthFilter(
            ObjectMapper objectMapper,
            @Value("${skycast.internal-api.token:}") String token) {
        this.objectMapper = objectMapper;
        String normalizedToken = token == null ? "" : token.trim();
        this.expectedToken = normalizedToken.getBytes(StandardCharsets.UTF_8);
    }

    static boolean isProtectedPath(String path) {
        String normalizedPath = stripMatrixParameters(path);
        for (String root : PROTECTED_ROOTS) {
            if (normalizedPath.equals(root) || normalizedPath.startsWith(root + "/")) {
                return true;
            }
        }
        return false;
    }

    /**
     * Spring MVC removes semicolon-delimited matrix parameters before matching controller routes,
     * while {@link HttpServletRequest#getRequestURI()} retains them. Normalize the URI the same way
     * before applying the auth boundary so {@code /places;x=y/top-world} cannot bypass this filter.
     */
    static String stripMatrixParameters(String path) {
        if (path == null || path.indexOf(';') < 0) {
            return path == null ? "" : path;
        }
        StringBuilder normalized = new StringBuilder(path.length());
        boolean insideMatrixParameters = false;
        for (int i = 0; i < path.length(); i++) {
            char ch = path.charAt(i);
            if (ch == ';') {
                insideMatrixParameters = true;
            } else if (ch == '/') {
                insideMatrixParameters = false;
                normalized.append(ch);
            } else if (!insideMatrixParameters) {
                normalized.append(ch);
            }
        }
        return normalized.toString();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        String contextPath = request.getContextPath();
        if (!contextPath.isEmpty() && path.startsWith(contextPath)) {
            path = path.substring(contextPath.length());
        }
        return !isProtectedPath(path);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        authenticate(request, response, chain);
    }

    private void authenticate(HttpServletRequest request, HttpServletResponse response,
                              FilterChain chain) throws ServletException, IOException {
        if (expectedToken.length == 0) {
            denyUnconfigured(request, response);
            return;
        }
        verifyToken(request, response, chain);
    }

    private void verifyToken(HttpServletRequest request, HttpServletResponse response,
                             FilterChain chain) throws ServletException, IOException {
        if (tokenMatches(request.getHeader(TOKEN_HEADER))) {
            chain.doFilter(request, response);
            return;
        }
        writeUnauthorized(request, response);
    }

    private boolean tokenMatches(String token) {
        if (token == null) {
            return false;
        }
        byte[] candidate = token.trim().getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(expectedToken, candidate);
    }

    private void denyUnconfigured(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        writeUnavailable(request, response);
    }

    private void writeUnavailable(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        writeError(request, response, HttpStatus.SERVICE_UNAVAILABLE, "Unavailable");
    }

    private void writeUnauthorized(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        writeError(request, response, HttpStatus.UNAUTHORIZED, "Unauthorized");
    }

    private void writeError(HttpServletRequest request, HttpServletResponse response,
                            HttpStatus status, String message) throws IOException {
        prepare(response, status);
        writeBody(request, response, status, message);
    }

    private void prepare(HttpServletResponse response, HttpStatus status) {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
    }

    private void writeBody(HttpServletRequest request, HttpServletResponse response,
                           HttpStatus status, String message) throws IOException {
        objectMapper.writeValue(response.getOutputStream(), error(request, status, message));
    }

    private ApiError error(HttpServletRequest request, HttpStatus status, String message) {
        return new ApiError(status.value(), status.getReasonPhrase(), message,
                request.getRequestURI(), Instant.now().toString());
    }
}
