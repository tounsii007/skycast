package com.weathervio.api.observability;

import com.weathervio.api.provider.freeweather.LegacyWeatherEgress;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpRequest;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Logs the latency, host and status of every outbound upstream call at DEBUG (WARN on slow/failed
 * calls), inheriting the request's correlation id from the MDC. Gives operators per-provider timing
 * across the concurrent fan-out without standing up a metrics backend.
 */
@Slf4j
@Component
public class UpstreamLatencyInterceptor implements ClientHttpRequestInterceptor {

    /** Calls slower than this are logged at WARN as a latency signal. */
    private static final long SLOW_MILLIS = 2_000;

    @Override
    @NonNull
    public ClientHttpResponse intercept(@NonNull HttpRequest request, @NonNull byte[] body,
                                        @NonNull ClientHttpRequestExecution execution) throws IOException {
        long start = System.nanoTime();
        String host = request.getURI().getHost();
        if (LegacyWeatherEgress.blocked(host)) throw new IOException("weather_egress_requires_budget");
        try {
            ClientHttpResponse response = execution.execute(request, body);
            long ms = (System.nanoTime() - start) / 1_000_000;
            int status = response.getStatusCode().value();
            if (ms >= SLOW_MILLIS || status >= 500) {
                log.warn("upstream {} {} -> {} in {}ms", request.getMethod(), host, status, ms);
            } else if (log.isDebugEnabled()) {
                log.debug("upstream {} {} -> {} in {}ms", request.getMethod(), host, status, ms);
            }
            return response;
        } catch (IOException | RuntimeException e) {
            long ms = (System.nanoTime() - start) / 1_000_000;
            log.warn("upstream {} {} failed in {}ms: {}", request.getMethod(), host, ms, e.getClass().getSimpleName());
            throw e;
        }
    }
}
