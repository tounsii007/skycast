package com.weathervio.api.provider.freeweather;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static com.weathervio.api.provider.freeweather.ControlledWeatherTest.JSON;
import static org.assertj.core.api.Assertions.*;

class GeoSphereWeatherAdapterTest {
    static final Instant NOW = Instant.parse("2026-12-13T21:00:00Z");
    static final WeatherData.Location VIENNA = new WeatherData.Location(48.206248, 16.367569, "AT", null, "Europe/Vienna");
    static final String FORECAST = """
            {"type":"FeatureCollection","reference_time":"2026-12-13T18:00:00Z",
             "timestamps":["2026-12-13T21:00:00Z","2026-12-13T23:00:00+01:00"],
             "features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[16.368,48.207]},
             "properties":{"parameters":{
               "2t":{"name":"temperature","unit":"degree Celsius","data":[3,4]},
               "2r":{"name":"humidity","unit":"%","data":[87,null]},
               "10u":{"name":"eastward","unit":"m s-1","data":[3,null]},
               "10v":{"name":"northward","unit":"m s-1","data":[4,null]},
               "10fg":{"name":"gust","unit":"m s-1","data":[7,null]},
               "msl":{"name":"pressure","unit":"Pa","data":[101200,null]}
             }}}]}
            """;

    private final GeoSphereWeatherAdapter adapter = new GeoSphereWeatherAdapter();

    @Test void constructsOnlyTheDocumentedRegionalPointRequest() {
        var request = adapter.request(VIENNA, NOW, false);
        assertThat(WeatherHttp.allowed(request.host(), request.path())).isTrue();
        assertThat(WeatherHttp.allowed(request.host(), "/v1/grid/forecast/nwp-v2-1h-1km")).isFalse();
        assertThat(request.parameters()).containsEntry("lat_lon", "48.2062,16.3675").containsEntry("output_format", "geojson");
        assertThat(request.keyField()).isNull();
        var overseas = new WeatherData.Location(0, 0, "AT", null, null);
        assertThatThrownBy(() -> adapter.request(overseas, NOW, false)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test void mapsTheDocumentedUnitsAndLeavesAbsentObservationsAndIntervalsUnknown() {
        var result = adapter.map(JSON.readTree(FORECAST), VIENNA, NOW, false);
        assertThat(result.current()).isNull();
        assertThat(result.forecast().days()).isEmpty();
        assertThat(result.forecast().timezone()).isEqualTo("Europe/Vienna");
        var point = result.forecast().samples().getFirst();
        assertThat(point.temperatureC()).isEqualTo(3);
        assertThat(point.windMs()).isEqualTo(5);
        assertThat(point.windDegrees()).isCloseTo(216.87, within(.01));
        assertThat(point.pressureHpa()).isEqualTo(1012);
        assertThat(point.modelTime()).isEqualTo(NOW.minusSeconds(10800));
        var following = result.forecast().samples().getLast();
        assertThat(following.time()).isEqualTo(NOW.plusSeconds(3600));
        assertThat(following.humidity()).isNull();
        assertThat(following.windMs()).isNull();
        assertThat(following.precipitationMm()).isNull();
    }

    @Test void rejectsOldModelRunsWrongGridPointsAndUnexpectedTemperatureUnits() {
        for (String invalid : List.of(FORECAST.replace("T18:", "T05:"),
                FORECAST.replace("16.368", "13.1"), FORECAST.replace("degree Celsius", "K"))) {
            assertThat(adapter.map(JSON.readTree(invalid), VIENNA, NOW, false).forecast()).isNull();
        }
    }
}
