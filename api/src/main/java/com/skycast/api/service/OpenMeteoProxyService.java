package com.skycast.api.service;

import com.skycast.api.exception.UpstreamException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Generic same-shape passthrough to the keyless Open-Meteo host family. The SKYCAST
 * web app routes its weather-data fetches through here (instead of calling Open-Meteo
 * directly) so a browser — and the web server itself — never touches a weather
 * provider: all provider access, connection pooling, retry and circuit-breaking is
 * centralised in this backend. The returned body is the RAW upstream JSON (status +
 * payload forwarded verbatim), so the web app's existing mappers consume it unchanged.
 */
@Slf4j
@Service
public class OpenMeteoProxyService {

    /** The keyless Open-Meteo endpoints the web app builds its requests from (mirrors web `OM` in _upstream.ts). */
    public enum Host {
        FORECAST("https://api.open-meteo.com/v1/forecast"),
        AIR_QUALITY("https://air-quality-api.open-meteo.com/v1/air-quality"),
        MARINE("https://marine-api.open-meteo.com/v1/marine"),
        ARCHIVE("https://archive-api.open-meteo.com/v1/archive"),
        ENSEMBLE("https://ensemble-api.open-meteo.com/v1/ensemble"),
        GEOCODING("https://geocoding-api.open-meteo.com/v1/search");

        private final String base;

        Host(String base) {
            this.base = base;
        }
    }

    private final RestClient http;

    public OpenMeteoProxyService(RestClient.Builder builder) {
        this.http = builder.build();
    }

    /**
     * Forwards {@code query} (the raw inbound query string) to {@code host} and returns the upstream
     * response verbatim — body and status. HTTP error statuses (e.g. 429) are propagated, NOT thrown,
     * so the caller sees the real upstream status; only connection-level failures throw (and are then
     * retried / circuit-broken).
     */
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> fetch(Host host, String query) {
        String url = host.base + (query == null || query.isBlank() ? "" : "?" + query);
        try {
            return http.get()
                    .uri(url)
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { /* forward all statuses; do not throw */ })
                    .toEntity(String.class);
        } catch (RestClientException e) {
            throw new UpstreamException("open-meteo proxy failed: " + host);
        }
    }
}
