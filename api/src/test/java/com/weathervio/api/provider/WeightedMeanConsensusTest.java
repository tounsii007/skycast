package com.weathervio.api.provider;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Hermetic coverage of the N-provider consensus math + agreement bucketing. */
class WeightedMeanConsensusTest {

    private final WeightedMeanConsensus consensus = new WeightedMeanConsensus();

    private static ProviderReading r(String id, double t) {
        return new ProviderReading(id, t, 1.0);
    }

    @Test
    void singleReadingIsSingleSourceWithZeroSpread() {
        Consensus c = consensus.combine(List.of(r("Open-Meteo", 20.0)));
        assertThat(c.agreement()).isEqualTo("single-source");
        assertThat(c.consensusTemp()).isEqualTo(20.0);
        assertThat(c.spreadC()).isZero();
        assertThat(c.sourceIds()).containsExactly("Open-Meteo");
    }

    @Test
    void twoCloseReadingsAreTight() {
        Consensus c = consensus.combine(List.of(r("Open-Meteo", 20.0), r("MET Norway", 20.4)));
        assertThat(c.agreement()).isEqualTo("tight");          // spread 0.4 < 1.0
        assertThat(c.consensusTemp()).isEqualTo(20.2);         // mean, rounded to 0.1
        assertThat(c.spreadC()).isEqualTo(0.4);
    }

    @Test
    void moderateBoundaryIsInclusiveAtOne() {
        // spread exactly 1.0 is NOT tight (tight is < 1.0) -> moderate
        Consensus c = consensus.combine(List.of(r("a", 20.0), r("b", 21.0)));
        assertThat(c.agreement()).isEqualTo("moderate");
    }

    @Test
    void wideReadingsAreDiverging() {
        Consensus c = consensus.combine(List.of(r("a", 18.0), r("b", 22.0)));
        assertThat(c.agreement()).isEqualTo("diverging");      // spread 4.0 >= 2.5
        assertThat(c.consensusTemp()).isEqualTo(20.0);
        assertThat(c.spreadC()).isEqualTo(4.0);
    }

    @Test
    void spreadIsMaxPairwiseAcrossThreeSources() {
        Consensus c = consensus.combine(List.of(r("a", 18.0), r("b", 20.0), r("c", 23.0)));
        assertThat(c.spreadC()).isEqualTo(5.0);                // 23 - 18
        assertThat(c.consensusTemp()).isCloseTo(20.3, org.assertj.core.data.Offset.offset(0.05));
        assertThat(c.sourceIds()).containsExactly("a", "b", "c");
    }

    @Test
    void weightSkewsTheMean() {
        Consensus c = consensus.combine(List.of(
                new ProviderReading("heavy", 20.0, 3.0),
                new ProviderReading("light", 24.0, 1.0)));
        assertThat(c.consensusTemp()).isEqualTo(21.0);         // (60+24)/4
    }

    @Test
    void emptyReadingsRejected() {
        assertThatThrownBy(() -> consensus.combine(List.of()))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
