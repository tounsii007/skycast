package com.skycast.api.controller;

import com.skycast.api.dto.AirQuality;
import com.skycast.api.dto.ForecastResponse;
import com.skycast.api.dto.WeatherAlert;
import com.skycast.api.service.AirQualityService;
import com.skycast.api.service.AlertService;
import com.skycast.api.service.ForecastService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Validated
@Tag(name = "Weather", description = "Forecast, air quality and severe-weather alerts for a coordinate")
public class WeatherController {

    private final ForecastService forecastService;
    private final AirQualityService airQualityService;
    private final AlertService alertService;

    @GetMapping("/forecast")
    @Operation(summary = "Aggregated 15-day forecast",
            description = "Open-Meteo high-res model enriched with a MET Norway cross-model consensus, dew point and daylight hours.")
    public ForecastResponse forecast(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                     @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return forecastService.forecast(lat, lon);
    }

    @GetMapping("/air-quality")
    @Operation(summary = "Air quality, pollutants & pollen", description = "US AQI with a 24-hour forecast and pollen breakdown.")
    public AirQuality airQuality(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                 @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return airQualityService.airQuality(lat, lon);
    }

    @GetMapping("/alerts")
    @Operation(summary = "Severe-weather alerts", description = "Derived warnings: storms, flood, wind, heat, cold, UV, air quality.")
    public List<WeatherAlert> alerts(@RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
                                     @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return alertService.alerts(lat, lon);
    }
}
