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
 * Generic same-shape passthrough to the keyless upstream providers the SKYCAST clients
 * use. The web app (and mobile) route their data fetches through here instead of calling
 * a provider directly, so no client — browser, web server or device — ever touches a
 * weather/geocode provider: all provider access, the contact User-Agent, connection
 * pooling, retry and circuit-breaking is centralised in this backend. The body is the
 * RAW upstream JSON (status + payload forwarded verbatim), so each client's existing
 * mapper consumes it unchanged.
 */
@Slf4j
@Service
public class UpstreamProxyService {

    /** Keyless upstream endpoints the clients build requests from (mirrors web `OM`/`RADAR`/`REVGEO`/met.no). */
    public enum Host {
        // Open-Meteo family
        FORECAST("https://api.open-meteo.com/v1/forecast"),
        AIR_QUALITY("https://air-quality-api.open-meteo.com/v1/air-quality"),
        MARINE("https://marine-api.open-meteo.com/v1/marine"),
        ARCHIVE("https://archive-api.open-meteo.com/v1/archive"),
        ENSEMBLE("https://ensemble-api.open-meteo.com/v1/ensemble"),
        GEOCODING("https://geocoding-api.open-meteo.com/v1/search"),
        // Other keyless providers
        MET_NO("https://api.met.no/weatherapi/locationforecast/2.0/compact"),
        RAINVIEWER("https://api.rainviewer.com/public/weather-maps.json"),
        REVGEO("https://api.bigdatacloud.net/data/reverse-geocode-client");

        private final String base;

        Host(String base) {
            this.base = base;
        }
    }

    private final RestClient http;

    public UpstreamProxyService(RestClient.Builder builder) {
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
            throw new UpstreamException("upstream proxy failed: " + host);
        }
    }
}
