package com.weathervio.api.exception;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.client.HttpServerErrorException;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Pure-unit coverage of the exception → HTTP-status contract. No Spring context, no
 * servlet container, no sockets — the handler is exercised directly.
 */
class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();
    private final HttpServletRequest req = mockRequest();

    private static HttpServletRequest mockRequest() {
        HttpServletRequest r = Mockito.mock(HttpServletRequest.class);
        Mockito.when(r.getRequestURI()).thenReturn("/api/v1/forecast");
        return r;
    }

    @Test
    void constraintViolationMapsTo400() {
        ResponseEntity<GlobalExceptionHandler.ApiError> resp =
                handler.badInput(new ConstraintViolationException("lat out of range", Set.of()), req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(resp.getBody()).isNotNull();
        assertThat(resp.getBody().status()).isEqualTo(400);
    }

    @Test
    void missingParameterMapsTo400() {
        var ex = new MissingServletRequestParameterException("lat", "double");
        ResponseEntity<GlobalExceptionHandler.ApiError> resp = handler.badInput(ex, req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void upstreamExceptionMapsTo502() {
        ResponseEntity<GlobalExceptionHandler.ApiError> resp =
                handler.upstreamBody(new UpstreamException("Open-Meteo returned no body"), req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY);
        assertThat(resp.getBody()).isNotNull();
        assertThat(resp.getBody().message()).contains("Open-Meteo");
    }

    @Test
    void restClientExceptionMapsTo502() {
        ResponseEntity<GlobalExceptionHandler.ApiError> resp =
                handler.upstream(new HttpServerErrorException(HttpStatus.BAD_GATEWAY), req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void openCircuitBreakerMapsTo503() {
        CircuitBreaker cb = CircuitBreaker.ofDefaults("open-meteo");
        cb.transitionToOpenState();
        CallNotPermittedException ex = CallNotPermittedException.createCallNotPermittedException(cb);
        ResponseEntity<GlobalExceptionHandler.ApiError> resp = handler.breakerOpen(ex, req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
    }

    @Test
    void genericExceptionMapsTo500() {
        ResponseEntity<GlobalExceptionHandler.ApiError> resp =
                handler.generic(new RuntimeException("boom"), req);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
