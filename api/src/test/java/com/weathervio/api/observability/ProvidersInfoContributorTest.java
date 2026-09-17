package com.weathervio.api.observability;

import com.weathervio.api.provider.ForecastProvider;
import com.weathervio.api.provider.ProviderForecast;
import com.weathervio.api.provider.WeatherProvider;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.boot.actuate.info.Info;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The info contributor surfaces provider ids + breaker states under /actuator/info without leaking
 * URLs, the User-Agent or any environment value. Pure unit — no Spring context.
 */
class ProvidersInfoContributorTest {

    private static final ForecastProvider PRIMARY = new ForecastProvider() {
        public String id() { return "Open-Meteo"; }
        public boolean primary() { return true; }
        public ProviderForecast fetch(double lat, double lon) { return null; }
    };

    private static final WeatherProvider SECONDARY = new WeatherProvider() {
        public String id() { return "MET Norway"; }
        public Double currentTemperature(double lat, double lon) { return null; }
    };

    @Test
    @SuppressWarnings("unchecked")
    void exposesProvidersAndBreakerStatesOnly() {
        CircuitBreakerRegistry registry = CircuitBreakerRegistry.ofDefaults();
        registry.circuitBreaker("open-meteo");
        registry.circuitBreaker("open-meteo-archive").transitionToOpenState();

        var contributor = new ProvidersInfoContributor(List.of(PRIMARY), List.of(SECONDARY), registry);
        Info.Builder builder = new Info.Builder();
        contributor.contribute(builder);
        Info info = builder.build();

        Map<String, Object> providers = (Map<String, Object>) info.getDetails().get("providers");
        assertThat((List<String>) providers.get("forecast")).containsExactly("Open-Meteo (primary)");
        assertThat((List<String>) providers.get("consensus")).containsExactly("MET Norway");

        Map<String, String> breakers = (Map<String, String>) info.getDetails().get("circuitBreakers");
        assertThat(breakers).containsEntry("open-meteo", "CLOSED").containsEntry("open-meteo-archive", "OPEN");

        // No URL / user-agent / env leakage.
        assertThat(info.getDetails().toString()).doesNotContain("http", "weathervio-api/", "User-Agent");
    }
}
