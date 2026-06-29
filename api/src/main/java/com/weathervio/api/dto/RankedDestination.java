package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "A travel destination scored by today's live weather.")
public record RankedDestination(
        String name,
        String country,
        String countryCode,
        double lat,
        double lon,
        double temperature,
        double tempMax,
        double tempMin,
        int weatherCode,
        boolean isDay,
        int precipProbMax,
        double windSpeed,
        int score,
        String scoreLabel,
        String blurb
) {}
