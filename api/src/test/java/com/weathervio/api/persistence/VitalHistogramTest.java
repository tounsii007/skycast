package com.weathervio.api.persistence;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class VitalHistogramTest {
    @Test void upperBoundsRespectMetricUnits() {
        assertThat(VitalHistogram.bucket("LCP", 2500)).isEqualTo(2500);
        assertThat(VitalHistogram.bucket("LCP", 2501)).isEqualTo(3000);
        assertThat(VitalHistogram.bucket("CLS", .08)).isEqualTo(.1);
        assertThat(VitalHistogram.bucket("CLS", 0)).isZero();
    }
    @Test void valuesAndDimensionsAreBounded() {
        assertThat(VitalHistogram.valid("LCP", Double.NaN)).isFalse();
        assertThat(VitalHistogram.valid("CLS", 11)).isFalse();
        assertThat(VitalHistogram.valid("LCP", -1)).isFalse();
        assertThat(VitalHistogram.family("private-person")).isEqualTo("other");
        assertThat(VitalHistogram.family("weather")).isEqualTo("weather");
        assertThat(VitalHistogram.family("weather-news")).isEqualTo("weather-news");
        assertThat(VitalHistogram.device(null)).isEqualTo("unknown");
    }
}
