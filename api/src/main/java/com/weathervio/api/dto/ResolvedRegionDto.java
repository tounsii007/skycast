package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A resolved /weather/&lt;country&gt;/&lt;region&gt; hub. Mirrors the Next.js
 * {@code ResolvedRegion} ({countryCode, countrySlug, regionSlug, regionName}).
 */
@Schema(description = "A resolved admin1 region hub.")
public record ResolvedRegionDto(String countryCode, String countrySlug, String regionSlug, String regionName) {}
