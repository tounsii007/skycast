package com.weathervio.api.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.source.ConfigurationPropertySources;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.io.ClassPathResource;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Binds the real {@code application.yml} into {@link WeathervioProperties} with Spring's {@link Binder}
 * — no application context, no socket — so the expanded property tree (http-pool, per-cache TTLs,
 * radar tiles) is proven to map and won't silently drift from the yml.
 */
class WeathervioPropertiesBindingTest {

    private static WeathervioProperties bind() throws Exception {
        List<PropertySource<?>> sources = new YamlPropertySourceLoader()
                .load("application", new ClassPathResource("application.yml"));
        Binder binder = new Binder(ConfigurationPropertySources.from(sources));
        return binder.bind("skycast", WeathervioProperties.class).get();
    }

    @Test
    void bindsUpstreamHttpPoolCacheAndRadar() throws Exception {
        WeathervioProperties p = bind();

        assertThat(p.upstream().forecast()).contains("open-meteo");
        assertThat(p.upstream().metNo()).contains("met.no");

        assertThat(p.httpPool().maxTotal()).isEqualTo(200);
        assertThat(p.httpPool().maxPerRoute()).isEqualTo(50);
        assertThat(p.httpPool().leaseTimeout()).isEqualTo(Duration.ofSeconds(3));
        // Explicit, externalized upstream timeouts (no magic constants in HttpClientConfig).
        assertThat(p.httpPool().connectTimeout()).isEqualTo(Duration.ofSeconds(5));
        assertThat(p.httpPool().socketTimeout()).isEqualTo(Duration.ofSeconds(10));
        // The ERA5 archive host alone gets a longer read budget (immutable, persisted bodies).
        assertThat(p.httpPool().archiveSocketTimeout()).isEqualTo(Duration.ofSeconds(30));

        // Geocoding is effectively immutable -> long TTL; radar is fast-moving -> short TTL.
        assertThat(p.cache().geocode().ttl()).isEqualTo(Duration.ofHours(24));
        // Negative geocode cache is short-lived so a typo isn't pinned for 24h.
        assertThat(p.cache().geocodeEmpty().ttl()).isEqualTo(Duration.ofSeconds(60));
        assertThat(p.cache().forecast().ttl()).isEqualTo(Duration.ofMinutes(15));
        assertThat(p.cache().rainviewer().ttl()).isEqualTo(Duration.ofMinutes(5));
        // ERA5 archive cache is long-lived (immutable climatology ranges) and bounded in size.
        assertThat(p.cache().archive().ttl()).isEqualTo(Duration.ofDays(7));
        assertThat(p.cache().archive().maxSize()).isEqualTo(200);
        // Forecast passthrough cache is short-lived (weather changes) and bounded.
        assertThat(p.cache().forecastPass().ttl()).isEqualTo(Duration.ofMinutes(10));
        assertThat(p.cache().forecastPass().maxSize()).isEqualTo(500);
        assertThat(p.cache().airPass().ttl()).isEqualTo(Duration.ofMinutes(15));

        assertThat(p.radar().fallbackHost()).isEqualTo("https://tilecache.rainviewer.com");
        assertThat(p.radar().radarTileSuffix()).contains("{z}/{x}/{y}");

        // Per-IP rate limit is bound and enabled by default with the documented limits.
        assertThat(p.rateLimit().enabled()).isTrue();
        assertThat(p.rateLimit().requestsPerMinute()).isEqualTo(60);
        assertThat(p.rateLimit().burst()).isEqualTo(20);
    }
}
