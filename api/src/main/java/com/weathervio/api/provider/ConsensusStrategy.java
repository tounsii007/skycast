package com.weathervio.api.provider;

import java.util.List;

/**
 * Pluggable algorithm that fuses N {@link ProviderReading}s into a {@link Consensus}. Extracting
 * this from {@code ForecastService} means adding a third model, or switching mean→median, is a
 * config/bean change rather than a rewrite of the averaging and agreement-bucket math.
 */
public interface ConsensusStrategy {

    /**
     * @param readings non-empty list of contributing readings (callers skip nulls/failures first)
     * @return the fused result; a single reading yields the {@code "single-source"} agreement label
     */
    Consensus combine(List<ProviderReading> readings);
}
