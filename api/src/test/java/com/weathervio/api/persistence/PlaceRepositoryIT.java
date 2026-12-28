package com.weathervio.api.persistence;

import com.weathervio.api.dto.CityCursor;
import com.weathervio.api.dto.CityPage;
import com.weathervio.api.dto.CityParam;
import com.weathervio.api.dto.CountryDetailDto;
import com.weathervio.api.dto.PlaceDto;
import com.weathervio.api.dto.RegionRefDto;
import com.weathervio.api.dto.ResolvedPlaceDto;
import com.weathervio.api.dto.ResolvedRegionDto;
import com.weathervio.api.service.SeoService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration test for {@link PlaceRepository} against the REAL loaded Postgres place set.
 * A JdbcTemplate slice (no Tomcat, so it also dodges the JDK-26/Windows selector bug), using
 * the configured datasource ({@code replace = NONE}) instead of an embedded DB.
 *
 * GATED on {@code SEO_IT_DB=1} so it is a NO-OP in the default {@code mvn test} / CI run and in
 * the Docker build ({@code package -DskipTests}); enable it locally against a running Postgres:
 *   SEO_IT_DB=1 POSTGRES_HOST=localhost mvn -Dtest=PlaceRepositoryIT test
 */
@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({PlaceRepository.class, SeoService.class})
@EnabledIfEnvironmentVariable(named = "SEO_IT_DB", matches = "1")
class PlaceRepositoryIT {

    @Autowired
    PlaceRepository repo;

    @Autowired
    SeoService seo;

    @Test
    void resolvesBareSlugToMostPopulousWorldwide() {
        Optional<PlaceDto> munich = repo.resolveBareSlug("munich");
        assertThat(munich).isPresent();
        assertThat(munich.get().name()).isEqualTo("München");
        assertThat(munich.get().countryCode()).isEqualTo("DE");
        assertThat(munich.get().region()).isEqualTo("bavaria");
    }

    @Test
    void resolvesCountryCity() {
        Optional<PlaceDto> p = repo.resolveCountryCity("germany", "munich", null);
        assertThat(p).isPresent();
        assertThat(p.get().name()).isEqualTo("München");
    }

    @Test
    void mostPopulousWinsAcrossSlugAndAliasTogether() {
        // REGRESSION. This used to assert the OPPOSITE — that a literal slug always beats the
        // alias table — which was adopted for parity with db/seo.ts rather than as a product
        // decision. It made the comparison impossible: the alias table was only consulted when
        // the literal lookup returned NOTHING, so any hamlet sharing a canonical slug won.
        //
        // Canonical slugs are largely English/transliterated, so most non-English city names
        // ARE aliases. Measured on production under the old rule: /en/weather/cologne served
        // "Cologne, Italy" instead of Köln (1.0M), /de/weather/moskau served "Moskau,
        // Deutschland" (a German hamlet outranking Moscow) and es/weather/roma served "Roma,
        // Lesotho". 11 of 20 German exonyms resolved to the wrong country.
        Optional<PlaceDto> p = repo.resolveBareSlug("cologne");
        assertThat(p).isPresent();
        assertThat(p.get().name()).isEqualTo("Köln");
        assertThat(p.get().countryCode()).isEqualTo("DE");
    }

    @Test
    void exonymOutranksSameNamedHamlet() {
        // The shape that broke in production: a real but tiny place carries the canonical slug
        // while the big city is reachable only through its exonym. Population decides now.
        Optional<PlaceDto> moscow = repo.resolveBareSlug("moskau");
        assertThat(moscow).isPresent();
        assertThat(moscow.get().countryCode()).isEqualTo("RU");

        Optional<PlaceDto> vienna = repo.resolveBareSlug("wien");
        assertThat(vienna).isPresent();
        assertThat(vienna.get().countryCode()).isEqualTo("AT");

        Optional<PlaceDto> muenster = repo.resolveBareSlug("muenster");
        assertThat(muenster).isPresent();
        assertThat(muenster.get().name()).isEqualTo("Münster");
        assertThat(muenster.get().countryCode()).isEqualTo("DE");
    }

    @Test
    void populousOwnSlugStillBeatsAnAlias() {
        // The counter-case, and the reason SLUG_TRUMPS_ALIAS_POP exists. place_aliases carries
        // loose and historical alternate names, so ranking slug and alias purely by population
        // made /weather/zaragoza resolve to Tijuana and /weather/cancun to Changchun. A real
        // city's own canonical slug has to keep winning.
        assertThat(repo.resolveBareSlug("zaragoza")).get()
                .extracting(PlaceDto::countryCode).isEqualTo("ES");
        assertThat(repo.resolveBareSlug("cancun")).get()
                .extracting(PlaceDto::countryCode).isEqualTo("MX");
        assertThat(repo.resolveBareSlug("islamabad")).get()
                .extracting(PlaceDto::countryCode).isEqualTo("PK");
        // A district that is a big city in its own right keeps its slug against its metro.
        assertThat(repo.resolveBareSlug("manhattan")).get()
                .extracting(PlaceDto::name).isEqualTo("Manhattan");
    }

    @Test
    void midSizedTownKeepsItsOwnSlugAgainstAnAliasForAnotherCity() {
        // Gemessen 23.09.2026: SLUG_TRUMPS_ALIAS_POP stand auf 100.000, und im Band darunter
        // verloren 252 eigenstaendige Staedte ihren eigenen Slug an einen Alias, der auf eine
        // ANDERE Stadt zeigt. Eine Zufallsstichprobe von 16 war ausnahmslos falsch. Die vier
        // hier sind aus dieser Stichprobe — keine Schreibvarianten, sondern verschiedene Orte,
        // die GeoNames nur als Alternativnamen der groesseren Stadt fuehrt.
        assertThat(repo.resolveCountryCity("united-states", "milwaukie", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Milwaukie");   // nicht Milwaukee (WI)
        assertThat(repo.resolveCountryCity("india", "bopal", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Bopal");       // nicht Bhopal
        assertThat(repo.resolveCountryCity("japan", "hida", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Hida");        // nicht Hita
        assertThat(repo.resolveCountryCity("canada", "cartierville", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Cartierville"); // nicht Ahuntsic-Cartierville
    }

    @Test
    void tinyNamesakeStillLosesToTheExonymOfARealCity() {
        // Die Gegenrichtung, und der Grund, warum die Schwelle NICHT weiter faellt: unter 1.000
        // Einwohnern liegen die Faelle, fuer die place_aliases gebaut wurde. Ein Weiler namens
        // Moskva (17 Einwohner) darf Moskau nicht verdraengen, Perlin (414) nicht Berlin.
        assertThat(repo.resolveCountryCity("russia", "moskva", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Moscow");
        assertThat(repo.resolveCountryCity("germany", "perlin", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Berlin");
        // Und die Umschriften im Band zwischen 5.000 und 20.000 bleiben ebenfalls unberuehrt.
        assertThat(repo.resolveCountryCity("china", "guanzhou", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Guangzhou");
        assertThat(repo.resolveCountryCity("india", "baroda", null)).get()
                .extracting(PlaceDto::name).isEqualTo("Vadodara");
    }

    @Test
    void resolvesExonymViaAliasWhenNoLiteralMatch() {
        // 'nizza' has NO literal place slug, so the alias fallback fires → Nice (FR).
        Optional<PlaceDto> p = repo.resolveBareSlug("nizza");
        assertThat(p).isPresent();
        assertThat(p.get().name()).isEqualTo("Nice");
        assertThat(p.get().countryCode()).isEqualTo("FR");
    }

    @Test
    void topCitiesOfCountryArePopulationDescending() {
        List<PlaceDto> de = repo.topCitiesOf("DE", 5);
        assertThat(de).hasSize(5);
        assertThat(de.get(0).name()).isEqualTo("Berlin");
        assertThat(de).isSortedAccordingTo((a, b) -> Long.compare(b.pop(), a.pop()));
    }

    @Test
    void topWorldCitiesLeadsWithMegacities() {
        List<PlaceDto> top = repo.topWorldCities(3);
        assertThat(top).hasSize(3);
        assertThat(top.get(0).pop()).isGreaterThan(top.get(2).pop());
    }

    @Test
    void countryCodeForSlugResolvesCanonicalAndAlias() {
        assertThat(repo.countryCodeForSlug("germany")).contains("DE");
        assertThat(repo.countryCodeForSlug("usa")).contains("US"); // alias
        assertThat(repo.countryCodeForSlug("no-such-country")).isEmpty();
    }

    // ── Iteration 2: countries / regions / hubs / geo ────────────────────────────

    @Test
    void placeCarriesCanonicalDbSlugNotSlugifiedName() {
        // München's canonical slug is the curated exonym "munich", NOT slugify("München").
        assertThat(repo.resolveBareSlug("munich")).get()
                .extracting(PlaceDto::slug).isEqualTo("munich");
    }

    @Test
    void allCountriesDetailedIsNameSortedAndHasGermany() {
        List<CountryDetailDto> cs = repo.allCountriesDetailed();
        assertThat(cs).isNotEmpty();
        // Whole worldwide set (the LATERAL top-1-per-country rewrite must not drop countries).
        assertThat(cs).hasSizeGreaterThan(200);
        assertThat(cs).isSortedAccordingTo(java.util.Comparator.comparing(CountryDetailDto::name, String::compareToIgnoreCase));
        // Germany present, and its coordinate is its MOST-POPULOUS place (Berlin) — locks the
        // "coords = top-1 place per country" contract the rewritten query relies on.
        CountryDetailDto de = cs.stream().filter(c -> c.cc().equals("DE")).findFirst().orElseThrow();
        assertThat(de.slug()).isEqualTo("germany");
        assertThat(de.lat()).isBetween(52.0, 53.0);   // Berlin ≈ 52.52
        assertThat(de.lon()).isBetween(13.0, 14.0);   // Berlin ≈ 13.40
        // No country may carry a (0,0) placeholder coordinate (would mean an empty LATERAL match).
        assertThat(cs).allMatch(c -> c.lat() != 0.0 || c.lon() != 0.0);
    }

    @Test
    void regionsOfCountryAreNameSorted() {
        List<RegionRefDto> regions = repo.regionsOf("DE", 5);
        assertThat(regions).isNotEmpty();
        assertThat(regions).anyMatch(r -> r.slug().equals("bavaria") && r.name().equals("Bavaria"));
        assertThat(regions).isSortedAccordingTo(java.util.Comparator.comparing(RegionRefDto::name));
    }

    @Test
    void citiesInRegionArePopulationDesc() {
        List<PlaceDto> bav = repo.citiesInRegion("DE", "bavaria", 3);
        assertThat(bav).isNotEmpty();
        assertThat(bav.get(0).name()).isEqualTo("München");
    }

    @Test
    void regionHubInfoReturnsNameAndIndexability() {
        // Bavaria: real display name, ≫10 cities, and no city whose slug is "bavaria" → indexable.
        PlaceRepository.RegionHubInfo bav = repo.regionHubInfo("DE", "bavaria", 10);
        assertThat(bav.name()).isEqualTo("Bavaria");
        assertThat(bav.indexable()).isTrue();
        // The threshold is the only gate on an existing region — an absurd minimum flips it off
        // while the name is unaffected (mirrors regionHubPaths' HAVING count(*) >= minCities).
        assertThat(repo.regionHubInfo("DE", "bavaria", 10_000_000).indexable()).isFalse();
    }

    @Test
    void cityCountOfCountryIsLarge() {
        assertThat(repo.cityCountOf("DE")).isGreaterThan(100_000);
        assertThat(repo.cityCountsAll()).containsKey("DE");
    }

    @Test
    void nearestNamedPlaceSkipsMicroDistricts() {
        // Munich centre: the raw nearest is the "Altstadt" district; nearestNamedPlace returns
        // the real town (pop ≥ 1000, admin1-tagged).
        Optional<PlaceDto> p = repo.nearestNamedPlace(48.137, 11.575);
        assertThat(p).isPresent();
        assertThat(p.get().countryCode()).isEqualTo("DE");
        assertThat(p.get().pop()).isGreaterThanOrEqualTo(1000);
    }

    @Test
    void nearbyCitiesExcludesSameNameAndRanksByDistance() {
        List<PlaceDto> near = repo.nearbyCities(48.137, 11.575, "München", 5);
        assertThat(near).isNotEmpty().hasSizeLessThanOrEqualTo(5);
        assertThat(near).noneMatch(p -> p.name().equals("München"));
    }

    @Test
    void resolvePlaceLooseIsCountryFirst() {
        Optional<ResolvedPlaceDto> spain = seo.resolvePlaceLoose("spain");
        assertThat(spain).isPresent();
        assertThat(spain.get().isCountry()).isTrue();
        assertThat(spain.get().name()).isEqualTo("Spain");
        assertThat(spain.get().slug()).isEqualTo("spain");
        // coords = Madrid (largest ES city).
        assertThat(spain.get().lat()).isCloseTo(40.4165, org.assertj.core.data.Offset.offset(0.5));
    }

    @Test
    void resolvePlaceLooseFallsBackToCityExonym() {
        Optional<ResolvedPlaceDto> nice = seo.resolvePlaceLoose("nizza");
        assertThat(nice).isPresent();
        assertThat(nice.get().isCountry()).isFalse();
        assertThat(nice.get().name()).isEqualTo("Nice");
    }

    @Test
    void resolveRegionGatesOnPlaces() {
        Optional<ResolvedRegionDto> bav = seo.resolveRegion(List.of("germany", "bavaria"));
        assertThat(bav).isPresent();
        assertThat(bav.get().countryCode()).isEqualTo("DE");
        assertThat(bav.get().regionName()).isEqualTo("Bavaria");
        assertThat(seo.resolveRegion(List.of("germany", "not-a-real-region"))).isEmpty();
    }

    // ── Iteration 3: sitemap path generators ─────────────────────────────────────

    @Test
    void topCityPathsLeadWithShanghai() {
        List<String> paths = repo.topCityPaths(3);
        assertThat(paths).hasSize(3);
        assertThat(paths.get(0)).isEqualTo("/weather/china/shanghai");
    }

    @Test
    void topCityParamsSplitSegments() {
        List<CityParam> params = repo.topCityParams(1);
        assertThat(params).hasSize(1);
        assertThat(params.get(0).country()).isEqualTo("china");
        assertThat(params.get(0).city()).isEqualTo("shanghai");
    }

    @Test
    void indexableCountIsStableAndLarge() {
        assertThat(repo.indexableCityPathCount(1)).isGreaterThan(400_000);
    }

    @Test
    void keysetPagingIsContiguousAndNonOverlapping() {
        CityPage p1 = repo.indexableCityPathsAfter(null, 50, 1);
        assertThat(p1.paths()).hasSize(50);
        assertThat(p1.paths().get(0)).isEqualTo("/weather/china/shanghai");
        assertThat(p1.next()).isNotNull();

        CityPage p2 = repo.indexableCityPathsAfter(p1.next(), 50, 1);
        assertThat(p2.paths()).hasSize(50);
        // No overlap between consecutive keyset pages.
        assertThat(p2.paths()).doesNotContainAnyElementsOf(p1.paths());
    }

    @Test
    void chunkBoundariesMatchCount() {
        long count = repo.indexableCityPathCount(1);
        int chunkSize = 100_000;
        List<CityCursor> bounds = repo.cityChunkBoundaries(chunkSize, 1);
        // One boundary at each full chunk edge below the total (floor(count/chunkSize)).
        assertThat(bounds).hasSize((int) (count / chunkSize));
    }

    @Test
    void regionAndShadowedPathsArePresent() {
        assertThat(repo.allRegionPaths()).contains("/weather/germany/bavaria");
        assertThat(repo.shadowedCityPaths(10_000)).isNotEmpty();
        assertThat(repo.cityPathsAbovePop(1_000_000, 5).get(0)).isEqualTo("/weather/china/shanghai");
    }

    /**
     * The floor is the whole point of the parameter. A shadowed twin's page is indexable only from
     * SHADOWED_TWIN_MIN_POP (web: robots.primaryCityRobots); ungated this query returns 1,032,821
     * paths, and putting those in a sitemap would repeat, one query over, the noindex-URL flood
     * that cityPathsAbovePop(strict) was just written to stop.
     */
    @Test
    void shadowedPathsHonourThePopulationFloor() {
        assertThat(repo.shadowedCityPaths(10_000).size())
                .isLessThan(repo.shadowedCityPaths(2_000).size());
        assertThat(repo.shadowedCityPaths(50_000_000)).isEmpty();
    }

    /**
     * REGRESSION. The default predicate is `population >= ? OR feature_code IN (PPLC, PPLA, …)`,
     * which is right for the 50k secondary floor but wrong for the micro-niche one: the web side
     * gates those pages at 300k with NO admin-seat exemption, so every admin seat this query
     * returned entered the sitemap as a noindex URL. soaring-weather, forecast-confidence and
     * air-quality-history each carried 47,280 — 141,840 of 326,806 sitemap URLs, 43%, all noindex
     * (measured live 17.08.2026). The strict form must be a pure population test.
     */
    @Test
    void strictPathsAbovePopDropsTheAdminSeatExemption() {
        long floor = 300_000;
        List<String> loose = repo.cityPathsAbovePop(floor, 100_000, false);
        List<String> strict = repo.cityPathsAbovePop(floor, 100_000, true);

        // Both are ordered population DESC, so the strict list is the loose one minus the
        // sub-threshold admin seats trailing behind the genuine big cities.
        assertThat(strict).isNotEmpty();
        assertThat(loose).containsAll(strict);
        assertThat(strict.size())
                .as("the admin-seat exemption is what inflated the micro-niche families")
                .isLessThan(loose.size());

        // The invariant that matters: NOTHING under the floor survives the strict predicate.
        // Verified on a slice — the full list is thousands of rows and each check is a query.
        for (String path : strict.subList(Math.max(0, strict.size() - 200), strict.size())) {
            String[] seg = path.split("/");          // ["", "weather", country, slug]
            Optional<PlaceDto> p = repo.resolveCountryCity(seg[2], seg[3], null);
            assertThat(p).as(path).isPresent();
            assertThat(p.get().pop()).as(path).isGreaterThanOrEqualTo(floor);
        }
    }

    /**
     * THE INVARIANT THIS QUERY EXISTS TO KEEP: every path it emits must lead back to the row it
     * was built from. It did not. Measured live 06.09.2026 by fetching the sitemap: 52 of 7,560
     * sampled URLs named a different page as their canonical, and the pattern behind them is one
     * mechanism — a small place whose canonical slug is a bigger place's alternate name loses the
     * country-scoped lookup and the sitemap advertised the loser's URL anyway.
     *
     * This walks the tail of the list (the smallest places, where the collision lives) rather than
     * the head, and asserts the round trip that the sitemap silently assumed.
     */
    @Test
    void everyEmittedPathResolvesBackToTheRowItWasBuiltFrom() {
        List<String> paths = repo.cityPathsAbovePop(50_000, 100_000, false);
        assertThat(paths).isNotEmpty();

        for (String path : paths.subList(Math.max(0, paths.size() - 300), paths.size())) {
            String[] seg = path.split("/");          // ["", "weather", country, slug]
            Optional<PlaceDto> p = repo.resolveCountryCity(seg[2], seg[3], null);
            assertThat(p).as("%s must resolve at all", path).isPresent();
            assertThat(p.get().slug())
                    .as("%s is served by %s — the sitemap must not advertise it", path, p.get().name())
                    .isEqualTo(seg[3]);
            assertThat(p.get().shadowed())
                    .as("%s resolves to a shadowed twin, whose canonical is the region URL", path)
                    .isNotEqualTo(Boolean.TRUE);
        }
    }

    /**
     * Positional district labels ("Sector 3", "15e Arrondissement") are noindex on every per-city
     * page and were in the sitemap regardless: 504 such URLs, 478 of them noindex, measured
     * 06.09.2026. The name half of the rule needs PPLX in BOTH directions — dropping it would take
     * Ciudad Vieja (a real Guatemalan town) with it, which the same sweep found indexable.
     */
    @Test
    void positionalDistrictLabelsAreNotAdvertised() {
        List<String> paths = repo.cityPathsAbovePop(50_000, 100_000, false);

        assertThat(paths).doesNotContain("/weather/romania/sector-3", "/weather/romania/sector-6");
        assertThat(paths).noneMatch(p -> p.matches(".*/(sector|district|arrondissement|stadtbezirk)-\\d+$"));
        assertThat(paths).noneMatch(p -> p.matches(".*/\\d+(e|er|a|o)?-arrondissement$"));

        // The qualified form is a real query and stays.
        Optional<PlaceDto> qualified = repo.resolveCountryCity("france", "paris-13e-arrondissement", null);
        if (qualified.isPresent() && qualified.get().pop() >= 50_000) {
            assertThat(paths).contains("/weather/france/paris-13e-arrondissement");
        }
    }
}
