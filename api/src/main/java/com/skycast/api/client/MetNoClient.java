package com.skycast.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.config.SkycastProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * MET Norway (Norwegian Meteorological Institute) Locationforecast 2.0 — a second,
 * independent forecast model used for cross-model consensus. Requires a descriptive
 * User-Agent (their terms of service); returns 403 without one.
 */
@Slf4j
@Component
public class MetNoClient {

    private final RestClient http;
    private final SkycastProperties props;

    public MetNoClient(RestClient.Builder builder, SkycastProperties props) {
        this.props = props;
        this.http = builder.build();
    }

    /** Returns the latest "instant" temperature (°C) from MET Norway, or null on failure. */
    @Cacheable(cacheNames = "met-current", key = "#lat + ',' + #lon")
    public Double currentTemperature(double lat, double lon) {
        try {
            JsonNode root = http.get()
                    .uri(props.upstream().metNo() + "?lat={lat}&lon={lon}", round(lat), round(lon))
                    .header(HttpHeaders.USER_AGENT, props.userAgent())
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
