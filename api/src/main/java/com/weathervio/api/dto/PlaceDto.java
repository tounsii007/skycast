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
        Boolean shadowed,
        // The place's IANA time zone from the DB (e.g. "Asia/Vladivostok"). Authoritative: the
        // MET Norway fallback carries no zone of its own and otherwise gets stamped with a
        // longitude-derived FIXED offset ("Etc/GMT-9"), which cannot express a half-hour zone
        // (Newfoundland) and ignores DST — so the local clock read up to 1.5 h wrong.
        String timezone,
        // GeoNames feature code (PPLC = national capital, PPLA/PPLA2/PPLA3 = seat of a first-,
        // second- or third-order administrative division, PPL = ordinary populated place, PPLX =
        // section of a city). Carried because an ADMINISTRATIVE SEAT is notable by definition: for
        // 12,048 of them GeoNames records no population at all, and gating indexability on
        // population alone therefore hid every one of those district capitals from search.
        String featureCode,
        // Region-hub breadcrumb info — set ONLY on the /resolve path (SeoService enriches the single
        // resolved country/city). Null on every list endpoint; @JsonInclude(NON_NULL) omits them
        // there, so the bulk JSON streams stay byte-identical. Lets the front-end render a
        // city → region-hub breadcrumb link (Home / Country / Region / City) with ZERO extra
        // round-trips — the data piggy-backs on the resolve call the page already makes.
        String regionName,          // admin1 display name, e.g. "Espírito Santo" (null if unknown)
        Boolean regionHubIndexable  // region has ≥ REGION_HUB_MIN_CITIES places AND no same-slug city
) {
    /** Copy of this place with the region-hub breadcrumb fields populated. */
    public PlaceDto withRegionHub(String regionName, Boolean regionHubIndexable) {
        return new PlaceDto(name, countryCode, lat, lon, pop, region, slug, shadowed, timezone,
                featureCode, regionName, regionHubIndexable);
    }
}
