package com.weathervio.api.provider;

import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Default {@link ConsensusStrategy}: weighted mean temperature with the agreement bucketed by the
 * maximum pairwise spread across sources. For the historical two-source case (Open-Meteo + MET
 * Norway, equal weight) this reproduces the previous {@code (a+b)/2} consensus and {@code |a-b|}
 * delta exactly, preserving the {@code ModelComparison} contract the web/Flutter clients depend on.
 */
@Component
public class WeightedMeanConsensus implements ConsensusStrategy {

    // Spread (°C) below which the models are considered to agree tightly / moderately.
    private static final double TIGHT_SPREAD = 1.0;
    private static final double MODERATE_SPREAD = 2.5;

    @Override
    public Consensus combine(List<ProviderReading> readings) {
        if (readings.isEmpty()) {
            throw new IllegalArgumentException("consensus requires at least one reading");
        }
        List<String> sourceIds = readings.stream().map(ProviderReading::sourceId).toList();

        double weightSum = readings.stream().mapToDouble(ProviderReading::weight).sum();
        double weighted = readings.stream().mapToDouble(r -> r.tempC() * r.weight()).sum();
        double consensus = round1(weighted / weightSum);

        if (readings.size() == 1) {
            return new Consensus(consensus, 0.0, "single-source", sourceIds);
        }

        double max = readings.stream().mapToDouble(ProviderReading::tempC).max().orElseThrow();
        double min = readings.stream().mapToDouble(ProviderReading::tempC).min().orElseThrow();
        double spread = round1(max - min);

        String agreement = spread < TIGHT_SPREAD ? "tight"
                : spread < MODERATE_SPREAD ? "moderate"
                : "diverging";
        return new Consensus(consensus, spread, agreement, sourceIds);
    }

    private static double round1(double v) {
        return Math.round(v * 10) / 10.0;
    }
}
