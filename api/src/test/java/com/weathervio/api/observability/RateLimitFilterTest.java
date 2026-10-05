package com.weathervio.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.exception.GlobalExceptionHandler;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/**
 * Hermetic coverage of the per-IP rate-limit filter. The filter is invoked directly with Spring's
 * servlet mocks — no container, no socket. Asserts the burst allowance, the 429 + Retry-After +
 * {@link GlobalExceptionHandler.ApiError} JSON contract on exhaustion, path scoping, per-IP
 * isolation and the enabled flag.
 */
class RateLimitFilterTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final String API = ApiPaths.API_V1 + "/forecast";

    private static WeathervioProperties props(boolean enabled, int perMin, int burst) {
        return new WeathervioProperties(
                "ua", "*", null, null, null,
                new WeathervioProperties.RateLimit(enabled, perMin, burst));
    }

    private static MockHttpServletRequest request(String uri, String ip) {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", uri);
        req.setRemoteAddr(ip);
        return req;
    }

    @Test
    void allowsRequestsWithinBurstThenRejects() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 3), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 3; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request(API, "203.0.113.1"), res, chain);
            assertThat(res.getStatus()).isEqualTo(HttpStatus.OK.value());
        }
        verify(chain, times(3)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());

        // 4th request in the same window is over the burst -> 429, chain NOT advanced again.
        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(request(API, "203.0.113.1"), res, chain);
        assertThat(res.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
        verify(chain, times(3)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    @Test
    void rejectionCarriesRetryAfterAndApiErrorBody() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request(API, "203.0.113.2"), new MockHttpServletResponse(), chain); // consume the one token

        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(request(API, "203.0.113.2"), res, chain);

        assertThat(res.getStatus()).isEqualTo(429);
        assertThat(res.getHeader(HttpHeaders.RETRY_AFTER)).isNotNull();
        assertThat(Long.parseLong(res.getHeader(HttpHeaders.RETRY_AFTER))).isGreaterThanOrEqualTo(1);
        assertThat(res.getContentType()).contains("application/json");

        GlobalExceptionHandler.ApiError body =
                MAPPER.readValue(res.getContentAsByteArray(), GlobalExceptionHandler.ApiError.class);
        assertThat(body.status()).isEqualTo(429);
        assertThat(body.path()).isEqualTo(API);
        assertThat(body.error()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.getReasonPhrase());
        assertThat(body.message()).contains("Rate limit");
        assertThat(body.timestamp()).isNotBlank();
    }

    @Test
    void distinctIpsHaveIndependentBuckets() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        MockHttpServletResponse a = new MockHttpServletResponse();
        filter.doFilter(request(API, "203.0.113.10"), a, chain);
        MockHttpServletResponse b = new MockHttpServletResponse();
        filter.doFilter(request(API, "203.0.113.11"), b, chain);

        // Each IP got its own single token, so both succeed.
        assertThat(a.getStatus()).isEqualTo(200);
        assertThat(b.getStatus()).isEqualTo(200);
        assertThat(filter.trackedClients()).isEqualTo(2);
    }

    @Test
    void nonApiPathsAreNotRateLimited() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        // Exhaust nothing — actuator/swagger paths bypass the filter entirely.
        for (int i = 0; i < 5; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request("/actuator/health", "203.0.113.20"), res, chain);
            assertThat(res.getStatus()).isEqualTo(200);
        }
        assertThat(filter.trackedClients()).isZero();
        verify(chain, times(5)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    @Test
    void internalPlacesCallsAreExemptFromRateLimit() throws Exception {
        // The SEO/places API is server-to-server: a direct call from a private peer with no proxy
        // header must NOT be throttled, even far past the burst.
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);
        String placesUri = ApiPaths.API_V1 + "/places/top-world";

        for (int i = 0; i < 10; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request(placesUri, "172.20.0.5"), res, chain); // Docker private range
            assertThat(res.getStatus()).isEqualTo(200);
        }
        assertThat(filter.trackedClients()).isZero(); // never entered the bucket store
        verify(chain, times(10)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    /**
     * THE ADDRESS FAMILY THE NETWORK ACTUALLY USES. Every exemption test above keys on the IPv4
     * Docker range, and that half always worked — which is why the IPv6 gap survived until it took
     * the site down on 05.10.2026.
     *
     * `InetAddress.isSiteLocalAddress()` recognises, for IPv6, only the DEPRECATED `fec0::/10`
     * (RFC 3879 withdrew it in 2004). It returns false for `fd00::/8`, the Unique Local Addresses
     * Docker hands out on an IPv6 bridge. Our edge network is `fd4a:7e2b:1c3d::/64`, and
     * `getent hosts api` inside a front-end answers with the IPv6 address FIRST — so the whole SSR
     * tier arrived as `fd4a:7e2b:1c3d::5` and shared ONE public bucket of 60 requests a minute.
     *
     * The address below is the one measured in the production log, not an invented one.
     */
    @Test
    void internalCallsOverDockerIpv6AreExemptFromRateLimit() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);
        String placesUri = ApiPaths.API_V1 + "/places/resolve";

        for (int i = 0; i < 10; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request(placesUri, "fd4a:7e2b:1c3d:0:0:0:0:5"), res, chain);
            assertThat(res.getStatus()).as("request %d over the Docker IPv6 ULA", i).isEqualTo(200);
        }
        assertThat(filter.trackedClients()).as("never entered the bucket store").isZero();
        verify(chain, times(10)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    /**
     * Die Gegenprobe zur Ausnahme: `fc00::/7` ist nicht routbar, eine OEFFENTLICHE IPv6-Adresse
     * aber schon — und die muss weiter in den Eimer. Ohne diesen Test koennte die Ausnahme auf
     * „jedes IPv6" lauten und der Test darueber waere trotzdem gruen.
     */
    @Test
    void publicIpv6StaysRateLimited() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);
        String uri = ApiPaths.API_V1 + "/places/resolve";

        MockHttpServletResponse first = new MockHttpServletResponse();
        filter.doFilter(request(uri, "2a00:1450:4001:80f:0:0:0:200e"), first, chain);
        assertThat(first.getStatus()).as("der erste Aufruf passt in den burst").isEqualTo(200);

        MockHttpServletResponse second = new MockHttpServletResponse();
        filter.doFilter(request(uri, "2a00:1450:4001:80f:0:0:0:200e"), second, chain);
        assertThat(second.getStatus()).as("der zweite muss abgewiesen werden").isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
        assertThat(filter.trackedClients()).as("eine oeffentliche Adresse gehoert in den Speicher").isEqualTo(1);
    }

    @Test
    void directInternalWeatherCallsAreExemptFromRateLimit() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 10; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request(API, "172.20.0.6"), res, chain);
            assertThat(res.getStatus()).isEqualTo(200);
        }
        assertThat(filter.trackedClients()).isZero();
        verify(chain, times(10)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    @Test
    void proxiedPlacesCallsStayRateLimited() throws Exception {
        // A /places hit that arrived via nginx carries X-Forwarded-For → it is PUBLIC traffic and
        // stays limited by the real client IP.
        RateLimitFilter filter = new RateLimitFilter(props(true, 60, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);
        String placesUri = ApiPaths.API_V1 + "/places/top-world";

        MockHttpServletRequest first = request(placesUri, "172.20.0.5");
        first.addHeader("X-Forwarded-For", "203.0.113.99");
        filter.doFilter(first, new MockHttpServletResponse(), chain); // consume the single token

        MockHttpServletRequest second = request(placesUri, "172.20.0.5");
        second.addHeader("X-Forwarded-For", "203.0.113.99");
        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(second, res, chain);
        assertThat(res.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
    }

    @Test
    void disabledFilterNeverThrottles() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(props(false, 1, 1), MAPPER);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 10; i++) {
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(request(API, "203.0.113.30"), res, chain);
            assertThat(res.getStatus()).isEqualTo(200);
        }
        assertThat(filter.trackedClients()).isZero();
        verify(chain, times(10)).doFilter(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
    }

    /** Guards the documented ordering: the filter must sit just after the correlation-id filter. */
    @Test
    void orderedImmediatelyAfterCorrelationIdFilter() {
        OncePerRequestFilter correlation = new CorrelationIdFilter();
        int correlationOrder = org.springframework.core.annotation.AnnotationAwareOrderComparator.INSTANCE
                .compare(correlation, new RateLimitFilter(props(true, 60, 20), MAPPER));
        // correlation sorts strictly before the rate-limit filter.
        assertThat(correlationOrder).isLessThan(0);
    }
}
