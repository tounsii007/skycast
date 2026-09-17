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

    @Test
    void unsetArchiveBudgetFallsBackToTheDefault() {
        assertThat(HttpClientConfig.socketTimeoutFor("customer-archive-api.open-meteo.com", pool(null)))
                .isEqualTo(Duration.ofSeconds(10));
        assertThat(HttpClientConfig.socketTimeoutFor(null, pool(Duration.ofSeconds(30))))
                .isEqualTo(Duration.ofSeconds(10));
    }
}
