package com.weathervio.api.service;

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
import com.weathervio.api.persistence.PlaceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * SEO/places business layer over {@link PlaceRepository} — the Java home of the logic that
 * used to live in the Next.js in-memory {@code lib/seo/locations.ts} (the ~2.3 GB world-places
 * set) and its node-postgres twin {@code lib/db/seo.ts}. Semantics are preserved verbatim so
 * the migration changes WHERE the query runs, not WHAT it returns.
 */
@Service
@RequiredArgsConstructor
public class SeoService {

    private final PlaceRepository places;

    /** Geographic Europe (incl. transcontinental) — mirrors locations.ts / db/seo.ts EUROPE_CC. */
    private static final Set<String> EUROPE_CC = Set.of(
            "DE", "FR", "IT", "ES", "GB", "PL", "RO", "NL", "BE", "CZ", "GR", "PT", "SE", "HU", "AT",
            "CH", "BG", "DK", "FI", "SK", "NO", "IE", "HR", "RS", "LT", "SI", "LV", "EE", "IS", "LU",
            "MT", "CY", "UA", "BA", "AL", "MK", "ME", "MD", "BY", "RU", "TR", "XK");

    /** country slug → ISO code, or empty. */
    public Optional<String> countryCodeForSlug(String slug) {
        return places.countryCodeForSlug(slug);
    }

    /**
     * Resolve a /weather or /compare path's segments → a place. Mirrors db/seo.ts resolveCityDb:
     * 1 segment = bare slug (most-populous of that name worldwide, exonym fallback); 2 = country/city;
     * 3 = country/region/city (region disambiguates a same-name collision).
     */
    /** Region hubs are indexable at ≥ this many places — mirrors the front-end REGION_HUB_MIN_CITIES
     *  and the {@link com.weathervio.api.persistence.PlaceRepository#regionHubPaths} sitemap gate. */
    private static final int REGION_HUB_MIN_CITIES = 10;

    public Optional<PlaceDto> resolveCity(List<String> segments) {
        if (segments == null) return Optional.empty();
        return switch (segments.size()) {
            // 1 = bare slug (suggestion strips / loose verticals, ~16×/render): NOT enriched — those
            // callers only need the path, and the breadcrumb lives on the canonical country/city page.
            case 1 -> places.resolveBareSlug(segments.get(0));
            case 2 -> places.resolveCountryCity(segments.get(0), segments.get(1), null).map(this::withRegionHub);
            case 3 -> places.resolveCountryCity(segments.get(0), segments.get(2), segments.get(1)).map(this::withRegionHub);
            default -> Optional.empty();
        };
    }

    /** Enrich a resolved country/city with its region-hub breadcrumb info (display name +
     *  indexability) via one scalar query — only when the city carries an admin1 region slug. */
    private PlaceDto withRegionHub(PlaceDto p) {
        String region = p.region();
        if (region == null || region.isEmpty()) return p;
        var info = places.regionHubInfo(p.countryCode(), region, REGION_HUB_MIN_CITIES);
        return p.withRegionHub(info.name(), info.indexable());
    }

    /** Top-N most-populous places worldwide. */
    public List<PlaceDto> topWorldCities(int n) {
        return places.topWorldCities(n);
    }

    /** Top-N most-populous places of a country. */
    public List<PlaceDto> topCitiesOf(String countryCode, int n) {
        return places.topCitiesOf(countryCode, n);
    }

    /** Top-N most-populous European places (city-page "best weather in Europe" ranking).
     *  Mirrors topEuropeCities: filter the populous-world prefix to EUROPE_CC. */
    public List<PlaceDto> topEuropeCities(int n) {
        return places.topWorldCities(200).stream()
                .filter(p -> EUROPE_CC.contains(p.countryCode()))
                .limit(n)
                .toList();
    }

    // JS Number.MAX_SAFE_INTEGER — a country's pop, so it always clears the noindex gate.
    private static final long MAX_SAFE_INT = 9007199254740991L;

    /**
     * Resolve a loose place slug: a COUNTRY first (→ its largest city's coords + country name),
     * else a city (or its exonym). Mirrors locations.ts resolvePlaceLoose — country-first so
     * "spain" is the nation, not a same-named hamlet. The returned {@code slug} is the canonical
     * one (countries.slug for a country, the place's DB slug for a city).
     */
    public Optional<ResolvedPlaceDto> resolvePlaceLoose(String slug) {
        Optional<String> cc = places.countryCodeForSlug(slug);
        if (cc.isPresent()) {
            List<PlaceDto> top = places.topCitiesOf(cc.get(), 1);
            if (!top.isEmpty()) {
                PlaceDto t = top.get(0);
                String cslug = places.countrySlug(cc.get()).orElse(slug);
                return Optional.of(new ResolvedPlaceDto(
                        t.lat(), t.lon(), places.countryName(cc.get()), cc.get(), true, cslug, MAX_SAFE_INT));
            }
        }
        Optional<PlaceDto> city = places.resolveBareSlug(slug);
        if (city.isPresent()) {
            PlaceDto c = city.get();
            String cslug = (c.slug() != null && !c.slug().isEmpty()) ? c.slug() : slug;
            return Optional.of(new ResolvedPlaceDto(
                    c.lat(), c.lon(), c.name(), c.countryCode(), false, cslug, c.pop()));
        }
        return Optional.empty();
    }

    /**
     * Resolve a /weather/&lt;country&gt;/&lt;region&gt; hub (2 segments, 2nd is an admin1 region
     * that has places). Mirrors resolveRegion; the caller only reaches this after a real city of
     * that slug misses, so a city always wins.
     */
    public Optional<ResolvedRegionDto> resolveRegion(List<String> segments) {
        if (segments == null || segments.size() != 2) return Optional.empty();
        Optional<String> cc = places.countryCodeForSlug(segments.get(0));
        if (cc.isEmpty()) return Optional.empty();
        Optional<String> name = places.regionNameIfHasPlaces(cc.get(), segments.get(1));
        if (name.isEmpty()) return Optional.empty();
        String cslug = places.countrySlug(cc.get()).orElse(segments.get(0));
        String regionName = name.get().isEmpty() ? segments.get(1) : name.get();
        return Optional.of(new ResolvedRegionDto(cc.get(), cslug, segments.get(1), regionName));
    }

    // ── thin delegates (controller → service → repository) ───────────────────────
    public String countryName(String cc) { return places.countryName(cc); }

    public List<String> allCountrySlugs() { return places.allCountrySlugs(); }

    public List<CountryDetailDto> allCountriesDetailed() { return places.allCountriesDetailed(); }

    public Map<String, Integer> cityCounts() { return places.cityCountsAll(); }

    public int cityCountOf(String cc) { return places.cityCountOf(cc); }

    public List<RegionRefDto> regionsOf(String cc, int n) { return places.regionsOf(cc, n); }

    public List<PlaceDto> citiesInRegion(String cc, String regionSlug, int n) {
        return places.citiesInRegion(cc, regionSlug, n);
    }

    public String regionDisplayName(String cc, String regionSlug) {
        return places.regionDisplayName(cc, regionSlug);
    }

    public List<PlaceDto> nearbyCities(double lat, double lon, String excludeName, int n) {
        return places.nearbyCities(lat, lon, excludeName, n, 0);
    }

    /** Nearest places of at least {@code minPop} inhabitants — see PlaceRepository for why the
     *  floor belongs in SQL rather than in the caller's filter. */
    public List<PlaceDto> nearbyCities(double lat, double lon, String excludeName, int n, int minPop) {
        return places.nearbyCities(lat, lon, excludeName, n, minPop);
    }

    public Optional<PlaceDto> nearestCityToCoord(double lat, double lon) {
        return places.nearestCityToCoord(lat, lon);
    }

    public Optional<PlaceDto> nearestNamedPlace(double lat, double lon) {
        return places.nearestNamedPlace(lat, lon);
    }

    // ── Sitemap path generators ──────────────────────────────────────────────────
    // Env-configurable population floor (SITEMAP_MIN_POP → skycast.sitemap.min-pop, default 20000).
    // It may be raised for staged releases, but never lowered below the page-level index gate.
    // Applied identically across count / keyset page / chunk boundaries so chunks cannot disagree.
    //
    // 20000 IS THE SAME NUMBER AS PRIMARY_CITY_MIN_POP in web/src/lib/seo/place-format.ts, and it
    // has to stay that way. This service decides what the SITEMAP advertises; that module decides
    // what the PAGE says. Let the two drift and the sitemap offers Google URLs whose own metadata
    // reads noindex — the exact finding v1.25.51-58 spent four releases clearing out. It is the
    // same defect class as ADMIN_SEATS: one rule, written twice, in two languages.
    //
    // Raised from 2000 on 07.09.2026. Measured, not guessed. This service decides the size of the
    // `cities` sitemap category, and that category was counted in the SERVED sitemap on 07.09.2026:
    // 128,530 entries in 33 chunks, out of 407,350 URLs in 127 chunks site-wide. The new floor
    // leaves 67,273 entries in 17 chunks — 61,257 URLs fewer, 15% of the whole sitemap.
    //
    // Search Console over 06.08.-05.09.2026 — note that is ONE MONTH, the full life of the
    // property, even though the UI filter says "3 months": the whole English /weather/<c>/<city>
    // family earned 19 clicks at CTR 0.5% and average position 34.1, and exactly three of those
    // clicks sat on a non-seat place below 20,000 inhabitants.
    public static final long DEFAULT_SITEMAP_MIN_POP = 20_000;

    @Value("${skycast.sitemap.min-pop:20000}")
    private long minPopConfig;

    public long sitemapMinPop() {
        return Math.max(DEFAULT_SITEMAP_MIN_POP, minPopConfig);
    }

    public List<String> allRegionPaths() { return places.allRegionPaths(); }

    public List<String> regionHubPaths(int minCities) { return places.regionHubPaths(minCities); }

    public List<String> topCityPaths(int n) { return places.topCityPaths(n); }

    public List<CityParam> topCityParams(int n) { return places.topCityParams(n); }

    public List<String> cityPathsAbovePop(long minPop, int cap) {
        return cityPathsAbovePop(minPop, cap, false);
    }

    /** `strict` = pure population floor, no admin-seat exemption — see PlaceRepository. */
    public List<String> cityPathsAbovePop(long minPop, int cap, boolean strict) {
        return places.cityPathsAbovePop(Math.max(1, minPop), cap, strict);
    }

    public List<String> shadowedCityPaths(long minPop) { return places.shadowedCityPaths(minPop); }

    public long indexableCityPathCount() {
        return places.indexableCityPathCount(sitemapMinPop());
    }

    public CityPage indexableCityPathsAfter(CityCursor cursor, int limit) {
        return places.indexableCityPathsAfter(cursor, limit, sitemapMinPop());
    }

    public int cityChunkCount(int chunkSize) {
        return (int) Math.ceil((double) indexableCityPathCount() / chunkSize);
    }

    public List<CityCursor> cityChunkBoundaries(int chunkSize) {
        return places.cityChunkBoundaries(chunkSize, sitemapMinPop());
    }

    // ── Map selection ────────────────────────────────────────────────────────────
    public List<PlaceDto> placesInView(double s, double n, double w, double e, long minPop, int cap) {
        return places.placesInView(s, n, w, e, minPop, cap);
    }

    public List<CountryAnchorDto> countryAnchors() {
        return places.countryAnchors();
    }

    public List<PlaceDto> primaryCityPerCountry() {
        return places.primaryCityPerCountry();
    }

    // ── SEO inventory (dashboard denominator) ─────────────────────────────────────
    public List<CountryCoverageDto> topCountryCoverage(long minPop, int limit) {
        return places.topCountryCoverage(Math.max(1, minPop), limit);
    }

    public int distinctIndexableCountries(long minPop) {
        return places.distinctIndexableCountries(Math.max(1, minPop));
    }
}
