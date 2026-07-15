package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * One country's indexable-city count for the SEO submission inventory (the "denominator" the SEO
 * dashboard reports coverage on). Mirrors the Next.js {@code lib/seo/inventory} country breakdown:
 * {@code urls} = distinct non-shadowed places at or above the sitemap population floor.
 */
@Schema(description = "Indexable city count for one country (SEO inventory denominator).")
public record CountryCoverageDto(String cc, String slug, String name, long urls) {}
