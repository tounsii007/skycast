package com.weathervio.api.service;

/** Coordinate helpers shared across the service tier. */
public final class GeoUtil {
    private GeoUtil() {}

    /**
     * Snaps a latitude/longitude to ~2 decimal places (~1.1 km buckets). Device GPS jitters in
     * the 5th–6th decimal between readings metres apart, which produced a near-zero cache hit
     * rate (every reading was a distinct key) even though Open-Meteo resolves the same grid cell
     * for any point within ~1 km. Snapping at the edge makes both the cache key and the upstream
     * URL agree, turning the cache from cosmetic into effective for real mobile traffic — well
     * within Open-Meteo's grid resolution, so accuracy is unaffected.
     */
    public static double snap(double coordinate) {
        return Math.round(coordinate * 100.0) / 100.0;
    }
}
