package com.weathervio.api.observability;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.Status;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The providers health indicator folds per-breaker states into one component status: UP when all
 * closed, DEGRADED when some are open, DOWN only when every breaker is open. Uses a real
 * resilience4j registry — no Spring context, no socket.
 */
class ProvidersHealthIndicatorTest {

    private final CircuitBreakerRegistry registry = CircuitBreakerRegistry.ofDefaults();
    private final ProvidersHealthIndicator indicator = new ProvidersHealthIndicator(registry);

    @Test
    void allClosedIsUp() {
        registry.circuitBreaker("open-meteo");
        registry.circuitBreaker("open-meteo-archive");
        Health h = indicator.health();
        assertThat(h.getStatus()).isEqualTo(Status.UP);
        assertThat(h.getDetails()).containsEntry("open-meteo", "CLOSED");
    }

    @Test
    void someOpenIsDegraded() {
        registry.circuitBreaker("open-meteo").transitionToOpenState();
        registry.circuitBreaker("open-meteo-archive"); // stays closed
        Health h = indicator.health();
        assertThat(h.getStatus()).isEqualTo(ProvidersHealthIndicator.DEGRADED);
        assertThat(h.getDetails()).containsEntry("open-meteo", "OPEN");
    }

    @Test
    void allOpenIsDown() {
        registry.circuitBreaker("open-meteo").transitionToOpenState();
        registry.circuitBreaker("open-meteo-archive").transitionToOpenState();
        assertThat(indicator.health().getStatus()).isEqualTo(Status.DOWN);
    }

    @Test
    void noBreakersIsUp() {
        assertThat(indicator.health().getStatus()).isEqualTo(Status.UP);
    }
}
