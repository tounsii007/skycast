package com.weathervio.api.client;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class OpenMeteoUrlsTest {

    @Test
    void leavesFreeTierEndpointsUnchangedWithoutAKey() {
        String base = "https://air-quality-api.open-meteo.com/v1/air-quality";
        assertThat(OpenMeteoUrls.endpoint(base, "")).isEqualTo(base);
        assertThat(OpenMeteoUrls.authenticate(base + "?latitude=1", null))
                .isEqualTo(base + "?latitude=1");
    }

    @Test
    void switchesEveryOpenMeteoFamilyHostToItsCustomerEndpoint() {
        assertThat(OpenMeteoUrls.endpoint("https://api.open-meteo.com/v1/forecast", "secret"))
                .isEqualTo("https://customer-api.open-meteo.com/v1/forecast");
        assertThat(OpenMeteoUrls.endpoint("https://archive-api.open-meteo.com/v1/archive", "secret"))
                .isEqualTo("https://customer-archive-api.open-meteo.com/v1/archive");
    }

    @Test
    void appendsAnEncodedServerSideKey() {
        assertThat(OpenMeteoUrls.authenticate("https://example.test/v1?latitude=1", "a b+c"))
                .isEqualTo("https://example.test/v1?latitude=1&apikey=a+b%2Bc");
    }
}
