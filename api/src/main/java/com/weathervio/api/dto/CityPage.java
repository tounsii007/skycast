package com.weathervio.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * One keyset page of indexable city paths plus the cursor for the following page ({@code next}
 * is null when the stream is exhausted). Mirrors indexableCityPathsAfter's return shape.
 */
@Schema(description = "A page of city paths + the cursor for the next page (null when exhausted).")
@JsonInclude(JsonInclude.Include.NON_NULL)
public record CityPage(List<String> paths, CityCursor next) {}
