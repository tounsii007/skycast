package com.weathervio.api.service;

import tools.jackson.databind.ObjectMapper;
import com.weathervio.api.client.OpenMeteoClient;
import com.weathervio.api.exception.UpstreamException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** US AQI category thresholds. */
class AirQualityServiceTest {

    @Test
    void treatsMissingAqiAsUnavailableAndKeepsARealZero() throws Exception {
        var client = mock(OpenMeteoClient.class);
        var mapper = new ObjectMapper();
        var service = new AirQualityService(client);
        when(client.airQuality(52.52, 13.405)).thenReturn(
                mapper.readTree("{\"current\":{\"us_aqi\":null}}"),
                mapper.readTree("{\"current\":{\"us_aqi\":0}}"));

        assertThatThrownBy(() -> service.airQuality(52.52, 13.405)).isInstanceOf(UpstreamException.class);
        assertThat(service.airQuality(52.52, 13.405).aqi()).isZero();
    }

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
