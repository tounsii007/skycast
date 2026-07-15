package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** An admin1 region reference {slug, name}. Mirrors regionsOf() entries. */
@Schema(description = "An admin1 region (slug + display name).")
public record RegionRefDto(String slug, String name) {}
