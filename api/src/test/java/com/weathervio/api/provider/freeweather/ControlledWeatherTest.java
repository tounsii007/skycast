package com.weathervio.api.provider.freeweather;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.dao.CannotAcquireLockException;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static com.weathervio.api.provider.freeweather.WeatherData.*;
import static com.weathervio.api.provider.freeweather.WeatherLedger.Outcome.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class ControlledWeatherTest {
    @Test void documentedPaidAndInsecureFormatsRemainOffline() {
        var google = WeatherAdapters.restricted().get(WeatherProduct.GOOGLE);
        var query = google.request(MARBURG, NOW, false);
        assertThat(query.parameters()).containsEntry("days", "3").containsEntry("pageSize", "3");
        assertThat(WeatherHttp.allowed(query.host(), query.path())).isFalse();
        var mapped = google.map(JSON.readTree("""
                {"forecastDays":[{"displayDate":{"year":2026,"month":12,"day":13},
                  "minTemperature":{"degrees":0,"unit":"CELSIUS"},
                  "maxTemperature":{"degrees":40,"unit":"FAHRENHEIT"}},
                  {"displayDate":{"year":2026,"month":2,"day":30},
                   "maxTemperature":{"degrees":5,"unit":"CELSIUS"}}]}
                """), MARBURG, NOW, false);
        assertThat(mapped.forecast().days()).containsExactly(new Day(java.time.LocalDate.of(2026, 12, 13), 0d, null, null, null));

        var unlocked = WeatherAdapters.restricted().get(WeatherProduct.WEATHER_UNLOCKED);
        assertThatThrownBy(() -> unlocked.request(MARBURG, NOW, false)).hasMessage("weather_unlocked_https_unverified");
        var parsed = unlocked.map(JSON.readTree("""
                {"Days":[{"date":"13/12/2026","temp_max_c":3,"temp_min_c":-2,"Timeframes":[
                  {"utcdate":"13/12/2026","utctime":530,"temp_c":-1,"windspd_ms":2.5},
                  {"utcdate":"13/12/2026","utctime":566,"temp_c":4}]}]}
                """), MARBURG, NOW, false);
        assertThat(parsed.forecast().samples()).singleElement().satisfies(sample -> {
            assertThat(sample.time()).isEqualTo(Instant.parse("2026-12-13T05:30:00Z"));
            assertThat(sample.windMs()).isEqualTo(2.5);
            assertThat(sample.humidity()).isNull();
        });
        assertThat(ControlledWeatherService.order(5, "DE")).doesNotContain(WeatherProduct.GOOGLE, WeatherProduct.WEATHER_UNLOCKED);
    }
    static final Instant NOW = Instant.parse("2026-12-13T12:00:00Z");
    static final Location MARBURG = new Location(50.809, 8.770, "DE", 220, "Europe/Berlin");
    static final JsonMapper JSON = JsonMapper.builder().findAndAddModules().build();

    static WeatherAccessProperties.WeatherApi free() {
        return new WeatherAccessProperties.WeatherApi("https://api.weatherapi.com/v1", 1, 30, 200, 2900, 90000,
                3, 55, 6, "UTC", false, false);
    }

    static String freeResponse(Instant time) {
        return """
                {"location":{"tz_id":"Europe/Berlin"},"current":{"last_updated_epoch":%d,"temp_c":3.5,
                  "condition":{"code":1003},"gust_kph":36,"is_day":1,"pressure_mb":1001},
                 "forecast":{"forecastday":[
                   {"date":"2026-12-13","day":{"mintemp_c":-2,"maxtemp_c":5},
                    "hour":[{"time_epoch":%d,"temp_c":4,"wind_kph":18}]},
                   {"date":"2026-12-14","day":{"mintemp_c":-1,"maxtemp_c":6}},
                   {"date":"2026-12-15","day":{"mintemp_c":0,"maxtemp_c":7}},
                   {"date":"2026-12-16","day":{"maxtemp_c":99}}]},
                  "alerts":{"alert":[{"headline":"extra trial field"}]}}
                """.formatted(time.getEpochSecond(), time.getEpochSecond());
    }

    @Test void weatherApiRequestAndFreePayloadExcludePaidFieldsAndRetainUnknowns() {
        var adapter = new WeatherAdapters.WeatherApi();
        var query = adapter.request(MARBURG, NOW, false);
        assertThat(query.host()).isEqualTo("api.weatherapi.com");
        assertThat(query.path()).isEqualTo("/v1/forecast.json");
        assertThat(query.parameters()).containsExactlyInAnyOrderEntriesOf(
                Map.of("q", "50.809,8.77", "days", "3", "aqi", "no", "alerts", "no"));
        assertThat(query.toString()).doesNotContain("50.809");
        var full = adapter.map(JSON.readTree(freeResponse(NOW)), MARBURG, NOW, false);
        assertThat(full.forecast().days()).hasSize(3);
        assertThat(full.forecast().samples().getFirst().windMs()).isEqualTo(5);
        assertThat(full.current().windMs()).isNull();
        assertThat(full.current().gustMs()).isEqualTo(10);
        assertThat(full.forecast().timezone()).isEqualTo("Europe/Berlin");
        var reduced = adapter.map(JSON.readTree("""
                {"location":{"tz_id":"Europe/Berlin"},"forecast":{"forecastday":[{"date":"2026-12-13","day":{"maxtemp_c":4}}]}}
                """), MARBURG, NOW, false);
        assertThat(reduced.forecast().days().getFirst().minC()).isNull();
        assertThat(reduced.current()).isNull();
        assertThat(adapter.request(MARBURG, NOW, true).path()).isEqualTo("/v1/current.json");
        assertThat(adapter.map(JSON.readTree(freeResponse(NOW)), MARBURG, NOW, true).forecast()).isNull();
    }

    @Test void weatherApiErrorClassificationAndRetryAfter() {
        var adapter = new WeatherAdapters.WeatherApi();
        Map.of(1002, REVIEW, 1006, LOCATION, 2006, REVIEW, 2007, QUOTA_EXHAUSTED, 2008, REVIEW, 2009, REVIEW)
                .forEach((code, outcome) -> assertThat(adapter.failure(new WeatherHttp.Reply(code == 1006 ? 400 : 403,
                        JSON.readTree("{\"error\":{\"code\":" + code + "}}"), null, null, null))).isEqualTo(outcome));
        assertThat(adapter.failure(new WeatherHttp.Reply(429, null, null, null, null))).isEqualTo(THROTTLED);
        assertThat(adapter.failure(new WeatherHttp.Reply(401, null, null, null, null))).isEqualTo(REVIEW);
        assertThat(adapter.failure(new WeatherHttp.Reply(503, null, null, null, null))).isEqualTo(TRANSIENT);
        assertThat(WeatherHttp.retryAfter("120", NOW, 60)).isEqualTo(NOW.plusSeconds(120));
        assertThat(WeatherHttp.retryAfter("Sun, 13 Dec 2026 14:00:00 GMT", NOW, 60)).isEqualTo(NOW.plusSeconds(7200));
        assertThat(WeatherHttp.retryAfter("invalid", NOW, 60)).isEqualTo(NOW.plusSeconds(60));
    }

    @Test void storageClocksAreSeparateAndOldMeasurementsAreNeverWritten() {
        var service = new ControlledWeatherService(new WeatherAccessProperties(true, false, Map.of(), free()),
                mock(WeatherLedger.class), mock(WeatherHttp.class), JSON, new SimpleMeterRegistry());
        var adapter = new WeatherAdapters.WeatherApi();
        var mapped = adapter.map(JSON.readTree(freeResponse(NOW)), MARBURG, NOW, false);
        var parts = service.cacheParts(WeatherProduct.WEATHERAPI, NOW, mapped, null);
        assertThat(parts).extracting(WeatherLedger.Part::freshUntil).containsExactly(NOW.plusSeconds(3300), NOW.plusSeconds(21600));
        assertThat(parts).extracting(WeatherLedger.Part::purgeAt).containsExactly(NOW.plusSeconds(3600), NOW.plusSeconds(86400));
        var old = adapter.map(JSON.readTree(freeResponse(NOW.minusSeconds(3660))), MARBURG, NOW, false);
        assertThat(service.cacheParts(WeatherProduct.WEATHERAPI, NOW, old, null))
                .extracting(WeatherLedger.Part::name).containsExactly("forecast");
    }

    @Test void normalizedResultUsesUtcAndCalendarDateStringsOnTheWire() {
        var fixture = new WeatherAdapters.WeatherApi().map(JSON.readTree(freeResponse(NOW)), MARBURG, NOW, false);
        var legacyDefaults = JsonMapper.builder().configureForJackson2().findAndAddModules().build();
        var result = legacyDefaults.valueToTree(new Result(null, NOW, NOW.plusSeconds(3600), false,
                fixture.current(), fixture.forecast()));
        assertThat(result.path("checkedAt").asText()).isEqualTo("2026-12-13T12:00:00Z");
        assertThat(result.path("current").path("time").asText()).isEqualTo("2026-12-13T12:00:00Z");
        assertThat(result.path("forecast").path("days").path(0).path("date").asText()).isEqualTo("2026-12-13");
    }

    @Test void metTruncatesAndNeverRefreshesBeforeTheLaterAllowedTime() {
        var adapter = new WeatherAdapters.Met();
        var oslo = new Location(59.913999, 10.752299, "NO", 30, "Europe/Oslo");
        assertThat(adapter.request(oslo, NOW, false).parameters()).containsEntry("lat", "59.9139").containsEntry("lon", "10.7522");
        assertThat(ControlledWeatherService.metNext(oslo, NOW, null, true)).isAfter(NOW.plusSeconds(1800));
        assertThat(ControlledWeatherService.metNext(MARBURG, NOW, null, false)).isAfter(NOW.plus(Duration.ofHours(3)));
        assertThat(ControlledWeatherService.metNext(MARBURG, NOW, "Sun, 13 Dec 2026 22:00:00 GMT", true))
                .isAfter(NOW.plus(Duration.ofHours(10)));
    }

    @Test void standardThreeHourPointsAndBrightSkyStationDataAreNotInterpolated() {
        var standard = new WeatherAdapters.OpenWeather();
        assertThat(standard.request(MARBURG, NOW, false).path()).isEqualTo("/data/2.5/forecast");
        var model = standard.map(JSON.readTree("""
                {"list":[{"dt":1800000000,"main":{"temp":-1},"rain":{"3h":3},"visibility":8000}]}
                """), MARBURG, NOW, false);
        assertThat(model.forecast().samples()).singleElement().satisfies(sample -> {
            assertThat(sample.precipitationIntervalSeconds()).isEqualTo(10800);
            assertThat(sample.visibilityKm()).isEqualTo(8);
            assertThat(sample.windMs()).isNull();
        });
        var bright = new WeatherAdapters.BrightSky().map(JSON.readTree("""
                {"sources":[{"id":7,"observation_type":"forecast","dwd_station_id":"01234","distance":2430,"height":715},
                            {"id":8,"observation_type":"current"}],
                 "weather":[{"timestamp":"2026-12-13T11:00:00+00:00","source_id":8,"temperature":5},
                            {"timestamp":"2026-12-13T12:00:00+00:00","source_id":7,"temperature":-3,"wind_speed":36,
                             "visibility":2000,"fallback_source_ids":{"visibility":8}},
                            {"timestamp":"2026-12-13T13:00:00+00:00","source_id":7,"temperature":5,
                             "fallback_source_ids":{"temperature":8}}]}
                """), MARBURG, NOW, false);
        assertThat(bright.forecast().samples()).singleElement().satisfies(sample -> {
            assertThat(sample.stationElevationM()).isEqualTo(715);
            assertThat(sample.stationDistanceM()).isEqualTo(2430);
            assertThat(sample.type()).isEqualTo("forecast");
            assertThat(sample.windMs()).isEqualTo(10);
            assertThat(sample.visibilityKm()).isNull();
        });
        var current = new WeatherAdapters.BrightSky().map(JSON.readTree("""
                {"sources":[{"id":9,"observation_type":"synop","dwd_station_id":"03164","distance":4706}],
                 "weather":{"timestamp":"2026-12-13T12:00:00+00:00","source_id":9,"temperature":4,
                            "precipitation_60":0.1}}
                """), MARBURG, NOW, true).current();
        assertThat(current.type()).isEqualTo("observation");
        assertThat(current.stationId()).isEqualTo("03164");
        assertThat(current.precipitationMm()).isEqualTo(0.1);
    }

    @Test void unexpectedVisualCrossingCostAndUnapprovedHostsAreBlocked() {
        var adapter = new WeatherAdapters.VisualCrossing();
        assertThat(adapter.map(JSON.readTree("{\"queryCost\":3}"), MARBURG, NOW, false).units()).isEqualTo(3);
        assertThat(adapter.map(JSON.readTree("{\"days\":[]}"), MARBURG, NOW, false).units()).isNegative();
        assertThat(WeatherHttp.allowed("api.weatherapi.com", "/v1/history.json")).isFalse();
        assertThat(WeatherHttp.allowed("evil.example", "/v1/forecast.json")).isFalse();
        assertThat(WeatherHttp.allowed("api.openweathermap.org", "/data/3.0/onecall")).isFalse();
        assertThat(LegacyWeatherEgress.blocked("customer-api.open-meteo.com.")).isTrue();
        assertThat(LegacyWeatherEgress.blocked("api.weatherapi.com.evil.example")).isFalse();
    }

    @Test void disabledAndUnapprovedProvidersNeverInvokeTheirTransport() {
        var ledger = mock(WeatherLedger.class);
        var http = mock(WeatherHttp.class);
        var disabled = new ControlledWeatherService(new WeatherAccessProperties(false, false, Map.of(), free()), ledger, http,
                JSON, new SimpleMeterRegistry());
        assertThat(disabled.forecast(MARBURG, 5, true, false)).isNull();
        var approval = new WeatherAccessProperties.Approval(true, false, false, false, false, NOW, NOW, 0,
                "synthetic-weather-secret", null);
        var service = new ControlledWeatherService(new WeatherAccessProperties(true, false, Map.of("weatherapi", approval), free()),
                ledger, http, JSON, new SimpleMeterRegistry());
        assertThat(service.forecast(MARBURG, 5, true, false)).isNull();
        assertThat(approval.toString()).doesNotContain("synthetic-weather-secret");
        verifyNoInteractions(http, ledger);
    }

    @Test void operatorCanPauseFetchingWhileRetainingApprovedForecasts() {
        var ledger = mock(WeatherLedger.class);
        var http = mock(WeatherHttp.class);
        var approval = new WeatherAccessProperties.Approval(true, true, true, true, true,
                NOW.minusSeconds(300), NOW.plusSeconds(600), 0, "synthetic-only", null);
        var service = new ControlledWeatherService(new WeatherAccessProperties(true, true, Map.of("visual-crossing", approval), free()),
                ledger, http, JSON, new SimpleMeterRegistry());
        var part = new WeatherLedger.Part("forecast", JSON.writeValueAsString(new Forecast("Europe/Berlin", List.of(),
                List.of(new Day(NOW.atZone(java.time.ZoneOffset.UTC).toLocalDate(), 0.0, 3.0, null, null)))),
                NOW.minusSeconds(300), NOW.plusSeconds(180), NOW.plusSeconds(900));
        when(ledger.now()).thenReturn(NOW, NOW.plusSeconds(601));
        when(ledger.read(anyString())).thenReturn(List.of(part));

        var cached = service.forecast(MARBURG, 5, true, false);
        assertThat(cached.source().name()).isEqualTo("Visual Crossing");
        assertThat(cached.validUntil()).isEqualTo(approval.verifiedUntil());
        assertThat(service.forecast(MARBURG, 5, true, false)).isNull();
        assertThat(service.route(MARBURG, 5, true, false, true)).isNull();
        verify(ledger, times(2)).now();
        verify(ledger).read(anyString());
        verifyNoMoreInteractions(ledger);
        verifyNoInteractions(http);
    }

    @Test void aLeaseLockTimeoutWaitsForTheExistingRefresh() {
        var ledger = mock(WeatherLedger.class);
        var http = mock(WeatherHttp.class);
        var approval = new WeatherAccessProperties.Approval(true, true, true, true, true,
                NOW.minusSeconds(300), NOW.plusSeconds(600), 0, "synthetic-only", null);
        var service = new ControlledWeatherService(new WeatherAccessProperties(true, false, Map.of("weatherapi", approval), free()),
                ledger, http, JSON, new SimpleMeterRegistry());
        var forecast = new Forecast("Europe/Berlin", List.of(),
                List.of(new Day(NOW.atZone(java.time.ZoneOffset.UTC).toLocalDate(), 0.0, 3.0, null, null)));
        var refreshed = new WeatherLedger.Part("forecast", JSON.writeValueAsString(forecast), NOW, NOW.plusSeconds(300),
                NOW.plusSeconds(600));
        when(ledger.now()).thenReturn(NOW);
        when(ledger.read(anyString())).thenReturn(List.of(), List.of(refreshed));
        when(ledger.claim(anyString())).thenThrow(new CannotAcquireLockException("refresh owns the row"));

        assertThat(service.forecast(MARBURG, 5, true, false).forecast()).isEqualTo(forecast);
        verifyNoInteractions(http);
    }

    @Test void documentedSecondaryFormatsUseFixedTargetsAndRemainUnrouted() {
        var restricted = WeatherAdapters.restricted();
        var openMeteo = restricted.get(WeatherProduct.OPEN_METEO);
        assertThat(openMeteo.request(MARBURG, NOW, false).host()).isEqualTo("api.open-meteo.com");
        assertThat(openMeteo.map(JSON.readTree("""
                {"daily":{"time":["2026-12-13"],"temperature_2m_max":[4],"weather_code":[3]}}
                """), MARBURG, NOW, false).forecast().days().getFirst().condition()).isEqualTo("3");
        var tomorrow = restricted.get(WeatherProduct.TOMORROW);
        assertThat(tomorrow.map(JSON.readTree("""
                {"timelines":{"hourly":[{"time":"2026-12-13T12:00:00Z","values":{"temperature":3,"windSpeed":4}}]}}
                """), MARBURG, NOW, false).forecast().samples().getFirst().windMs()).isEqualTo(4);
        var bit = restricted.get(WeatherProduct.WEATHERBIT);
        assertThat(bit.map(JSON.readTree("""
                {"data":[{"valid_date":"2026-12-13","min_temp":-1,"max_temp":5,"weather":{"code":800}}]}
                """), MARBURG, NOW, false).forecast().days().getFirst().maxC()).isEqualTo(5);
        assertThat(ControlledWeatherService.order(14, "DE")).doesNotContainAnyElementsOf(restricted.keySet());
        var hko = new WeatherAdapters.Hko().map(JSON.readTree("""
                {"weatherForecast":[{"forecastDate":"20261213","forecastMintemp":{"value":15,"unit":"C"},
                "forecastMaxtemp":{"value":22,"unit":"C"},"ForecastIcon":51}]}
                """), MARBURG, NOW, false);
        assertThat(hko.forecast().timezone()).isEqualTo("Asia/Hong_Kong");
        assertThat(hko.forecast().days().getFirst().maxC()).isEqualTo(22);
    }
}
