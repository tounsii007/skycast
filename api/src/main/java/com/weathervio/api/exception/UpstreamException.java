package com.weathervio.api.exception;

/**
 * Signals that an upstream weather provider returned an unusable response — a null
 * body, an Open-Meteo error payload ({@code {"error":true,...}}), or a body missing
 * the sections we require. Mapped to HTTP 502 (Bad Gateway) by {@link GlobalExceptionHandler},
 * distinguishing a provider-contract failure from a true 5xx ({@code RestClientException}).
 */
public class UpstreamException extends RuntimeException {

    public UpstreamException(String message) {
        super(message);
    }
}
