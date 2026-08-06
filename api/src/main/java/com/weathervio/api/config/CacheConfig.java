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
        // Ensemble passthrough (#4) — members refresh only a few times/day; a multi-hour TTL de-dupes
        // the HEAVY long-range/flood/river renders across replicas. ensemble-api has no customer-* host,
        // so caching (not a paid key) is the only lever. Bounded size keeps the big bodies off the heap.
        mgr.registerCustomCache("om-ensemble", Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofHours(3)).maximumSize(150).recordStats().build());
        // Marine passthrough (#4) — waves change slowly; short TTL de-dupes bursty beach/surf renders
        // so fewer requests hit the easily-throttled marine-api quota.
        mgr.registerCustomCache("om-marine", Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofMinutes(30)).maximumSize(400).recordStats().build());
        // Flood/GloFAS passthrough (#4) — river discharge refreshes ~daily; multi-hour TTL de-dupes
        // the flood-risk/river-weather renders. No customer-* host, so caching is the only lever.
        mgr.registerCustomCache("om-flood", Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofHours(3)).maximumSize(200).recordStats().build());
        // CMIP6 climate projections (#4) — effectively static per model release → long TTL.
        mgr.registerCustomCache("om-climate", Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofHours(24)).maximumSize(300).recordStats().build());
        // Satellite archive passthrough (#4) — short TTL de-dupes bursty renders.
        mgr.registerCustomCache("om-satellite", Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofMinutes(5)).maximumSize(64).recordStats().build());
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
