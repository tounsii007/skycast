package com.weathervio.api.provider;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.weathervio.api.client.OpenMeteoClient;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.assertj.core.api.Assertions.assertThat;

/** Verifies the Open-Meteo JSON → normalized ProviderForecast mapping in isolation (no sockets). */
class OpenMeteoForecastProviderTest {

    private static final ObjectMapper M = new ObjectMapper();

    private static final String FIXTURE = """
            {
              "latitude": 37.77, "longitude": -122.42, "timezone": "America/Los_Angeles",
              "current": {
                "time": "2026-06-13T10:00", "temperature_2m": 18.3, "apparent_temperature": 17.1,
                "weather_code": 2, "is_day": 1, "wind_speed_10m": 12.5, "wind_direction_10m": 270,
                "wind_gusts_10m": 22.0, "relative_humidity_2m": 65, "pressure_msl": 1014.2,
                "precipitation": 0.0, "cloud_cover": 40
              },
              "hourly": {
                "time": ["2026-06-13T09:00","2026-06-13T10:00","2026-06-13T11:00"],
                "temperature_2m": [16.0, 18.3, 19.1],
                "weather_code": [3, 2, 1],
                "precipitation_probability": [10, 5, 0],
                "is_day": [1, 1, 1],
                "wind_speed_10m": [10.0, 12.5, 13.0],
                "uv_index": [2.0, 3.5, 4.0],
                "visibility": [20000, 24000, 25000]
              },
              "daily": {
                "time": ["2026-06-13","2026-06-14"],
                "weather_code": [2, 61],
                "temperature_2m_max": [21.0, 19.5],
                "temperature_2m_min": [12.0, 11.0],
                "precipitation_probability_max": [10, 60],
                "precipitation_sum": [0.0, 5.5],
                "sunrise": ["2026-06-13T05:48","2026-06-14T05:48"],
                "sunset": ["2026-06-13T20:30","2026-06-14T20:31"],
                "uv_index_max": [6.0, 5.0],
                "wind_speed_10m_max": [18.0, 20.0]
              }
            }
            """;

    @Test
    void mapsCurrentHourlyAndDaily() throws Exception {
        JsonNode fixture = M.readTree(FIXTURE);
        OpenMeteoClient client = Mockito.mock(OpenMeteoClient.class);
        Mockito.when(client.forecast(37.77, -122.42)).thenReturn(fixture);

        ProviderForecast pf = new OpenMeteoForecastProvider(client).fetch(37.77, -122.42);

        assertThat(pf.latitude()).isEqualTo(37.77);
        assertThat(pf.timezone()).isEqualTo("America/Los_Angeles");

        // Current uses the hourly value at the index whose hour matches current.time (10:00 -> idx 1).
        assertThat(pf.current().temperature()).isEqualTo(18.3);
        assertThat(pf.current().humidity()).isEqualTo(65);
        assertThat(pf.current().uvIndex()).isEqualTo(3.5);     // hourly uv_index[1]
        assertThat(pf.current().visibility()).isEqualTo(24000); // hourly visibility[1]
        assertThat(pf.current().isDay()).isTrue();

        assertThat(pf.hourly()).hasSize(3);
        assertThat(pf.hourly().get(2).temperature()).isEqualTo(19.1);

        assertThat(pf.daily()).hasSize(2);
        assertThat(pf.daily().get(1).precipitationSum()).isEqualTo(5.5);
        assertThat(pf.daily().get(1).weatherCode()).isEqualTo(61);
    }

    @Test
    void providerIdentity() {
        var p = new OpenMeteoForecastProvider(Mockito.mock(OpenMeteoClient.class));
        assertThat(p.id()).isEqualTo("Open-Meteo");
        assertThat(p.primary()).isTrue();
    }
}
