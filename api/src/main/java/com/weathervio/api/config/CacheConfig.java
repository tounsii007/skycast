package com.weathervio.api.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

/**
 * Per-cache Caffeine TTLs, because the upstreams change at very different rates: geocoding is
 * effectively immutable (a city never moves) while radar frames go stale in minutes. A single
 * global 300s spec was both too short for geocode/forecast (needless upstream load + rate-limit
 * exposure) and accidental for radar. Null values are never cached so a transient upstream failure
 * isn't pinned for the TTL (the {@code @Cacheable(unless="#result==null")} guards reinforce this).
 */
@Configuration
public class CacheConfig {

    @Bean
    public CacheManager cacheManager(WeathervioProperties props) {
        WeathervioProperties.Cache c = props.cache();
        CaffeineCacheManager mgr = new CaffeineCacheManager();
        mgr.setAllowNullValues(false);
        register(mgr, "om-geocode", c.geocode());
        // Short-TTL negative cache for empty geocode results — see OpenMeteoClient.geocode.
        register(mgr, "om-geocode-empty", c.geocodeEmpty());
        register(mgr, "om-forecast", c.forecast());
        register(mgr, "om-brief", c.forecast());
        register(mgr, "om-air", c.airQuality());
        register(mgr, "met-current", c.metCurrent());
        register(mgr, "rainviewer", c.rainviewer());
        // ERA5 archive passthrough — long TTL, bounded size (immutable climatology ranges).
        register(mgr, "om-archive", c.archive());
        // Forecast passthrough — short TTL (weather changes), bounded size; de-dupes bursty renders.
        register(mgr, "om-forecast-pass", c.forecastPass());
        // Air-quality passthrough (pollen source) — short TTL, de-dupes bursty renders.
        register(mgr, "om-air-pass", c.airPass());
        return mgr;
    }

    private static void register(CaffeineCacheManager mgr, String name, WeathervioProperties.Cache.CacheSpec spec) {
        mgr.registerCustomCache(name, Caffeine.newBuilder()
                .expireAfterWrite(spec.ttl() == null ? Duration.ofMinutes(5) : spec.ttl())
                .maximumSize(spec.maxSize())
                .recordStats()
                .build());
    }
}
