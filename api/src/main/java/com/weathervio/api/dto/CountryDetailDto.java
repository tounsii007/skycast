package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A country as {slug, name, cc, lat, lon} — coords are the country's most-populous place.
 * Mirrors the Next.js {@code allCountriesDetailed()} shape 1:1 (for the /countries hub).
 */
@Schema(description = "A country with representative coordinates (its largest city).")
public record CountryDetailDto(String slug, String name, String cc, double lat, double lon) {}
