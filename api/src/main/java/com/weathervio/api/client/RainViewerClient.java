package com.weathervio.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.exception.UpstreamException;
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
    private final WeathervioProperties props;

    public RainViewerClient(RestClient.Builder builder, WeathervioProperties props) {
        this.props = props;
        this.http = builder.build();
    }

    @Retry(name = "upstream")
    @CircuitBreaker(name = "rainviewer")
    @Cacheable(cacheNames = "rainviewer", unless = "#result == null")
    public JsonNode weatherMaps() {
        JsonNode root = http.get().uri(props.upstream().rainviewer()).retrieve().body(JsonNode.class);
        return guardBody(root);
    }

    /**
     * RainViewer can answer HTTP 200 with an empty/null body or a non-object payload (e.g. a bare
     * string or array) — none of which carry the {@code host}/{@code radar}/{@code satellite} index
     * the caller dereferences. Reject those here as an {@link UpstreamException} (→ clean 502) so a
     * malformed-but-200 upstream degrades like every other provider instead of NPE-ing to a 500 in
     * {@code RadarService}. Mirrors {@code OpenMeteoClient.guardErrorFlag}.
     */
    private static JsonNode guardBody(JsonNode root) {
        if (root == null || root.isNull() || root.isMissingNode() || !root.isObject()) {
            throw new UpstreamException("RainViewer returned no usable weather-maps body");
        }
        return root;
    }
}
