package com.weathervio.api.service;

import com.weathervio.api.dto.RankedDestination;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Pins the scoring functions and label boundaries (all pure, no upstream). */
class ExploreServiceTest {

    /** weatherCode 0 = clear, 61 = rain, 75 = snow. */
    private static RankedDestination dest(double temp, double tempMax, double tempMin,
                                          int code, int precip, double wind) {
        return new RankedDestination("X", "Y", "ZZ", 0, 0, temp, tempMax, tempMin,
                code, true, precip, wind, 0, "", null);
    }

    @Test
    void comfortRewardsMildClearWeather() {
        int s = ExploreService.comfortScore(dest(22, 24, 18, 0, 0, 5));
        assertThat(s).isGreaterThanOrEqualTo(95); // ideal temp, clear, no precip
    }

    @Test
    void comfortPenalisesStormAndPrecip() {
        int clear = ExploreService.comfortScore(dest(22, 24, 18, 0, 0, 5));
        int storm = ExploreService.comfortScore(dest(22, 24, 18, 95, 80, 5));
        assertThat(storm).isLessThan(clear);
    }

    @Test
    void skiRewardsColdSnow() {
        int s = ExploreService.skiScore(dest(-5, -2, -10, 75, 0, 10));
        assertThat(s).isGreaterThanOrEqualTo(80);
    }

    @Test
    void beachPenalisesRain() {
        int sunny = ExploreService.beachScore(dest(28, 30, 24, 0, 0, 5));
        int rainy = ExploreService.beachScore(dest(28, 30, 24, 61, 70, 5));
        assertThat(sunny).isGreaterThan(rainy);
        assertThat(sunny).isEqualTo(100);
    }

    @Test
    void clampBounds() {
        assertThat(ExploreService.clamp(-40)).isZero();
        assertThat(ExploreService.clamp(250)).isEqualTo(100);
        assertThat(ExploreService.clamp(73.4)).isEqualTo(73);
    }

    @Test
    void scoreLabelBoundaries() {
        assertThat(ExploreService.scoreLabel(80)).isEqualTo("Excellent");
        assertThat(ExploreService.scoreLabel(79)).isEqualTo("Great");
        assertThat(ExploreService.scoreLabel(65)).isEqualTo("Great");
        assertThat(ExploreService.scoreLabel(64)).isEqualTo("Good");
        assertThat(ExploreService.scoreLabel(50)).isEqualTo("Good");
        assertThat(ExploreService.scoreLabel(49)).isEqualTo("Fair");
        assertThat(ExploreService.scoreLabel(35)).isEqualTo("Fair");
        assertThat(ExploreService.scoreLabel(34)).isEqualTo("Poor");
    }
}
