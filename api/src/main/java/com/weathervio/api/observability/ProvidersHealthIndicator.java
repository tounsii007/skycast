package com.weathervio.api.observability;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.boot.health.contributor.Status;
import org.springframework.stereotype.Component;

import java.util.Collection;

/**
 * Rolls the per-provider resilience4j circuit-breaker states into one {@code providers} health
 * component (visible under {@code /actuator/health} components). It reports:
 * <ul>
 *   <li>{@code UP} when every breaker is CLOSED,</li>
 *   <li>{@code DEGRADED} when some — but not all — breakers are OPEN/HALF_OPEN (the service still
 *       serves from the healthy providers / consensus degrades to single-source),</li>
 *   <li>{@code DOWN} only when <em>every</em> breaker is OPEN (no provider is reachable).</li>
 * </ul>
 *
 * <p>The bean name is {@code providers}, so it appears as a component but is <b>not</b> part of the
 * readiness group (the yml readiness group includes only {@code readinessState}). That deliberately
 * keeps a single-provider blip from evicting the pod — it surfaces in health detail without failing
 * readiness. Only the breaker <em>state</em> is exposed; no URLs or environment values leak.
 */
@Component("providers")
public class ProvidersHealthIndicator implements HealthIndicator {

    /** A non-standard status that operators can alert on without it forcing the aggregate to DOWN. */
    static final Status DEGRADED = new Status("DEGRADED");

    private final CircuitBreakerRegistry registry;

    public ProvidersHealthIndicator(CircuitBreakerRegistry registry) {
        this.registry = registry;
    }

    @Override
    public Health health() {
        Collection<CircuitBreaker> breakers = registry.getAllCircuitBreakers();
        if (breakers.isEmpty()) {
            return Health.up().withDetail("breakers", "none configured").build();
        }

        Health.Builder builder = Health.unknown();
        long open = 0;
        for (CircuitBreaker cb : breakers) {
            CircuitBreaker.State state = cb.getState();
            builder.withDetail(cb.getName(), state.name());
            if (state == CircuitBreaker.State.OPEN || state == CircuitBreaker.State.FORCED_OPEN) {
                open++;
            }
        }

        Status status;
        if (open == 0) {
            status = Status.UP;
        } else if (open == breakers.size()) {
            status = Status.DOWN;
        } else {
            status = DEGRADED;
        }
        return builder.status(status).build();
    }
}
