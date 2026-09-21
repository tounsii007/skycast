package com.weathervio.api.config;

import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The per-route socket timeout: only the ERA5 archive host (commercial or free) gets the longer
 * budget; every other upstream — above all the forecast host — keeps the short one.
 */
class HttpClientConfigTest {

    private static WeathervioProperties.HttpPool pool(Duration archive) {
        return new WeathervioProperties.HttpPool(200, 50, Duration.ofSeconds(30), Duration.ofSeconds(3),
                Duration.ofSeconds(5), Duration.ofSeconds(10), archive);
    }

    @Test
    void archiveHostsGetTheLongerBudget() {
        var p = pool(Duration.ofSeconds(30));
        assertThat(HttpClientConfig.socketTimeoutFor("customer-archive-api.open-meteo.com", p))
                .isEqualTo(Duration.ofSeconds(30));
        assertThat(HttpClientConfig.socketTimeoutFor("archive-api.open-meteo.com", p))
                .isEqualTo(Duration.ofSeconds(30));
    }

    @Test
    void everyOtherHostKeepsTheShortBudget() {
        var p = pool(Duration.ofSeconds(30));
        for (String host : new String[] {"customer-api.open-meteo.com", "api.open-meteo.com",
                "customer-satellite-api.open-meteo.com", "customer-climate-api.open-meteo.com",
                "api.met.no", "server.arcgisonline.com"}) {
            assertThat(HttpClientConfig.socketTimeoutFor(host, p)).as(host).isEqualTo(Duration.ofSeconds(10));
        }
    }

    /** 21.09.2026: ipapi.co 429 + Retry-After ~2,000 s parked 111 calls for half an hour each. */
    @Test
    void statusCodesAreNeverRetriedByTheClient() {
        for (int code : new int[] {429, 503, 502}) {
            var res = new org.apache.hc.core5.http.message.BasicHttpResponse(code);
            res.setHeader("Retry-After", "1955");
            assertThat(HttpClientConfig.IO_ONLY_RETRY.retryRequest(res, 1, null)).as("status " + code).isFalse();
        }
    }

    @Test
    void aStalePooledConnectionIsStillRetriedOnce() {
        var get = new org.apache.hc.core5.http.message.BasicHttpRequest("GET", "/");
        var stale = new org.apache.hc.core5.http.NoHttpResponseException("stale");
        assertThat(HttpClientConfig.IO_ONLY_RETRY.retryRequest(get, stale, 1, null)).isTrue();
        assertThat(HttpClientConfig.IO_ONLY_RETRY.retryRequest(get, stale, 2, null)).isFalse();
    }

    @Test
    void unsetArchiveBudgetFallsBackToTheDefault() {
        assertThat(HttpClientConfig.socketTimeoutFor("customer-archive-api.open-meteo.com", pool(null)))
                .isEqualTo(Duration.ofSeconds(10));
        assertThat(HttpClientConfig.socketTimeoutFor(null, pool(Duration.ofSeconds(30))))
                .isEqualTo(Duration.ofSeconds(10));
    }
}
