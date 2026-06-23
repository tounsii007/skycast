package com.skycast.api.controller;

import com.skycast.api.ApiPaths;
import com.skycast.api.config.StandardErrorResponses;
import com.skycast.api.service.UpstreamProxyService;
import com.skycast.api.service.UpstreamProxyService.Host;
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
 * Same-shape provider passthrough so the clients route ALL weather/geocode-provider access
 * through this backend instead of calling a provider directly. Each endpoint mirrors one
 * keyless upstream; the inbound query string is forwarded untouched and the raw upstream JSON
 * is returned verbatim. Open-Meteo lives under {@code /om/*}, the other keyless providers under
 * {@code /ext/*}. The web app points its base URLs here when SKYCAST_BACKEND_ORIGIN is set
 * (web/src/app/api/_upstream.ts + _metno.ts); mobile points its data layer here too.
 */
@RestController
@RequestMapping(ApiPaths.API_V1)
@RequiredArgsConstructor
@StandardErrorResponses
@Tag(name = "Upstream proxy", description = "Keyless provider passthrough; the clients' weather/geocode data path")
public class UpstreamProxyController {

    private final UpstreamProxyService proxy;

    // ── Open-Meteo family ──────────────────────────────────────────────────────
    @GetMapping("/om/forecast")
    @Operation(summary = "Open-Meteo forecast passthrough")
    public ResponseEntity<String> forecast(HttpServletRequest request) {
        return json(proxy.fetch(Host.FORECAST, request.getQueryString()));
    }

    @GetMapping("/om/air-quality")
    @Operation(summary = "Open-Meteo air-quality passthrough")
    public ResponseEntity<String> airQuality(HttpServletRequest request) {
        return json(proxy.fetch(Host.AIR_QUALITY, request.getQueryString()));
    }

    @GetMapping("/om/marine")
    @Operation(summary = "Open-Meteo marine passthrough")
    public ResponseEntity<String> marine(HttpServletRequest request) {
        return json(proxy.fetch(Host.MARINE, request.getQueryString()));
    }

    @GetMapping("/om/archive")
    @Operation(summary = "Open-Meteo ERA5 archive passthrough")
    public ResponseEntity<String> archive(HttpServletRequest request) {
        return json(proxy.fetch(Host.ARCHIVE, request.getQueryString()));
    }

    @GetMapping("/om/ensemble")
    @Operation(summary = "Open-Meteo ensemble passthrough")
    public ResponseEntity<String> ensemble(HttpServletRequest request) {
        return json(proxy.fetch(Host.ENSEMBLE, request.getQueryString()));
    }

    @GetMapping("/om/geocoding")
    @Operation(summary = "Open-Meteo geocoding passthrough")
    public ResponseEntity<String> geocoding(HttpServletRequest request) {
        return json(proxy.fetch(Host.GEOCODING, request.getQueryString()));
    }

    // ── Other keyless providers ────────────────────────────────────────────────
    @GetMapping("/ext/met-no")
    @Operation(summary = "MET Norway locationforecast passthrough (fallback provider)")
    public ResponseEntity<String> metNo(HttpServletRequest request) {
        return json(proxy.fetch(Host.MET_NO, request.getQueryString()));
    }

    @GetMapping("/ext/radar")
    @Operation(summary = "RainViewer weather-maps passthrough (radar tile index)")
    public ResponseEntity<String> radar(HttpServletRequest request) {
        return json(proxy.fetch(Host.RAINVIEWER, request.getQueryString()));
    }

    @GetMapping("/ext/revgeo")
    @Operation(summary = "BigDataCloud reverse-geocode passthrough")
    public ResponseEntity<String> revgeo(HttpServletRequest request) {
        return json(proxy.fetch(Host.REVGEO, request.getQueryString()));
    }

    /** Re-wrap the upstream response with a JSON content type + a short shared cache. */
    private static ResponseEntity<String> json(ResponseEntity<String> upstream) {
        return ResponseEntity.status(upstream.getStatusCode())
                .contentType(MediaType.APPLICATION_JSON)
                .header("Cache-Control", "public, max-age=60, s-maxage=60")
                .body(upstream.getBody());
    }
}
