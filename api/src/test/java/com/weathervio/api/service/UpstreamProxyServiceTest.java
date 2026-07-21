package com.weathervio.api.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.ExpectedCount.never;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

/**
 * The query-length guard on the upstream passthrough. The SEO country / countries grids batch up
 * to ~200 coordinates into ONE Open-Meteo forecast request, whose query runs a few KB — the old
 * 512-char cap rejected any batch past ~35 cities with a 400, so a large country's city grid fell
 * back to the slow per-city path and only the first cities got temperatures. These lock the raised
 * bound: a realistic multi-location query is forwarded, only a truly abusive one is refused.
 */
class UpstreamProxyServiceTest {

    /** A realistic 200-coordinate forecast query (~4 KB) — the exact shape getBriefsSparse sends. */
    private static String multiLocationQuery(int n) {
        StringBuilder lats = new StringBuilder(), lons = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) { lats.append(','); lons.append(','); }
            lats.append(48.8566 + i * 0.001);
            lons.append(2.3522 + i * 0.001);
        }
        return "latitude=" + lats + "&longitude=" + lons
                + "&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1";
    }

    @Test
    void forwardsARealistic200CoordinateBatch() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);

        String query = multiLocationQuery(200);
        assertThat(query.length()).isGreaterThan(512).isLessThan(8192); // was rejected before, now allowed
        server.expect(requestTo(containsString("api.open-meteo.com/v1/forecast")))
                .andRespond(withSuccess("[{\"latitude\":48.85}]", MediaType.APPLICATION_JSON));

        ResponseEntity<String> res = svc.fetch(UpstreamProxyService.Host.FORECAST, query);

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        server.verify(); // the request WAS made (guard did not reject it)
    }

    @Test
    void refusesATrulyAbusiveOversizeQueryWithoutHittingUpstream() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);

        String query = "x=" + "a".repeat(9000); // > 8192
        server.expect(never(), requestTo(containsString("open-meteo"))); // must NOT call upstream

        ResponseEntity<String> res = svc.fetch(UpstreamProxyService.Host.FORECAST, query);

        assertThat(res.getStatusCode().value()).isEqualTo(400);
        assertThat(res.getBody()).contains("query_too_long");
        server.verify();
    }

    @Test
    void refusesCallerSuppliedApiKeysWithoutHittingUpstream() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);
        server.expect(never(), requestTo(containsString("open-meteo")));

        ResponseEntity<String> res = svc.fetch(
                UpstreamProxyService.Host.FORECAST, "latitude=1&apikey=attacker");

        assertThat(res.getStatusCode().value()).isEqualTo(400);
        assertThat(res.getBody()).contains("reserved_parameter");
        server.verify();
    }
}
