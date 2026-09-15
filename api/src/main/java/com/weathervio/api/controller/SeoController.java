package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.CityCursor;
import com.weathervio.api.dto.CityPage;
import com.weathervio.api.dto.CityParam;
import com.weathervio.api.dto.CountryAnchorDto;
import com.weathervio.api.dto.CountryCoverageDto;
import com.weathervio.api.dto.CountryDetailDto;
import com.weathervio.api.dto.PlaceDto;
import com.weathervio.api.dto.RegionRefDto;
import com.weathervio.api.dto.ResolvedPlaceDto;
import com.weathervio.api.dto.ResolvedRegionDto;
import com.weathervio.api.service.SeoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * SEO/places read API — the Java home of the queries the Next.js SEO surface used to run
 * against a ~2.3 GB in-memory set ({@code lib/seo/locations.ts}) or via node-postgres
 * ({@code lib/db/seo.ts}). The front-end now calls these endpoints; the responses mirror the
 * TS {@code City} shape 1:1. Iteration 1: city resolution + population rankings.
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/places")
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "SEO Places", description = "City resolution, rankings and hub data from the SEO place set")
public class SeoController {

    private final SeoService seo;

    // A URL path segment: lowercase slug (letters/digits/dash) — the shape the resolver emits.
    private static final String SLUG = "[a-z0-9-]{1,80}";

    @GetMapping("/resolve")
    @Operation(summary = "Resolve path segments to a place",
            description = "1 segment = bare city slug (most-populous worldwide, exonym fallback); "
                    + "2 = country/city; 3 = country/region/city. 404 when nothing resolves.")
    public ResponseEntity<PlaceDto> resolve(
            @RequestParam
            @NotEmpty
            @Size(max = 3, message = "at most 3 segments")
            List<@Pattern(regexp = SLUG, message = "segment must be a slug") String> segments) {
        return seo.resolveCity(segments)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/country-code")
    @Operation(summary = "Country slug → ISO-3166 alpha-2 code",
            description = "Resolves a country URL slug (canonical or alias, e.g. 'usa') to its ISO code.")
    public ResponseEntity<CountryCode> countryCode(
            @RequestParam @Pattern(regexp = SLUG, message = "slug must be a slug") String slug) {
        return seo.countryCodeForSlug(slug)
                .map(code -> ResponseEntity.ok(new CountryCode(code)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/top-world")
    @Operation(summary = "Top-N most populous places worldwide")
    public List<PlaceDto> topWorld(@RequestParam @Min(1) @Max(50000) int n) {
        return seo.topWorldCities(n);
    }

    @GetMapping("/top")
    @Operation(summary = "Top-N most populous places of a country")
    public List<PlaceDto> topOfCountry(
            @RequestParam @Pattern(regexp = "[A-Za-z]{2}", message = "country must be an ISO-2 code") String country,
            @RequestParam @Min(1) @Max(50000) int n) {
        return seo.topCitiesOf(country.toUpperCase(), n);
    }

    @GetMapping("/top-europe")
    @Operation(summary = "Top-N most populous European places")
    public List<PlaceDto> topEurope(@RequestParam @Min(1) @Max(10000) int n) {
        return seo.topEuropeCities(n);
    }

    // ── Countries / regions / hubs ───────────────────────────────────────────────

    @GetMapping("/resolve-place")
    @Operation(summary = "Loosely resolve a place slug (country-first, else city)",
            description = "For /best-time-to-visit: a country slug → the nation (largest city's coords); "
                    + "else a city or its exonym. 404 when nothing resolves.")
    public ResponseEntity<ResolvedPlaceDto> resolvePlace(
            @RequestParam @Pattern(regexp = SLUG, message = "slug must be a slug") String slug) {
        return seo.resolvePlaceLoose(slug)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/region")
    @Operation(summary = "Resolve a country/region hub",
            description = "2 segments (country, admin1 region with ≥1 place). 404 otherwise.")
    public ResponseEntity<ResolvedRegionDto> region(
            @RequestParam @NotEmpty @Size(max = 2, message = "exactly 2 segments")
            List<@Pattern(regexp = SLUG, message = "segment must be a slug") String> segments) {
        return seo.resolveRegion(segments)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/regions")
    @Operation(summary = "Admin1 regions of a country that have ≥1 place (name-sorted, top-N)")
    public List<RegionRefDto> regions(
            @RequestParam @Pattern(regexp = ISO2, message = "country must be an ISO-2 code") String country,
            @RequestParam(defaultValue = "24") @Min(1) @Max(1000) int n) {
        return seo.regionsOf(country.toUpperCase(), n);
    }

    @GetMapping("/region-name")
    @Operation(summary = "English admin1 display name for a region slug")
    public NamedValue regionName(
            @RequestParam @Pattern(regexp = ISO2, message = "country must be an ISO-2 code") String country,
            @RequestParam @Pattern(regexp = SLUG, message = "region must be a slug") String region) {
        return new NamedValue(seo.regionDisplayName(country.toUpperCase(), region));
    }

    @GetMapping("/in-region")
    @Operation(summary = "Top-N most populous places of an admin1 region")
    public List<PlaceDto> inRegion(
            @RequestParam @Pattern(regexp = ISO2, message = "country must be an ISO-2 code") String country,
            @RequestParam @Pattern(regexp = SLUG, message = "region must be a slug") String region,
            @RequestParam @Min(1) @Max(10000) int n) {
        return seo.citiesInRegion(country.toUpperCase(), region, n);
    }

    @GetMapping("/countries")
    @Operation(summary = "Every country as {slug,name,cc,lat,lon}, name-sorted")
    public List<CountryDetailDto> countries() {
        return seo.allCountriesDetailed();
    }

    @GetMapping("/country-slugs")
    @Operation(summary = "Distinct canonical country slugs that have ≥1 place")
    public List<String> countrySlugs() {
        return seo.allCountrySlugs();
    }

    @GetMapping("/city-counts")
    @Operation(summary = "Distinct-place count per country (ISO-2 → count), whole set")
    public Map<String, Integer> cityCounts() {
        return seo.cityCounts();
    }

    @GetMapping("/city-count")
    @Operation(summary = "Distinct-place count for one country")
    public CountValue cityCount(
            @RequestParam @Pattern(regexp = ISO2, message = "country must be an ISO-2 code") String country) {
        return new CountValue(seo.cityCountOf(country.toUpperCase()));
    }

    // ── Geo proximity (internal linking) ─────────────────────────────────────────

    @GetMapping("/nearby")
    @Operation(summary = "Nearest OTHER places to a coordinate (excluding a name), for internal links")
    public List<PlaceDto> nearby(
            @RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
            @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon,
            @RequestParam(required = false) @Size(max = 120) String name,
            @RequestParam @Min(1) @Max(100) int n,
            // Optional inhabitants floor. Without it the nearest rows around a big city are its own
            // quarters (population 0), which every internal-link caller then discards as noindex —
            // Florence returned 100 neighbours and not one linkable town. Default 0 keeps the old
            // behaviour for callers that want raw proximity.
            @RequestParam(required = false, defaultValue = "0") @Min(0) @Max(10_000_000) int minPop) {
        return seo.nearbyCities(lat, lon, name, n, minPop);
    }

    @GetMapping("/nearest")
    @Operation(summary = "The single nearest place to a coordinate")
    public ResponseEntity<PlaceDto> nearest(
            @RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
            @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return seo.nearestCityToCoord(lat, lon)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/nearest-named")
    @Operation(summary = "Nearest real town/city (pop ≥ 1000, admin1-tagged) to a coordinate")
    public ResponseEntity<PlaceDto> nearestNamed(
            @RequestParam @DecimalMin("-90") @DecimalMax("90") double lat,
            @RequestParam @DecimalMin("-180") @DecimalMax("180") double lon) {
        return seo.nearestNamedPlace(lat, lon)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ── Sitemap path generators ──────────────────────────────────────────────────

    @GetMapping("/region-paths")
    @Operation(summary = "Every region-hub path /weather/<country>/<region> with ≥1 place")
    public List<String> regionPaths() {
        return seo.allRegionPaths();
    }

    @GetMapping("/region-hub-paths")
    @Operation(summary = "INDEXABLE region-hub paths /weather/<country>/<region> with >= minCities "
            + "places, excluding region slugs that collide with a city slug (city resolves first)")
    public List<String> regionHubPaths(@RequestParam @Min(1) @Max(10_000) int minCities) {
        return seo.regionHubPaths(minCities);
    }

    @GetMapping("/top-paths")
    @Operation(summary = "Top-N canonical city paths by population")
    public List<String> topPaths(@RequestParam @Min(1) @Max(2_000_000) int n) {
        return seo.topCityPaths(n);
    }

    @GetMapping("/top-params")
    @Operation(summary = "Top-N canonical city paths as {country, city} segments (generateStaticParams)")
    public List<CityParam> topParams(@RequestParam @Min(1) @Max(2_000_000) int n) {
        return seo.topCityParams(n);
    }

    @GetMapping("/paths-above-pop")
    @Operation(summary = "Up to `cap` canonical city paths, pop-desc, all with population >= minPop"
            + " (strict=true drops the admin-seat exemption, for the micro-niche sitemap floor)")
    public List<String> pathsAbovePop(
            @RequestParam @Min(0) long minPop,
            @RequestParam @Min(1) @Max(2_000_000) int cap,
            @RequestParam(defaultValue = "false") boolean strict) {
        return seo.cityPathsAbovePop(minPop, cap, strict);
    }

    @GetMapping("/shadowed-paths")
    @Operation(summary = "Region-qualified 3-level paths for shadowed same-name twins (population >= minPop)")
    public List<String> shadowedPaths(@RequestParam(defaultValue = "10000") long minPop) {
        return seo.shadowedCityPaths(minPop);
    }

    @GetMapping("/sitemap/count")
    @Operation(summary = "Count of distinct indexable city pages (population >= floor), and that floor")
    public SitemapCount sitemapCount() {
        return new SitemapCount(seo.indexableCityPathCount(), seo.sitemapMinPop());
    }

    @GetMapping("/sitemap/chunk-count")
    @Operation(summary = "Number of city sitemap chunks of `chunkSize`")
    public CountValue sitemapChunkCount(@RequestParam @Min(1) @Max(1_000_000) int chunkSize) {
        return new CountValue(seo.cityChunkCount(chunkSize));
    }

    @GetMapping("/sitemap/boundaries")
    @Operation(summary = "Keyset start cursors for each city sitemap chunk of `chunkSize`")
    public List<CityCursor> sitemapBoundaries(@RequestParam @Min(1) @Max(1_000_000) int chunkSize) {
        return seo.cityChunkBoundaries(chunkSize);
    }

    @GetMapping("/sitemap/paths")
    @Operation(summary = "Keyset page of indexable city paths after a cursor (omit cursor for page 1)")
    public CityPage sitemapPaths(
            @RequestParam @Min(1) @Max(100_000) int limit,
            @RequestParam(required = false) Long cursorPop,
            @RequestParam(required = false) Long cursorId) {
        CityCursor cursor = (cursorPop != null && cursorId != null) ? new CityCursor(cursorPop, cursorId) : null;
        return seo.indexableCityPathsAfter(cursor, limit);
    }

    // ── Map selection ────────────────────────────────────────────────────────────

    @GetMapping("/in-view")
    @Operation(summary = "Top-`cap` places in a bbox above a population floor (map pills)",
            description = "Antimeridian-aware (e < w straddles ±180°). `minPop` is the caller's popFloor(zoom).")
    public List<PlaceDto> inView(
            @RequestParam @DecimalMin("-90") @DecimalMax("90") double s,
            @RequestParam @DecimalMin("-90") @DecimalMax("90") double n,
            @RequestParam @DecimalMin("-180") @DecimalMax("180") double w,
            @RequestParam @DecimalMin("-180") @DecimalMax("180") double e,
            @RequestParam(defaultValue = "0") @Min(0) long minPop,
            @RequestParam @Min(1) @Max(20000) int cap) {
        return seo.placesInView(s, n, w, e, minPop, cap);
    }

    @GetMapping("/anchors")
    @Operation(summary = "Per-country map label anchors (population-weighted centroids)")
    public List<CountryAnchorDto> anchors() {
        return seo.countryAnchors();
    }

    @GetMapping("/primary-cities")
    @Operation(summary = "The most-populous place of every country (compare-pairs sitemap builder)")
    public List<PlaceDto> primaryCities() {
        return seo.primaryCityPerCountry();
    }

    // ── SEO inventory (dashboard denominator) ─────────────────────────────────────

    @GetMapping("/country-coverage")
    @Operation(summary = "Top-N countries by indexable city count + distinct-country total",
            description = "The SEO submission inventory's country breakdown: same population floor and "
                    + "non-shadowed rule as the sitemap, so the dashboard denominator matches what Google is served.")
    public CountryCoverage countryCoverage(
            @RequestParam(defaultValue = "1") @Min(1) long minPop,
            @RequestParam(defaultValue = "30") @Min(1) @Max(500) int limit) {
        return new CountryCoverage(seo.distinctIndexableCountries(minPop), seo.topCountryCoverage(minPop, limit));
    }

    // ISO-3166 alpha-2 (case-insensitive; upper-cased before use).
    private static final String ISO2 = "[A-Za-z]{2}";

    /** country-code response wrapper. */
    public record CountryCode(String code) {}

    /** {name} wrapper (region display name). */
    public record NamedValue(String name) {}

    /** {count} wrapper (int distinct-place / chunk count). */
    public record CountValue(int count) {}

    /** {count} wrapper (long indexable-path count). */
    public record LongValue(long count) {}

    /**
     * The city-sitemap count AND the population floor it was computed with. The web tier compares
     * {@code minPop} with its own page index floor and refuses to list city chunks when this one is
     * lower: from 07.09. to 15.09.2026 an api image that was never rebuilt kept the 2.000 floor
     * against the pages' 20.000, and the sitemap advertised ~61.000 noindex URLs. {@code count} keeps
     * its name and meaning, so a client that reads only it is unaffected.
     */
    public record SitemapCount(long count, long minPop) {}

    /** SEO inventory country breakdown: distinct-country total + the top-N by indexable count. */
    public record CountryCoverage(int total, List<CountryCoverageDto> top) {}
}
