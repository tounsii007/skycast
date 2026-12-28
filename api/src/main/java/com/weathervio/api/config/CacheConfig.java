package com.weathervio.api.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseEntity;

import java.time.Duration;

/**
 * Per-cache Caffeine TTLs, because the upstreams change at very different rates: geocoding is
 * effectively immutable (a city never moves) while forecasts go stale in minutes. A single
 * global 300s spec was both too short for geocode/forecast (needless upstream load + rate-limit
 * exposure) and too long for the passthrough forecasts. Null values are never cached so a transient upstream failure
 * isn't pinned for the TTL (the {@code @Cacheable(unless="#result==null")} guards reinforce this).
 */
@Configuration
@EnableCaching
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
        // ── Upstream BODY caches: bounded by BYTES, not by entry count (2026-09-21) ────────────────
        // These hold whole ResponseEntity<String> bodies of 0.1–3 MB each. Bounded only by count
        // (200 / 500 / 150 / 400 / 200 / 300 / 64 entries) their worst case summed to well over the
        // ~1.2 GB heap — om-climate alone (300 × ~2 MB) could hold 600 MB — and the api died with
        // "OutOfMemoryError: Java heap space" several times a day (6 on 20.09., 17 by 14:00 on
        // 21.09.), each time taking the places pool down with it. Every body cache now has its own
        // byte budget; together they stay under ~280 MB whatever the traffic mix. om-climate gets
        // the smallest share relative to its body size because the durable Postgres L2 already
        // holds those bodies (see UpstreamProxyService#l2).
        bodyCache(mgr, "om-archive", c.archive().ttl(), 48 * MB);
        bodyCache(mgr, "om-forecast-pass", c.forecastPass().ttl(), 48 * MB);
        bodyCache(mgr, "om-air-pass", c.airPass().ttl(), 24 * MB);
        // Ensemble (#4): members refresh a few times a day; de-dupes the HEAVY long-range/flood/river
        // renders across replicas. ensemble-api has no customer-* host, so caching is the only lever.
        bodyCache(mgr, "om-ensemble", Duration.ofHours(3), 48 * MB);
        // Marine (#4): waves change slowly; fewer requests hit the easily-throttled marine quota.
        bodyCache(mgr, "om-marine", Duration.ofMinutes(30), 24 * MB);
        // Flood/GloFAS (#4): river discharge refreshes ~daily.
        bodyCache(mgr, "om-flood", Duration.ofHours(3), 24 * MB);
        // CMIP6 climate projections (#4): effectively static per model release.
        bodyCache(mgr, "om-climate", Duration.ofHours(24), 48 * MB);
        // Satellite archive (#4): short TTL de-dupes bursty renders.
        bodyCache(mgr, "om-satellite", Duration.ofMinutes(5), 16 * MB);
        return mgr;
    }

    static final long MB = 1024L * 1024L;

    private static void bodyCache(CaffeineCacheManager mgr, String name, Duration ttl, long maxBytes) {
        mgr.registerCustomCache(name, Caffeine.newBuilder()
                .expireAfterWrite(ttl == null ? Duration.ofMinutes(5) : ttl)
                .maximumWeight(maxBytes)
                .weigher(CacheConfig::weigh)
                .recordStats()
                .build());
    }

    /** Approximate retained bytes of one cached upstream answer. A String body is Latin-1 compact
     *  (1 byte per char) for the ASCII JSON these upstreams return; the 512 covers the entity,
     *  headers and key. Anything unexpected weighs a flat 64 KB so it can never ride along for free. */
    static int weigh(Object key, Object value) {
        Object body = value instanceof ResponseEntity<?> re ? re.getBody() : value;
        long bytes;
        if (body instanceof String str) bytes = str.length();
        else if (body instanceof byte[] arr) bytes = arr.length;
        else if (body == null) bytes = 0;
        else bytes = 64 * 1024;
        return (int) Math.min(Integer.MAX_VALUE, bytes + 512);
    }

    private static void register(CaffeineCacheManager mgr, String name, WeathervioProperties.Cache.CacheSpec spec) {
        mgr.registerCustomCache(name, Caffeine.newBuilder()
                .expireAfterWrite(spec.ttl() == null ? Duration.ofMinutes(5) : spec.ttl())
                .maximumSize(spec.maxSize())
                .recordStats()
                .build());
    }
}
