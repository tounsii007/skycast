package com.weathervio.api.config;

import com.weathervio.api.exception.GlobalExceptionHandler.ApiError;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Documents the shared error contract for every {@code /api/v1} operation so Swagger UI / the
 * OpenAPI doc show the non-200 bodies — previously only the 200 schema was visible. Every handler in
 * {@code GlobalExceptionHandler} (and the {@code RateLimitFilter} 429) returns the same
 * {@link ApiError} JSON, so one meta-annotation covers them all. Apply it at the controller class
 * level; it propagates to every method.
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@ApiResponses({
        @ApiResponse(responseCode = "400", description = "Invalid request parameter (out-of-range, blank or wrong type)",
                content = @Content(schema = @Schema(implementation = ApiError.class))),
        @ApiResponse(responseCode = "429", description = "Per-IP rate limit exceeded — see the Retry-After header",
                content = @Content(schema = @Schema(implementation = ApiError.class))),
        @ApiResponse(responseCode = "502", description = "Upstream weather provider returned an unusable response",
                content = @Content(schema = @Schema(implementation = ApiError.class))),
        @ApiResponse(responseCode = "503", description = "Provider temporarily unavailable (circuit breaker open) — retry later",
                content = @Content(schema = @Schema(implementation = ApiError.class))),
        @ApiResponse(responseCode = "500", description = "Unexpected server error",
                content = @Content(schema = @Schema(implementation = ApiError.class)))
})
public @interface StandardErrorResponses {
}
