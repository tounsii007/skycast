package com.weathervio.api.observability;

import tools.jackson.databind.ObjectMapper;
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
            "/api/v1/vitals", "/api/v1/feedback", "/api/v1/controlled-weather",
            "/api/v1/hero-images"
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
        // Match on the SAME view of the path the DispatcherServlet routes on: percent-decoded and
        // matrix-parameter-stripped. getRequestURI() gives the RAW URI, so without decoding here a
        // request to /api/v1/pu%73h/subscriptions would slip past this prefix check yet still be
        // routed to the protected /api/v1/push controller — bypassing the internal-token gate.
        String normalizedPath = stripMatrixParameters(decodePercentEncoding(path));
        for (String root : PROTECTED_ROOTS) {
            if (normalizedPath.equals(root) || normalizedPath.startsWith(root + "/")) {
                return true;
            }
        }
        return false;
    }

    /**
     * Percent-decode a raw request URI to the form the servlet container routes on, so the auth
     * boundary can't be dodged by encoding an ordinary path character (e.g. {@code pu%73h} → push).
     * Decodes {@code %XX} byte sequences as UTF-8; leaves everything else (including {@code +},
     * which is literal in a path) untouched. Decoding is FAIL-SAFE for the boundary: it can only
     * ever reveal MORE of the true path, never hide a protected prefix. Malformed escapes are kept
     * literal. (Tomcat rejects an encoded slash {@code %2F} by default, so segment structure is
     * preserved before this runs.)
     */
    static String decodePercentEncoding(String path) {
        if (path == null) {
            return "";
        }
        if (path.indexOf('%') < 0) {
            return path;
        }
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream(path.length());
        for (int i = 0; i < path.length(); i++) {
            char ch = path.charAt(i);
            if (ch == '%' && i + 2 < path.length()) {
                int hi = Character.digit(path.charAt(i + 1), 16);
                int lo = Character.digit(path.charAt(i + 2), 16);
                if (hi >= 0 && lo >= 0) {
                    out.write((hi << 4) + lo);
                    i += 2;
                    continue;
                }
            }
            byte[] chBytes = String.valueOf(ch).getBytes(StandardCharsets.UTF_8);
            out.write(chBytes, 0, chBytes.length);
        }
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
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
