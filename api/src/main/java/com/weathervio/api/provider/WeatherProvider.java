package com.weathervio.api.provider;

/**
 * A source that can contribute a current-temperature reading to the cross-model consensus.
 * Kept separate from {@link ForecastProvider} because some sources (e.g. MET Norway, as wired
 * today) only expose a scalar second opinion, not a full forecast. Injecting
 * {@code List<WeatherProvider>} lets the consensus participate over N sources without the
 * aggregation math being hardcoded to exactly two clients.
 */
public interface WeatherProvider {

    /** Stable identifier surfaced in {@code ForecastResponse.sources} (e.g. {@code "MET Norway"}). */
    String id();

    /** Relative weight in a weighted consensus; {@code 1.0} is neutral. */
    default double weight() {
        return 1.0;
    }

    /**
     * Latest current temperature (°C) for the coordinate, or {@code null} when this provider has
     * no reading (failure, unsupported, or absent field). Nulls are skipped by the consensus so a
     * transient outage degrades gracefully rather than erroring.
     */
    Double currentTemperature(double lat, double lon);
}
