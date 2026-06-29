package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "A derived severe-weather alert.")
public record WeatherAlert(
        String id,
        String severity, // advisory | watch | warning
        String icon,
        String title,
        String detail
) {}
