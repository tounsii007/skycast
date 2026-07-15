package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A loosely-resolved place for the best-time-to-visit vertical: a COUNTRY (represented by its
 * largest city's coordinates) OR a city. Mirrors the Next.js {@code ResolvedPlace}
 * ({lat, lon, name, countryCode, isCountry, slug, pop}). Country-first so "spain" is the nation,
 * not a same-named hamlet; a country's {@code pop} is Number.MAX_SAFE_INTEGER so it always passes
 * the noindex gate.
 */
@Schema(description = "A loosely-resolved place (country-first, else city).")
public record ResolvedPlaceDto(
        double lat,
        double lon,
        String name,
        String countryCode,
        boolean isCountry,
        String slug,
        long pop
) {}
