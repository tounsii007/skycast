package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.Map;

@Schema(description = "Air quality, pollutants and pollen for a location.")
public record AirQuality(
        String time,
        double aqi,
        String category,
        double pm25,
        double pm10,
        double ozone,
        double no2,
        double so2,
        double co,
        double dust,
        Map<String, Double> pollen,
        List<Double> aqiForecast
) {}
