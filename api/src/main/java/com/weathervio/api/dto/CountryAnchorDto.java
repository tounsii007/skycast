package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** A per-country label anchor for the map (from the country_anchors materialized view). */
@Schema(description = "A per-country map label anchor.")
public record CountryAnchorDto(String cc, double lat, double lon, long pop) {}
