package com.weathervio.api.service;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.junit.jupiter.api.Test;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.lang.reflect.Method;
import java.util.List;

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
    @Test
    void rejectedCredentialsStopRepeatedCallsWithoutBlockingOtherFamilies() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);
        server.expect(requestTo(containsString("air-quality-api.open-meteo.com")))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators
                        .withStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"reason\":\"The supplied API key is invalid.\"}"));
        server.expect(requestTo(containsString("api.open-meteo.com/v1/forecast")))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));

        ResponseEntity<String> first = svc.fetchAirPass("latitude=52&longitude=13");
        ResponseEntity<String> second = svc.fetchAirPass("latitude=48&longitude=11");
        assertThat(first.getStatusCode().value()).isEqualTo(503);
        assertThat(second.getHeaders().getFirst("X-Upstream-Failure")).isEqualTo("configuration");
        assertThat(second.getHeaders().getFirst("X-Upstream-Status")).isEqualTo("400");
        assertThat(second.getBody()).doesNotContain("API key");
        assertThat(svc.fetchForecastPass("latitude=52&longitude=13").getStatusCode().value()).isEqualTo(200);
        server.verify();
    }

    @Test
    void invalidCoordinatesDoNotOpenCredentialCooldown() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);
        server.expect(requestTo(containsString("air-quality-api.open-meteo.com")))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators
                        .withStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
                        .body("latitude must be between -90 and 90"));
        server.expect(requestTo(containsString("air-quality-api.open-meteo.com")))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        assertThat(svc.fetchAirPass("latitude=999").getStatusCode().value()).isEqualTo(400);
        assertThat(svc.fetchAirPass("latitude=52").getStatusCode().value()).isEqualTo(200);
        server.verify();
    }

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

    /**
     * The ERA5 archive must not share the breaker every forecast goes through: its read timeouts and
     * nginx 502 pages (measured 14.09.2026) are its own. Pinned on the annotations, because a stray
     * copy-paste back to "open-meteo" would compile and pass every behavioural test.
     */
    @Test
    void archiveRunsOnItsOwnBreakerWithoutRetry() throws Exception {
        Method archive = UpstreamProxyService.class.getMethod("fetchArchive", String.class);
        assertThat(archive.getAnnotation(CircuitBreaker.class).name()).isEqualTo("open-meteo-archive");
        assertThat(archive.getAnnotation(Retry.class)).isNull();

        Method forecast = UpstreamProxyService.class.getMethod("fetchForecastPass", String.class);
        assertThat(forecast.getAnnotation(CircuitBreaker.class).name()).isEqualTo("open-meteo");
    }

    /** Without a yml instance resilience4j would silently fall back to its defaults (100-call window,
     *  60 s open) — declare it explicitly, with the same thresholds as the shared breaker. */
    @Test
    void archiveBreakerIsConfiguredLikeTheSharedOne() throws Exception {
        List<PropertySource<?>> yml = new YamlPropertySourceLoader()
                .load("application", new ClassPathResource("application.yml"));
        String base = "resilience4j.circuitbreaker.instances.";
        for (String key : List.of("sliding-window-size", "minimum-number-of-calls",
                "failure-rate-threshold", "wait-duration-in-open-state")) {
            Object archive = yml.get(0).getProperty(base + "open-meteo-archive." + key);
            assertThat(archive).as(key).isNotNull();
            assertThat(archive).as(key).hasToString(String.valueOf(yml.get(0).getProperty(base + "open-meteo." + key)));
        }
    }

    @Test
    void tileProxyServesBasemapsButNoNonCommercialRadarHost() {
        assertThat(UpstreamProxyService.tileHostAllowed("server.arcgisonline.com")).isTrue();
        assertThat(UpstreamProxyService.tileHostAllowed("a.basemaps.cartocdn.com")).isTrue();
        // RainViewer forbids commercial use; the rain radar lives on the web origin's own proxy.
        assertThat(UpstreamProxyService.tileHostAllowed("tilecache.rainviewer.com")).isFalse();
        assertThat(UpstreamProxyService.tileHostAllowed("api.rainviewer.com")).isFalse();
        assertThat(UpstreamProxyService.tileHostAllowed(null)).isFalse();
    }

    @Test
    void cartoKeyIsAppendedOnlyToCartoBasemaps() {
        java.net.URI carto = java.net.URI.create("https://a.basemaps.cartocdn.com/dark_nolabels/8/202/119.png");
        assertThat(UpstreamProxyService.withCartoKey(carto, "abc 123").toString())
                .isEqualTo("https://a.basemaps.cartocdn.com/dark_nolabels/8/202/119.png?key=abc+123");
        // Ohne Schluessel unveraendert — der Proxy laeuft weiter, nur mit Wasserzeichen.
        assertThat(UpstreamProxyService.withCartoKey(carto, "")).isEqualTo(carto);
        assertThat(UpstreamProxyService.withCartoKey(carto, null)).isEqualTo(carto);
        // Fremde Hosts bekommen den Schluessel NIE.
        java.net.URI esri = java.net.URI.create("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/2/4");
        assertThat(UpstreamProxyService.withCartoKey(esri, "abc")).isEqualTo(esri);
        java.net.URI flag = java.net.URI.create("https://flagcdn.com/de.svg");
        assertThat(UpstreamProxyService.withCartoKey(flag, "abc")).isEqualTo(flag);
    }

    /** ONE BREAKER PER EXT HOST (21.09.2026): a failing warning feed must not refuse the IP-geo
     *  providers. Opens the WMO breaker by force and proves a geo host still goes through. */
    @Test
    void extHostsTripTheirOwnBreakers() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        UpstreamProxyService svc = new UpstreamProxyService(builder);
        io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry reg =
                io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry.ofDefaults();
        reg.circuitBreaker("ext-json");
        svc.setCircuitBreakerRegistry(reg);

        reg.circuitBreaker(UpstreamProxyService.extBreakerName("severeweather.wmo.int"),
                reg.circuitBreaker("ext-json").getCircuitBreakerConfig()).transitionToOpenState();

        server.expect(requestTo("https://get.geojs.io/v1/ip/geo/8.8.8.8.json"))
                .andRespond(withSuccess("{\"city\":\"Mountain View\"}", MediaType.APPLICATION_JSON));
        ResponseEntity<String> geo = svc.fetchExtJson("https://get.geojs.io/v1/ip/geo/8.8.8.8.json");
        assertThat(geo.getBody()).contains("Mountain View");
        server.verify();

        org.assertj.core.api.Assertions.assertThatThrownBy(
                () -> svc.fetchExtJson("https://severeweather.wmo.int/v2/json/x.json"))
                .isInstanceOf(io.github.resilience4j.circuitbreaker.CallNotPermittedException.class);
        assertThat(UpstreamProxyService.extBreakerName("SevereWeather.WMO.int")).isEqualTo("ext-json:severeweather.wmo.int");
    }
}
