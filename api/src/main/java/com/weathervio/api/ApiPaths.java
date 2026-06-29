package com.weathervio.api;

/**
 * Single source of truth for the public API base path / version. Referenced from every
 * controller and the CORS mapping so a version bump (or a future {@code /api/v2}) is one
 * edit instead of a literal duplicated across files that can silently drift.
 */
public final class ApiPaths {
    private ApiPaths() {}

    /** Current stable surface. */
    public static final String API_V1 = "/api/v1";
}
