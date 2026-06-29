package com.weathervio.api.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import io.swagger.v3.oas.annotations.media.Schema;

/** Destination category for {@code /explore}. Bound case-insensitively from the query string. */
@Schema(description = "Destination category to rank.", allowableValues = {"cities", "beaches", "ski"})
public enum ExploreCategory {
    CITIES, BEACHES, SKI;

    /** Lenient binding so {@code ?category=Beaches} and {@code ?category=beaches} both resolve. */
    @JsonCreator
    public static ExploreCategory from(String raw) {
        if (raw == null || raw.isBlank()) return CITIES;
        try {
            return ExploreCategory.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("category must be one of: cities, beaches, ski");
        }
    }
}
