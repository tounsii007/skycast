package com.weathervio.api.config;

import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

/** The upstream body caches are bounded by BYTES (21.09.2026): pin what one entry weighs. */
class CacheConfigWeightTest {

    @Test
    void aResponseBodyWeighsItsLengthPlusOverhead() {
        String body = "x".repeat(2_000_000);
        assertThat(CacheConfig.weigh("k", ResponseEntity.ok(body))).isEqualTo(2_000_512);
        assertThat(CacheConfig.weigh("k", ResponseEntity.ok(new byte[1000]))).isEqualTo(1512);
        assertThat(CacheConfig.weigh("k", ResponseEntity.noContent().build())).isEqualTo(512);
    }

    @Test
    void anUnknownValueNeverWeighsNothing() {
        assertThat(CacheConfig.weigh("k", new Object())).isEqualTo(64 * 1024 + 512);
    }

    @Test
    void twoMegabyteClimateBodiesNoLongerFitThreeHundredTimes() {
        // om-climate's budget is 48 MB: ~24 two-megabyte bodies, where the old count bound allowed 300.
        long perEntry = CacheConfig.weigh("k", ResponseEntity.ok("x".repeat(2_000_000)));
        assertThat(48 * CacheConfig.MB / perEntry).isLessThan(30);
    }
}
