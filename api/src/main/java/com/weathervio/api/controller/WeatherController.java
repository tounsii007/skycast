package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.dto.WeatherAlert;
import com.weathervio.api.service.AirQualityService;
import com.weathervio.api.service.AlertService;
import com.weathervio.api.service.ForecastService;
import com.weathervio.api.service.GeoUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Pattern;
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
@Tag(name = "Weather", description = "Forecast, air quality and severe-weather alerts for a coordinate")
public class WeatherController {

    private final ForecastService forecastService;
    private final AirQualityService airQualityService;
    private final AlertService alertService;

    @GetMapping("/forecast")
    @Operation(summary = "Aggregated 15-day forecast",
            description = "Open-Meteo high-res model enriched with a MET Norway cross-model consensus, dew point and daylight hours.")
    public ForecastResponse forecast(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                     @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon,
                                     @RequestParam(required = false)
                                     @Pattern(regexp = "[A-Za-z0-9/_+-]{1,64}", message = "invalid IANA timezone")
                                     String tz) {
        // tz pins hourly/daily labels + timezone to the place's DST-aware zone (the client forwards
        // the geo-DB zone); null/blank or a non-IANA value falls back to the upstream auto detection.
        return forecastService.forecast(GeoUtil.snap(lat), GeoUtil.snap(lon), tz);
    }

    @GetMapping("/air-quality")
    @Operation(summary = "Air quality, pollutants & pollen", description = "US AQI with a 24-hour forecast and pollen breakdown.")
    public AirQuality airQuality(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                 @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return airQualityService.airQuality(GeoUtil.snap(lat), GeoUtil.snap(lon));
    }

    @GetMapping("/alerts")
    @Operation(summary = "Severe-weather alerts", description = "Derived warnings: storms, flood, wind, heat, cold, UV, air quality.")
    public List<WeatherAlert> alerts(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                     @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return alertService.alerts(GeoUtil.snap(lat), GeoUtil.snap(lon));
    }
}
