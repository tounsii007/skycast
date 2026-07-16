package com.weathervio.api.provider;

/**
 * A full-forecast source. Implementations own the entire upstream-JSON → {@link ProviderForecast}
 * mapping so provider response shape and aggregation responsibility are separated. Adding DWD ICON
 * or AccuWeather is then a single new {@code @Component} implementing this interface — no edits to
 * {@code ForecastService} (open/closed).
 */
public interface ForecastProvider {

    /** Stable identifier surfaced in {@code ForecastResponse.sources} (e.g. {@code "Open-Meteo"}). */
    String id();

    /** Whether this provider should be used as the primary full-forecast source. */
    boolean primary();

    /** Fetches and normalizes a full forecast for the coordinate. */
    ProviderForecast fetch(double lat, double lon);

    /**
     * Fetches a forecast whose hourly/daily buckets AND {@code timezone} field are pinned to the
     * caller-supplied IANA zone (e.g. {@code "Europe/Berlin"}), so labels stay DST-correct and
     * authoritative from the geo database rather than the upstream's coordinate guess. A provider
     * that can't honour an explicit zone falls back to its default behaviour (this default), and a
     * blank/{@code null} zone means "use the upstream's auto-detected zone".
     */
    default ProviderForecast fetch(double lat, double lon, String tz) {
        return fetch(lat, lon);
    }
}
