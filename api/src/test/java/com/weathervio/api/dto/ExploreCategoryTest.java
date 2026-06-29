package com.weathervio.api.dto;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Lenient enum binding for the /explore category param + rejection of unknown values. */
class ExploreCategoryTest {

    @Test
    void caseInsensitiveBinding() {
        assertThat(ExploreCategory.from("cities")).isEqualTo(ExploreCategory.CITIES);
        assertThat(ExploreCategory.from("Beaches")).isEqualTo(ExploreCategory.BEACHES);
        assertThat(ExploreCategory.from(" SKI ")).isEqualTo(ExploreCategory.SKI);
    }

    @Test
    void blankDefaultsToCities() {
        assertThat(ExploreCategory.from(null)).isEqualTo(ExploreCategory.CITIES);
        assertThat(ExploreCategory.from("")).isEqualTo(ExploreCategory.CITIES);
    }

    @Test
    void unknownRejected() {
        assertThatThrownBy(() -> ExploreCategory.from("mountains"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cities, beaches, ski");
    }
}
