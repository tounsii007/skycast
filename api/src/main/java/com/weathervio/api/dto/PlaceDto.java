package com.weathervio.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A place row from the SEO `places` table, shaped to mirror the Next.js {@code City}
 * interface EXACTLY ({name, countryCode, lat, lon, pop, region}) so the JSON maps 1:1
 * onto the front-end type with no adapter. {@code region} is the admin1 region slug
 * (nullable); {@code shadowed} marks a non-primary same-(country,slug) place — the
 * front-end {@code cityPath()} uses it to decide the 2- vs 3-level canonical URL.
 */
@Schema(description = "A place (city/town/village) from the SEO dataset.")
@JsonInclude(JsonInclude.Include.NON_NULL)
public record PlaceDto(
        String name,
        String countryCode,
        double lat,
        double lon,
        long pop,
        String region,
        // Canonical URL slug from the DB (e.g. München → "munich", a curated exonym — NOT
        // slugify(name)="munchen"). The front-end builds /weather/<country>/<slug> from THIS,
        // never by re-slugifying the name, so major-city URLs stay exact.
        String slug,
        Boolean shadowed
) {}
