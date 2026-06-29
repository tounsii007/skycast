package com.weathervio.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.provider.WeatherProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * MET Norway (Norwegian Meteorological Institute) Locationforecast 2.0 — a second,
 * independent forecast model used for cross-model consensus. Requires a descriptive
 * User-Agent (their terms of service); returns 403 without one.
 *
 * <p>Implements {@link WeatherProvider} so it participates in the N-source consensus through the
 * provider seam rather than being referenced by concrete type in {@code ForecastService}.
 */
@Slf4j
@Component
public class MetNoClient implements WeatherProvider {

    private final RestClient http;
    private final WeathervioProperties props;

    public MetNoClient(RestClient.Builder builder, WeathervioProperties props) {
        this.props = props;
        this.http = builder.build();
    }

    @Override
    public String id() {
        return "MET Norway";
    }

    /**
     * Returns the latest "instant" temperature (°C) from MET Norway, or null on failure.
     * {@code unless = "#result == null"} keeps a transient MET failure out of the cache so a
     * single 403/timeout doesn't pin "single-source" mode for the whole 5-min TTL.
     */
    @Override
    @Cacheable(cacheNames = "met-current", key = "#lat + ',' + #lon", unless = "#result == null")
    public Double currentTemperature(double lat, double lon) {
        try {
            // The descriptive User-Agent MET Norway's ToS requires is applied globally by
            // HttpClientConfig's RestClientCustomizer, so no per-request header is needed here.
            JsonNode root = http.get()
                    .uri(props.upstream().metNo() + "?lat={lat}&lon={lon}", round(lat), round(lon))
                    .retrieve()
                    .body(JsonNode.class);
            if (root == null) return null;
            JsonNode details = root.at("/properties/timeseries/0/data/instant/details");
            return details.has("air_temperature") ? details.get("air_temperature").asDouble() : null;
        } catch (Exception e) {
            log.warn("MET Norway lookup failed for {},{}: {}", lat, lon, e.getMessage());
            return null;
        }
    }

    // MET Norway asks clients to truncate coordinates to 4 decimals to improve cache hit-rate.
    private static double round(double v) {
        return Math.round(v * 10_000.0) / 10_000.0;
    }
}
