package com.weathervio.api.provider.freeweather;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static com.weathervio.api.provider.freeweather.ControlledWeatherTest.JSON;
import static org.assertj.core.api.Assertions.*;

class NwsWeatherAdapterTest {
    static final WeatherData.Location LOCATION = new WeatherData.Location(39.74565, -97.08929, "US", null, null);
    static final String POINTS = """
            {"properties":{"gridId":"TOP","gridX":31,"gridY":80,"timeZone":"America/Chicago",
              "forecastHourly":"https://api.weather.gov/gridpoints/TOP/31,80/forecast/hourly"}}
            """;

    @Test void regionalLookupReconstructsTheOnlyPermittedForecastUri() {
        var adapter = new NwsWeatherAdapter();
        assertThat(adapter.request(LOCATION, Instant.EPOCH, false).path()).isEqualTo("/points/39.7456,-97.0892");
        var grid = adapter.readGrid(JSON.readTree(POINTS));
        assertThat(grid.timezone()).isEqualTo("America/Chicago");
        assertThat(adapter.request(grid).path()).isEqualTo("/gridpoints/TOP/31,80/forecast/hourly");
        assertThat(WeatherHttp.allowed("api.weather.gov", grid.forecastPath())).isTrue();
        assertThat(WeatherHttp.allowed("api.weather.gov", "/alerts/active")).isFalse();
        assertThatThrownBy(() -> adapter.readGrid(JSON.readTree(POINTS.replace("api.weather.gov/", "example.test/"))))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> adapter.request(new WeatherData.Location(50, 8, "DE", null, null), Instant.EPOCH, false))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test void acceptsBothDocumentedTemperatureShapesAndOnlyKnownUnits() {
        var body = JSON.readTree("""
                {"properties":{"updateTime":"2026-11-01T01:00:00Z","periods":[
                {"startTime":"2026-11-01T01:00:00-05:00","endTime":"2026-11-01T01:00:00-06:00","temperature":32,
                  "temperatureUnit":"F","isDaytime":false,"windSpeed":"10 mph",
                  "relativeHumidity":{"value":75,"unitCode":"wmoUnit:percent"}},
                {"startTime":"2026-11-01T01:00:00-06:00","endTime":"2026-11-01T02:00:00-06:00",
                  "temperature":{"value":4,"unitCode":"wmoUnit:degC"},"windSpeed":"5 to 10 mph"},
                {"startTime":"2026-11-01T02:00:00-06:00","endTime":"2026-11-01T03:00:00-06:00","temperature":99,
                  "temperatureUnit":"K"}]}}
                """);
        var result = new NwsWeatherAdapter().mapHourly(body, "America/Chicago", Instant.parse("2026-11-01T06:00:00Z"));
        assertThat(result.current()).isNull();
        assertThat(result.forecast().days()).isEmpty();
        var points = result.forecast().samples();
        assertThat(points).extracting(WeatherData.Sample::time).containsExactly(
                Instant.parse("2026-11-01T06:00:00Z"), Instant.parse("2026-11-01T07:00:00Z"));
        assertThat(points).extracting(WeatherData.Sample::temperatureC).containsExactly(0d, 4d);
        assertThat(points.getFirst().windMs()).isEqualTo(4.4704, within(0.00001));
        assertThat(points.getLast().windMs()).isNull();
        assertThat(points.getFirst().precipitationMm()).isNull();
    }
}
