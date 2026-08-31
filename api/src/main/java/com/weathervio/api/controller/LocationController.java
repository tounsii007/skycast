package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.GeoPlace;
import com.weathervio.api.service.GeocodingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.API_V1)
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "Geocoding", description = "Worldwide place search — cities, towns and villages")
public class LocationController {

    private final GeocodingService geocodingService;

    @GetMapping("/geocode")
    @Operation(summary = "Search places worldwide", description = "Resolves a free-text query to coordinates, country and timezone.")
    public List<GeoPlace> geocode(
            @RequestParam
            @NotBlank
            @Size(max = 64, message = "query must be at most 64 characters")
            @Pattern(regexp = "[\\p{L}\\p{M} .,'\\-]{1,64}",
                    message = "query may contain only letters, spaces and . , ' -")
            String q,
            // Language for the returned place/region names. Optional and defaulted, so an older
            // caller that omits it keeps the previous English behaviour. Validated to an ISO-639
            // code (with an optional region) so arbitrary text can never reach the upstream query.
            @RequestParam(required = false, defaultValue = "en")
            @Pattern(regexp = "[a-z]{2}(-[A-Za-z]{2})?",
                    message = "lang must be an ISO-639 code, optionally with a region")
            String lang,
            // Trefferfenster. Optional und auf dem bisherigen Wert vorbelegt, ein aelterer
            // Aufrufer bekommt also unveraendert zehn Zeilen. Das Frontend fragt mehr an, weil es
            // anschliessend selbst nach Trefferguete und Naehe sortiert und dann zurueckschneidet -
            // bei zehn Zeilen fehlte der gesuchte Ort oft schon in der Antwort.
            @RequestParam(required = false, defaultValue = "10")
            @Min(value = 1, message = "count must be at least 1")
            @Max(value = 100, message = "count must be at most 100")
            int count) {
        return geocodingService.search(q, lang, count);
    }
}
