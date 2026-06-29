package com.weathervio.api.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Coordinate snapping — the cache-hit-rate fix for jittery GPS input. */
class GeoUtilTest {

    @Test
    void snapsToTwoDecimals() {
        assertThat(GeoUtil.snap(37.774929)).isEqualTo(37.77);
        assertThat(GeoUtil.snap(37.774931)).isEqualTo(37.77); // metres apart -> same bucket
        assertThat(GeoUtil.snap(-122.41941)).isEqualTo(-122.42);
    }

    @Test
    void jitteringReadingsCollapseToOneKey() {
        // Two GPS readings a few metres apart must produce the same snapped coordinate.
        assertThat(GeoUtil.snap(51.507351)).isEqualTo(GeoUtil.snap(51.507412));
    }

    @Test
    void exactValuesAreStable() {
        assertThat(GeoUtil.snap(0.0)).isEqualTo(0.0);
        assertThat(GeoUtil.snap(45.0)).isEqualTo(45.0);
    }
}
