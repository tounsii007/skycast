package com.weathervio.api.controller;

import com.weathervio.api.service.UpstreamProxyService;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UpstreamProxyControllerTest {
    @Test
    void preservesProviderFailureMetadataOnThePublicResponse() {
        var proxy = mock(UpstreamProxyService.class);
        var request = new MockHttpServletRequest();
        request.setQueryString("latitude=52.52&longitude=13.405");
        when(proxy.fetchAirPass(request.getQueryString())).thenReturn(ResponseEntity.status(503)
                .header("X-Upstream-Failure", "configuration")
                .header("X-Upstream-Status", "400")
                .header("X-Circuit-Open", "true")
                .header("Retry-After", "35")
                .header("Set-Cookie", "upstream-session=private")
                .body("{\"error\":\"upstream_configuration\"}"));

        var response = new UpstreamProxyController(proxy).airQuality(request);

        assertThat(response.getStatusCode().value()).isEqualTo(503);
        assertThat(response.getHeaders().getFirst("X-Upstream-Failure")).isEqualTo("configuration");
        assertThat(response.getHeaders().getFirst("X-Upstream-Status")).isEqualTo("400");
        assertThat(response.getHeaders().getFirst("X-Circuit-Open")).isEqualTo("true");
        assertThat(response.getHeaders().getFirst("Retry-After")).isEqualTo("35");
        assertThat(response.getHeaders().getFirst("Cache-Control")).isEqualTo("no-store");
        assertThat(response.getHeaders().getFirst("Set-Cookie")).isNull();
    }
}
