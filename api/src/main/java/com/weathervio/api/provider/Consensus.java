package com.weathervio.api.provider;

import java.util.List;

/**
 * Provider-agnostic consensus result over N {@link ProviderReading}s: the agreed temperature,
 * the maximum pairwise spread (°C), a human agreement label, and the contributing source ids.
 * Replaces the previous logic that was structurally locked to exactly two providers.
 */
public record Consensus(
        double consensusTemp,
        double spreadC,
        String agreement, // "tight" | "moderate" | "diverging" | "single-source"
        List<String> sourceIds
) {}
