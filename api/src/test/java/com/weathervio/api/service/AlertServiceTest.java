package com.weathervio.api.service;

import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.dto.ForecastResponse;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class AlertServiceTest {
    private final JsonMapper json = JsonMapper.builder()
            .disable(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES)
            .build();
    private final ForecastService forecasts = mock(ForecastService.class);
    private final AirQualityService air = mock(AirQualityService.class);
    private final AlertService service = new AlertService(forecasts, air);

    private void forecast(String body) throws Exception {
        ForecastResponse response = json.readValue(body, ForecastResponse.class);
        when(forecasts.forecast(52, 13)).thenReturn(response);
    }

    @Test void tomorrowGustsTriggerAWarningEvenWhenCurrentAndMeanWindsAreLow() throws Exception {
        forecast("""
                {"current":{"time":"2026-11-22T12:00","windGusts":15},"hourly":[],
                "daily":[{"windSpeedMax":20,"windGustsMax":95,"tempMax":10,"tempMin":2}]}
                """);
        when(air.airQuality(52, 13)).thenThrow(new RuntimeException("offline"));
        var result = service.alerts(52, 13);
        assertThat(result).hasSize(1);
        assertThat(result.getFirst().severity()).isEqualTo("warning");
        assertThat(result.getFirst().detail()).contains("95");
    }

    @Test void combinesIndependentHazardsInSeverityOrder() throws Exception {
        forecast("""
                {"current":{"time":"2026-11-22T12:00:00","windGusts":65,"uvIndex":9},
                 "hourly":[{"time":"invalid","weatherCode":95},{"time":"2026-11-22T13:00","weatherCode":95}],
                 "daily":[{"precipitationSum":30,"tempMax":41,"tempMin":-15}]}
                """);
        AirQuality reading = json.readValue("{\"aqi\":210}", AirQuality.class);
        when(air.airQuality(52, 13)).thenReturn(reading);
        var result = service.alerts(52, 13);
        assertThat(result).hasSize(7);
        assertThat(result.subList(0, 3)).allMatch(a -> a.severity().equals("warning"));
        assertThat(result.getLast().severity()).isEqualTo("advisory");
    }

    @Test void invalidTimesAndEmptyForecastWindowsDoNotInventStormWarnings() throws Exception {
        forecast("""
                {"current":{"time":"invalid"},"hourly":[{"time":"2026-11-22T13:00","weatherCode":95}],"daily":[]}
                """);
        assertThat(service.alerts(52, 13)).isEmpty();
    }
}
