package com.weathervio.api.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Proves the geocode negative-caching routing: a HIT lands in the long-TTL {@code om-geocode} cache,
 * an EMPTY result lands in the short-TTL {@code om-geocode-empty} cache, and both are subsequently
 * served from cache (the upstream isn't re-called). Uses a lightweight {@code @EnableCaching} context
 * with the same {@code @Caching} SpEL the production client carries — no Spring Boot, no socket.
 */
class GeocodeNegativeCacheTest {

    private AnnotationConfigApplicationContext ctx;

    @AfterEach
    void close() {
        if (ctx != null) ctx.close();
    }

    private CachingGeocoder geocoder() {
        ctx = new AnnotationConfigApplicationContext(CacheTestConfig.class);
        return ctx.getBean(CachingGeocoder.class);
    }

    @Test
    void hitIsCachedInLongCacheAndNotRefetched() {
        CachingGeocoder g = geocoder();
        CacheManager mgr = ctx.getBean(CacheManager.class);

        g.geocode("paris", "en", 10);
        g.geocode("paris", "en", 10);

        assertThat(g.calls()).isEqualTo(1); // second call served from cache
        assertThat(mgr.getCache("om-geocode").get("paris|en|10")).isNotNull();
        assertThat(mgr.getCache("om-geocode-empty").get("paris|en|10")).isNull();
    }

    @Test
    void differentCountsDoNotShareACacheEntry() {
        // count steht seit dem 31.08.2026 im Cache-Schluessel. Ohne das wuerde eine Anfrage
        // ueber 10 Zeilen eine spaetere ueber 40 beantworten - der Aufrufer bekaeme zehn
        // Zeilen zurueck und koennte den gesuchten Ort gar nicht darunter finden.
        CachingGeocoder g = geocoder();
        CacheManager mgr = ctx.getBean(CacheManager.class);

        g.geocode("paris", "en", 10);
        g.geocode("paris", "en", 40);

        assertThat(g.calls()).isEqualTo(2);
        assertThat(mgr.getCache("om-geocode").get("paris|en|10")).isNotNull();
        assertThat(mgr.getCache("om-geocode").get("paris|en|40")).isNotNull();
    }

    @Test
    void emptyResultIsCachedInShortNegativeCacheOnly() {
        CachingGeocoder g = geocoder();
        CacheManager mgr = ctx.getBean(CacheManager.class);

        g.geocode("zzzznope", "en", 10);
        g.geocode("zzzznope", "en", 10);

        assertThat(g.calls()).isEqualTo(1); // negative result also served from cache (no retry storm)
        assertThat(mgr.getCache("om-geocode-empty").get("zzzznope|en|10")).isNotNull();
        assertThat(mgr.getCache("om-geocode").get("zzzznope|en|10")).isNull();
    }

    /**
     * Mirrors OpenMeteoClient.geocode's @Caching routing over a stubbed upstream. The call counter is
     * an injected bean (not a field) so it survives Spring's CGLIB proxy of this class — the proxy
     * delegates {@link #calls()} to the real target, which holds the injected counter.
     */
    static class CachingGeocoder {
        private static final ObjectMapper M = new ObjectMapper();
        private final AtomicInteger counter;

        CachingGeocoder(AtomicInteger counter) {
            this.counter = counter;
        }

        @Caching(cacheable = {
                @Cacheable(cacheNames = "om-geocode", key = "#query.toLowerCase() + '|' + #lang + '|' + #count",
                        unless = "#result == null || !#result.path('results').isArray() || #result.path('results').isEmpty()"),
                @Cacheable(cacheNames = "om-geocode-empty", key = "#query.toLowerCase() + '|' + #lang + '|' + #count",
                        unless = "#result == null || (#result.path('results').isArray() && !#result.path('results').isEmpty())")
        })
        public JsonNode geocode(String query, String lang, int count) {
            counter.incrementAndGet();
            try {
                // "paris" -> one hit; anything else -> empty results.
                String body = query.equalsIgnoreCase("paris")
                        ? "{\"results\":[{\"name\":\"Paris\"}]}"
                        : "{\"results\":[]}";
                return M.readTree(body);
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        }

        public int calls() {
            return counter.get();
        }
    }

    @Configuration
    @EnableCaching
    static class CacheTestConfig {
        @Bean
        AtomicInteger geocodeCallCounter() {
            return new AtomicInteger();
        }

        @Bean
        CacheManager cacheManager() {
            CaffeineCacheManager mgr = new CaffeineCacheManager();
            mgr.setAllowNullValues(false);
            mgr.registerCustomCache("om-geocode", Caffeine.newBuilder().maximumSize(100).build());
            mgr.registerCustomCache("om-geocode-empty", Caffeine.newBuilder().maximumSize(100).build());
            return mgr;
        }

        @Bean
        CachingGeocoder cachingGeocoder(AtomicInteger geocodeCallCounter) {
            return new CachingGeocoder(geocodeCallCounter);
        }
    }
}
