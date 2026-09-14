package com.weathervio.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/** Strongly-typed binding of the {@code skycast.*} configuration tree. */
@ConfigurationProperties(prefix = "skycast")
public record WeathervioProperties(
        String userAgent,
        String corsOrigins,
        Upstream upstream,
        HttpPool httpPool,
        Cache cache,
        Radar radar,
        RateLimit rateLimit
) {
    /** Upstream provider base URLs plus the optional server-side Open-Meteo customer key. */
    public record Upstream(
            String forecast,
            String geocoding,
            String airQuality,
            String metNo,
            String rainviewer,
            String apiKey
    ) {}

    /** Outbound Apache HttpClient 5 connection-pool sizing + timeouts — see {@code HttpClientConfig}. */
    public record HttpPool(
            int maxTotal,
            int maxPerRoute,
            Duration idleEvict,
            Duration leaseTimeout,
            Duration connectTimeout,
            Duration socketTimeout,
            /** Socket timeout for the ERA5 archive host only (longer: its bodies are immutable and
             *  persisted, so a slow success is worth waiting for). Null → {@code socketTimeout}. */
            Duration archiveSocketTimeout
    ) {}

    /** Per-cache TTLs and sizes — different upstreams change at very different rates. */
    public record Cache(
            CacheSpec geocode,
            CacheSpec geocodeEmpty,
            CacheSpec forecast,
            CacheSpec airQuality,
            CacheSpec metCurrent,
            CacheSpec rainviewer,
            CacheSpec archive,
            CacheSpec forecastPass,
            CacheSpec airPass
    ) {
        public record CacheSpec(Duration ttl, int maxSize) {}
    }

    /** RainViewer tile-rendering options + fallback host, externalized from RadarService. */
    public record Radar(
            String fallbackHost,
            String radarTileSuffix,
            String satelliteTileSuffix
    ) {}

    /**
     * Per-IP rate limit on the public read API (see {@code RateLimitFilter}). A client may make a
     * burst of {@code burst} requests, replenished at {@code requestsPerMinute} per minute. Set
     * {@code enabled=false} to turn the limiter off entirely (e.g. when an upstream gateway already
     * enforces limits).
     */
    public record RateLimit(
            boolean enabled,
            int requestsPerMinute,
            int burst
    ) {}
}
