package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.service.UpstreamProxyService;
import com.weathervio.api.service.UpstreamProxyService.Host;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
    @Operation(summary = "Open-Meteo forecast passthrough (short-TTL cached — de-dupes bursty renders)")
    public ResponseEntity<String> forecast(HttpServletRequest request) {
        return json(proxy.fetchForecastPass(request.getQueryString()));
    }

    @GetMapping("/om/air-quality")
    @Operation(summary = "Open-Meteo air-quality passthrough (short-TTL cached — pollen source)")
    public ResponseEntity<String> airQuality(HttpServletRequest request) {
        return json(proxy.fetchAirPass(request.getQueryString()));
    }

    @GetMapping("/om/marine")
    @Operation(summary = "Open-Meteo marine passthrough (short-TTL cached — de-dupes beach/surf renders)")
    public ResponseEntity<String> marine(HttpServletRequest request) {
        return json(proxy.fetchMarine(request.getQueryString()));
    }

    @GetMapping("/om/archive")
    @Operation(summary = "Open-Meteo ERA5 archive passthrough (cached — immutable climatology)")
    public ResponseEntity<String> archive(HttpServletRequest request) {
        return json(proxy.fetchArchive(request.getQueryString()));
    }

    @GetMapping("/om/ensemble")
    @Operation(summary = "Open-Meteo ensemble passthrough (multi-hour cached + concurrency-capped)")
    public ResponseEntity<String> ensemble(HttpServletRequest request) {
        return json(proxy.fetchEnsemble(request.getQueryString()));
    }

    @GetMapping("/om/flood")
    @Operation(summary = "Open-Meteo flood/GloFAS passthrough (multi-hour cached + concurrency-capped)")
    public ResponseEntity<String> flood(HttpServletRequest request) {
        return json(proxy.fetchFlood(request.getQueryString()));
    }

    @GetMapping("/om/climate")
    @Operation(summary = "Open-Meteo CMIP6 climate-projection passthrough (long-TTL cached)")
    public ResponseEntity<String> climate(HttpServletRequest request) {
        return json(proxy.fetchClimate(request.getQueryString()));
    }

    @GetMapping("/om/satellite")
    @Operation(summary = "Open-Meteo satellite archive passthrough (short-TTL cached)")
    public ResponseEntity<String> satellite(HttpServletRequest request) {
        return json(proxy.fetchSatellite(request.getQueryString()));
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

    @GetMapping("/ext/revgeo")
    @Operation(summary = "BigDataCloud reverse-geocode passthrough")
    public ResponseEntity<String> revgeo(HttpServletRequest request) {
        return json(proxy.fetch(Host.REVGEO, request.getQueryString()));
    }

    @GetMapping("/ext/atlas")
    @Operation(summary = "world-atlas country geometry passthrough (jsDelivr)")
    public ResponseEntity<String> atlas() {
        return json(proxy.fetch(Host.ATLAS, null));
    }

    @GetMapping("/ext/meteoalarm/{slug}")
    @Operation(summary = "MeteoAlarm legacy ATOM feed passthrough (severe-weather alerts)")
    public ResponseEntity<String> meteoalarm(@PathVariable String slug) {
        return json(proxy.fetchMeteoalarm(slug));
    }

    @GetMapping("/ext/data")
    @Operation(summary = "Allow-listed JSON passthrough (IP-geo providers + national warning feeds)",
            description = "Forwards a full external URL from a strict host allow-list and returns it "
                    + "verbatim, so the web/mobile clients never call those providers directly.")
    public ResponseEntity<String> extData(@RequestParam String url) {
        return json(proxy.fetchExtJson(url));
    }

    @GetMapping("/tiles")
    @Operation(summary = "Map tile stream (allow-listed basemap/flag hosts only)")
    public ResponseEntity<byte[]> tiles(@RequestParam String url) {
        ResponseEntity<byte[]> upstream = proxy.fetchTile(url);
        MediaType ct = upstream.getHeaders().getContentType();
        return ResponseEntity.status(upstream.getStatusCode())
                .contentType(ct != null ? ct : MediaType.APPLICATION_OCTET_STREAM)
                .header("Cache-Control", upstream.getStatusCode().is2xxSuccessful()
                        ? "public, max-age=86400, s-maxage=86400, immutable" : NO_STORE)
                .body(upstream.getBody());
    }

    /** Only a SUCCESS may be cached downstream (21.09.2026). Both helpers used to stamp every status
     *  public — a tile 404 as immutable for a day, an upstream 429/5xx for 60 s — so any shared cache
     *  or fetch cache in front pinned the failure instead of asking again. */
    private static final String NO_STORE = "no-store";
    private static final List<String> PROVIDER_HEADERS = List.of(
            "Retry-After", "X-Retryable", "X-Circuit-Open", "X-Upstream-Failure", "X-Upstream-Status");

    /** Re-wrap the upstream response, FORWARDING its content type (JSON for most, ATOM/XML for
     *  meteoalarm) so XML feeds are not mislabelled as JSON; short shared cache. */
    private static ResponseEntity<String> json(ResponseEntity<String> upstream) {
        MediaType ct = upstream.getHeaders().getContentType();
        var response = ResponseEntity.status(upstream.getStatusCode())
                .contentType(ct != null ? ct : MediaType.APPLICATION_JSON)
                .header("Cache-Control", upstream.getStatusCode().is2xxSuccessful()
                        ? "public, max-age=60, s-maxage=60" : NO_STORE);
        for (String header : PROVIDER_HEADERS) {
            String value = upstream.getHeaders().getFirst(header);
            if (value != null) response.header(header, value);
        }
        return response.body(upstream.getBody());
    }
}
