package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** A resolved location from the geocoder. */
@Schema(description = "A resolved location (city, town or village).")
public record GeoPlace(
        long id,
        String name,
        double latitude,
        double longitude,
        String country,
        String countryCode,
        String admin1,
        String timezone,
        Long population,
        String featureCode
) {}
