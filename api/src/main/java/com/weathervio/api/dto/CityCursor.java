package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * A KEYSET cursor into the indexable-places ordering (population DESC, id ASC). Mirrors the
 * Next.js {@code CityCursor}; passed back to fetch the next sitemap page in O(limit) at any depth.
 */
@Schema(description = "Keyset cursor (population DESC, id ASC) for sitemap paging.")
public record CityCursor(long pop, long id) {}
