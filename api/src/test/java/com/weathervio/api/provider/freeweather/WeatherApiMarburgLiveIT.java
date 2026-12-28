package com.weathervio.api.provider.freeweather;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/** Deliberately excluded from the standard Surefire test pattern. No fixture database fallback. */
@EnabledIfEnvironmentVariable(named = "WEATHERAPI_LIVE_TEST", matches = "MARBURG")
@EnabledIfEnvironmentVariable(named = "WEATHERAPI_LIVE_TEST_APPROVED", matches = "yes")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
class WeatherApiMarburgLiveIT {
    @Autowired ControlledWeatherService weather;
    @Autowired JdbcTemplate db;
    @Autowired WeatherLedger ledger;

    @Test void marburg() {
        var configured = weather.status().stream().filter(source -> source.product().equals("weatherapi"))
                .findFirst().orElseThrow();
        assumeTrue(configured.budget() != null && configured.budget().verificationCurrent()
                && configured.budget().blockReason() == null, "Free profile or account verification incomplete");
        long before = attempts();
        assumeTrue(before < 5, "central WeatherAPI integration allowance exhausted");
        var at = ledger.now();
        var marburg = new WeatherData.Location(50.809, 8.770, "DE", null, "Europe/Berlin");
        var result = weather.route(marburg, 3, true, false, true);
        long spent = attempts() - before;
        System.out.printf("WeatherAPI Marburg UTC=%s reserved=%d days=%d result=%s%n",
                at, spent, result == null ? 0 : result.forecast().days().size(), result == null ? "unavailable" : "weather");
        assertThat(spent).isEqualTo(1);
        assertThat(result).isNotNull();
        assertThat(result.source().name()).isEqualTo("WeatherAPI.com");
        assertThat(result.forecast().days()).hasSizeBetween(1, 3);
        for (String locale : new String[]{"de", "en", "fr"}) {
            assertThat(weather.route(marburg, 3, true, true, true))
                    .as("shared cached weather for %s", locale).isEqualTo(result);
        }
        assertThat(attempts() - before).isEqualTo(1);
        System.out.println("WeatherAPI Marburg cache hits=3; local budget=" + weather.status().stream()
                .filter(row -> row.product().equals("weatherapi")).findFirst().orElseThrow().budget().windows());
    }

    private long attempts() {
        return db.queryForObject("SELECT count(*) FROM controlled_weather_attempt WHERE account='weatherapi' AND live_test", Long.class);
    }
}
