package com.weathervio.api.observability;

import com.weathervio.api.provider.ForecastProvider;
import com.weathervio.api.provider.WeatherProvider;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.boot.actuate.info.Info;
import org.springframework.boot.actuate.info.InfoContributor;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * Surfaces provider + circuit-breaker status under {@code /actuator/info} so operators can see, at a
 * glance, which weather sources are wired in and whether any breaker has tripped — without leaking
 * upstream URLs, the User-Agent, or any environment detail. Only the stable provider <em>ids</em>
 * and the breaker <em>name → state</em> (CLOSED / OPEN / HALF_OPEN) are exposed.
 */
@Component
public class ProvidersInfoContributor implements InfoContributor {

    private final List<ForecastProvider> forecastProviders;
    private final List<WeatherProvider> weatherProviders;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public ProvidersInfoContributor(List<ForecastProvider> forecastProviders,
                                    List<WeatherProvider> weatherProviders,
                                    CircuitBreakerRegistry circuitBreakerRegistry) {
        this.forecastProviders = forecastProviders;
        this.weatherProviders = weatherProviders;
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @Override
    public void contribute(Info.Builder builder) {
        Map<String, Object> providers = new LinkedHashMap<>();
        providers.put("forecast", forecastProviders.stream()
                .map(p -> p.id() + (p.primary() ? " (primary)" : ""))
                .sorted()
                .toList());
        providers.put("consensus", weatherProviders.stream().map(WeatherProvider::id).sorted().toList());

        Map<String, String> breakers = new TreeMap<>();
        for (CircuitBreaker cb : circuitBreakerRegistry.getAllCircuitBreakers()) {
            breakers.put(cb.getName(), cb.getState().name());
        }

        builder.withDetail("providers", providers);
        builder.withDetail("circuitBreakers", breakers);
    }
}
