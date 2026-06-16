package com.skycast.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.config.SkycastProperties;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** RainViewer public weather-maps index — live radar & satellite frame paths. */
@Slf4j
@Component
public class RainViewerClient {

    private final RestClient http;
    private final SkycastProperties props;

    public RainViewerClient(RestClient.Builder builder, SkycastProperties props) {
        this.props = props;
        this.http = builder.build();
    }

    @Retry(name = "upstream")
    @CircuitBreaker(name = "rainviewer")
    @Cacheable(cacheNames = "rainviewer", unless = "#result == null")
    public JsonNode weatherMaps() {
        return http.get().uri(props.upstream().rainviewer()).retrieve().body(JsonNode.class);
    }
}
