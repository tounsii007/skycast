package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A canonical city path split into its two URL segments {country, city} — the shape Next.js
 * {@code generateStaticParams} wants ({@code {slug: [country, city]}}). Mirrors topCityParams.
 */
@Schema(description = "A canonical city path as {country, city} slug segments.")
public record CityParam(String country, String city) {}
