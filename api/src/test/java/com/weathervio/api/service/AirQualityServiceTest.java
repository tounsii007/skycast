package com.weathervio.api.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** US AQI category thresholds. */
class AirQualityServiceTest {

    @Test
    void categoryBoundaries() {
        assertThat(AirQualityService.category(0)).isEqualTo("Good");
        assertThat(AirQualityService.category(50)).isEqualTo("Good");
        assertThat(AirQualityService.category(50.1)).isEqualTo("Moderate");
        assertThat(AirQualityService.category(100)).isEqualTo("Moderate");
        assertThat(AirQualityService.category(150)).isEqualTo("Unhealthy (sensitive)");
        assertThat(AirQualityService.category(150.1)).isEqualTo("Unhealthy");
        assertThat(AirQualityService.category(200)).isEqualTo("Unhealthy");
        assertThat(AirQualityService.category(300)).isEqualTo("Very unhealthy");
        assertThat(AirQualityService.category(301)).isEqualTo("Hazardous");
    }
}
