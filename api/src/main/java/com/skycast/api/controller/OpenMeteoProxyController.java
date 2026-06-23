package com.skycast.api.controller;

import com.skycast.api.ApiPaths;
import com.skycast.api.config.StandardErrorResponses;
import com.skycast.api.service.OpenMeteoProxyService;
import com.skycast.api.service.OpenMeteoProxyService.Host;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Same-shape Open-Meteo passthrough so the web app routes ALL weather-provider access
 * through this backend instead of calling Open-Meteo directly. Each endpoint mirrors one
 * keyless Open-Meteo host; the inbound query string is forwarded untouched and the raw
 * upstream JSON is returned verbatim. The web app points its `OM` base URLs here when
 * SKYCAST_BACKEND_ORIGIN is configured (web/src/app/api/_upstream.ts).
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/om")
@RequiredArgsConstructor
@StandardErrorResponses
@Tag(name = "Open-Meteo proxy", description = "Keyless Open-Meteo passthrough; the web app's weather data path")
public class OpenMeteoProxyController {

    private final OpenMeteoProxyService proxy;

    @GetMapping("/forecast")
    @Operation(summary = "Forecast passthrough", description = "Proxies api.open-meteo.com/v1/forecast verbatim.")
    public ResponseEntity<String> forecast(HttpServletRequest request) {
        return json(proxy.fetch(Host.FORECAST, request.getQueryString()));
    }

    @GetMapping("/air-quality")
    @Operation(summary = "Air-quality passthrough", description = "Proxies air-quality-api.open-meteo.com/v1/air-quality verbatim.")
    public ResponseEntity<String> airQuality(HttpServletRequest request) {
        return json(proxy.fetch(Host.AIR_QUALITY, request.getQueryString()));
    }

    @GetMapping("/marine")
    @Operation(summary = "Marine passthrough", description = "Proxies marine-api.open-meteo.com/v1/marine verbatim.")
    public ResponseEntity<String> marine(HttpServletRequest request) {
        return json(proxy.fetch(Host.MARINE, request.getQueryString()));
    }

    @GetMapping("/archive")
    @Operation(summary = "ERA5 archive passthrough", description = "Proxies archive-api.open-meteo.com/v1/archive verbatim.")
    public ResponseEntity<String> archive(HttpServletRequest request) {
        return json(proxy.fetch(Host.ARCHIVE, request.getQueryString()));
    }

    @GetMapping("/ensemble")
    @Operation(summary = "Ensemble passthrough", description = "Proxies ensemble-api.open-meteo.com/v1/ensemble verbatim.")
    public ResponseEntity<String> ensemble(HttpServletRequest request) {
        return json(proxy.fetch(Host.ENSEMBLE, request.getQueryString()));
    }

    @GetMapping("/geocoding")
    @Operation(summary = "Geocoding passthrough", description = "Proxies geocoding-api.open-meteo.com/v1/search verbatim.")
    public ResponseEntity<String> geocoding(HttpServletRequest request) {
        return json(proxy.fetch(Host.GEOCODING, request.getQueryString()));
    }

    /** Re-wrap the upstream response with a JSON content type + a short shared cache. */
    private static ResponseEntity<String> json(ResponseEntity<String> upstream) {
        return ResponseEntity.status(upstream.getStatusCode())
                .contentType(MediaType.APPLICATION_JSON)
                .header("Cache-Control", "public, max-age=60, s-maxage=60")
                .body(upstream.getBody());
    }
}
