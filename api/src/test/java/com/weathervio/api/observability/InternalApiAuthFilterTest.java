package com.weathervio.api.observability;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class InternalApiAuthFilterTest {
    @Test
    void failsClosedWhenTokenIsNotConfigured() throws Exception {
        var request = request("/api/v1/push/subscriptions");
        var response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter("").doFilter(request, response, chain);

        assertEquals(503, response.getStatus());
        assertEquals("no-store", response.getHeader("Cache-Control"));
        verifyNoInteractions(chain);
    }

    @Test
    void rejectsInvalidToken() throws Exception {
        var request = request("/api/v1/seo/search");
        request.addHeader(InternalApiAuthFilter.TOKEN_HEADER, "wrong");
        var response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter("secret").doFilter(request, response, chain);

        assertEquals(401, response.getStatus());
        verifyNoInteractions(chain);
    }

    @Test
    void rejectsMatrixParameterBypassWithoutToken() throws Exception {
        var request = request("/api/v1/push;x=y/subscriptions");
        var response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter("secret").doFilter(request, response, chain);

        assertEquals(401, response.getStatus());
        verifyNoInteractions(chain);
    }

    @Test
    void acceptsValidToken() throws Exception {
        var request = request("/api/v1/stats/api");
        request.addHeader(InternalApiAuthFilter.TOKEN_HEADER, "secret");
        var response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter("secret").doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
    }

    @Test
    void leavesPublicApiUntouched() throws Exception {
        var request = request("/api/v1/forecast");
        var response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter("").doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
    }

    @Test
    void protectsAllInternalRouteGroups() {
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/places"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/push/subscriptions"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/seo/search"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/stats/api"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/vitals"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/feedback"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/controlled-weather/forecast"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/hero-images/de/berlin"));
    }

    @Test
    void protectsMatrixParameterVariantsOnEveryPathSegment() {
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/places;x=y/top-world"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api;x=y/v1/places/top-world"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1;x=y/seo/search"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/feedback;x=y"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/hero-images;x=y/de/berlin"));
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/controlled-weather;x=y/forecast"));
    }

    @Test
    void matchesWholePathSegmentsOnly() {
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/seoul"));
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/pushy"));
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/seoul;x=y"));
    }

    @Test
    void protectsPercentEncodedVariantsThatRouteToProtectedControllers() {
        // getRequestURI() is NOT percent-decoded, but the DispatcherServlet routes on the decoded
        // path — so an encoded character in a protected segment must NOT slip past the auth gate.
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/pu%73h/subscriptions")); // push
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/st%61ts/api"));           // stats
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/%70laces/top-world"));    // places
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/feed%62ack"));            // feedback
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/hero%2dimages/de/berlin")); // hero-images
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/controlled%2dweather/forecast"));
        // Encoded matrix separator (%3B = ';') is stripped after decoding, too.
        assertTrue(InternalApiAuthFilter.isProtectedPath("/api/v1/places%3Bx=y/top-world"));
        // The bypass is closed end-to-end via shouldNotFilter (the servlet's own entry point).
        assertFalse(new InternalApiAuthFilter(new ObjectMapper(), "t")
                .shouldNotFilter(request("/api/v1/pu%73h/subscriptions")));
    }

    @Test
    void decodingNeverInventsAProtectedPrefixForPublicRoutes() {
        // A non-protected route stays non-protected after decoding (no over-blocking).
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/for%65cast")); // forecast
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/pu%73hy"));    // pushy (not push)
        // A malformed trailing escape is kept literal, not mismatched into a protected root.
        assertFalse(InternalApiAuthFilter.isProtectedPath("/api/v1/forecast%"));
    }

    private static InternalApiAuthFilter filter(String token) {
        return new InternalApiAuthFilter(new ObjectMapper(), token);
    }

    private static MockHttpServletRequest request(String path) {
        return new MockHttpServletRequest("GET", path);
    }
}
