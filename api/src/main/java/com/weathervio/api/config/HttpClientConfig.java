package com.weathervio.api.config;

import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.DefaultHttpRequestRetryStrategy;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManager;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import com.weathervio.api.observability.UpstreamLatencyInterceptor;
import org.apache.hc.core5.http.HttpResponse;
import org.apache.hc.core5.http.protocol.HttpContext;
import org.apache.hc.core5.util.TimeValue;
import org.apache.hc.core5.util.Timeout;
import org.springframework.boot.restclient.RestClientCustomizer;

import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;

/**
 * Pools the outbound Apache HttpClient 5 and applies it (plus a shared User-Agent) to every
 * {@code RestClient} via a {@link RestClientCustomizer}, so all three clients inherit it with no
 * per-client wiring. Spring Boot's default connection manager caps at 5 connections/route — and
 * almost every upstream call targets the same host (api.open-meteo.com) — so a cold-cache
 * {@code /explore} fan-out (12 destinations) would otherwise queue 5-at-a-time on the invisible
 * pool. A bounded connection-request (lease) timeout makes a saturated pool fail fast rather than
 * block unbounded.
 */
@Configuration
public class HttpClientConfig {

    @Bean
    public RestClientCustomizer pooledRestClientCustomizer(WeathervioProperties props,
                                                           UpstreamLatencyInterceptor latencyInterceptor) {
        WeathervioProperties.HttpPool pool = props.httpPool();

        PoolingHttpClientConnectionManager cm = PoolingHttpClientConnectionManagerBuilder.create()
                .setMaxConnTotal(pool.maxTotal())
                .setMaxConnPerRoute(pool.maxPerRoute())
                // Explicit, externalized connect + socket(read) timeouts so a hung provider can't
                // pin a pooled connection indefinitely. No magic constants — both come from config.
                // Resolved per route (= per upstream host): the ERA5 archive host gets its own, longer
                // socket budget, every other host keeps socket-timeout. See application.yml.
                .setConnectionConfigResolver(route -> connectionConfig(pool,
                        socketTimeoutFor(route.getTargetHost().getHostName(), pool)))
                .build();

        RequestConfig requestConfig = RequestConfig.custom()
                // When the pool is saturated, wait at most this long for a lease, then fail fast.
                .setConnectionRequestTimeout(Timeout.of(pool.leaseTimeout()))
                .build();

        CloseableHttpClient httpClient = HttpClients.custom()
                .setConnectionManager(cm)
                .setDefaultRequestConfig(requestConfig)
                .evictIdleConnections(TimeValue.of(pool.idleEvict()))
                .evictExpiredConnections()
                .disableRedirectHandling()
                .setRetryStrategy(IO_ONLY_RETRY)
                // A descriptive default User-Agent is required by MET Norway's ToS and polite for all.
                .setUserAgent(props.userAgent())
                .build();

        var factory = new HttpComponentsClientHttpRequestFactory(httpClient);

        return builder -> builder
                .requestFactory(factory)
                .requestInterceptor(latencyInterceptor)
                .defaultHeader(HttpHeaders.USER_AGENT, props.userAgent());
    }

    /**
     * HttpClient's DEFAULT retry strategy re-sends a 429/503 once and SLEEPS for the upstream's
     * Retry-After first. Measured 21.09.2026: ipapi.co answered 429 with Retry-After ~2,000 s, and
     * 111 calls in 40 min each parked for 33-41 minutes — the caller timed out long before, the
     * circuit breaker never saw the 429 (the call had not finished), and every parked call hit
     * ipapi.co again half an hour later. Status-code retries belong to resilience4j's
     * {@code @Retry} (5xx only, short waits); the client keeps only its transport retry for a
     * stale pooled connection (NoHttpResponse / connection reset on idempotent requests).
     */
    static final DefaultHttpRequestRetryStrategy IO_ONLY_RETRY =
            new DefaultHttpRequestRetryStrategy(1, TimeValue.ofSeconds(1)) {
                @Override
                public boolean retryRequest(HttpResponse response, int execCount, HttpContext context) {
                    return false;
                }
            };

    private static ConnectionConfig connectionConfig(WeathervioProperties.HttpPool pool, Duration socketTimeout) {
        return ConnectionConfig.custom()
                .setConnectTimeout(Timeout.of(pool.connectTimeout()))
                .setSocketTimeout(Timeout.of(socketTimeout))
                .build();
    }

    /** Socket (read) timeout for one upstream host: the ERA5 archive host (customer-archive-api or
     *  archive-api) gets {@code archive-socket-timeout} when set, every other host socket-timeout. */
    static Duration socketTimeoutFor(String host, WeathervioProperties.HttpPool pool) {
        boolean archive = host != null && host.endsWith("archive-api.open-meteo.com");
        return archive && pool.archiveSocketTimeout() != null ? pool.archiveSocketTimeout() : pool.socketTimeout();
    }
}
