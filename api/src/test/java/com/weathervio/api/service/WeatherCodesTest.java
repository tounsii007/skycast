package com.weathervio.api.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** WMO weather-code classification — one representative of each kind plus the unknown fallback. */
class WeatherCodesTest {

    @Test
    void classifiesRepresentativeCodes() {
        assertThat(WeatherCodes.kind(0)).isEqualTo(WeatherCodes.Kind.CLEAR);
        assertThat(WeatherCodes.kind(1)).isEqualTo(WeatherCodes.Kind.CLEAR);
        assertThat(WeatherCodes.kind(2)).isEqualTo(WeatherCodes.Kind.PARTLY);
        assertThat(WeatherCodes.kind(3)).isEqualTo(WeatherCodes.Kind.CLOUDY);
        assertThat(WeatherCodes.kind(45)).isEqualTo(WeatherCodes.Kind.FOG);
        assertThat(WeatherCodes.kind(53)).isEqualTo(WeatherCodes.Kind.DRIZZLE);
        assertThat(WeatherCodes.kind(63)).isEqualTo(WeatherCodes.Kind.RAIN);
        assertThat(WeatherCodes.kind(75)).isEqualTo(WeatherCodes.Kind.SNOW);
        assertThat(WeatherCodes.kind(95)).isEqualTo(WeatherCodes.Kind.THUNDER);
    }

    @Test
    void unknownCodeFallsBackToCloudy() {
        assertThat(WeatherCodes.kind(999)).isEqualTo(WeatherCodes.Kind.CLOUDY);
    }

    @Test
    void shortLabelsMatchKinds() {
        assertThat(WeatherCodes.shortLabel(0)).isEqualTo("Clear");
        assertThat(WeatherCodes.shortLabel(63)).isEqualTo("Rain");
        assertThat(WeatherCodes.shortLabel(75)).isEqualTo("Snow");
        assertThat(WeatherCodes.shortLabel(95)).isEqualTo("Thunderstorm");
    }
}
