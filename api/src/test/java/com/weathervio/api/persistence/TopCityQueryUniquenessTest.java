package com.weathervio.api.persistence;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Eine RATSCHE, kein Nachweis. Dass die Abfragen wirklich entdoppeln, zeigt
 * {@link PlaceRepositorySlugCollisionIT} an einem Kollisions-Fixture -- der aber braucht ein
 * laufendes Postgres und ist im normalen {@code mvn test} ein No-op. Dieser Test laeuft immer und
 * haelt nur fest, dass die Eindeutigkeitsbedingung ueberhaupt noch in beiden Abfragen steht: wird
 * sie entfernt oder nur in einer der zwei vergessen, faellt es hier auf und nicht erst in der
 * naechsten Sitemap.
 *
 * Gruen heisst hier also "die Bedingung ist verdrahtet", nicht "die Liste ist eindeutig".
 */
class TopCityQueryUniquenessTest {

    @Test
    void dieBedingungVergleichtGegenDieselbeSlugGruppe() {
        assertThat(PlaceRepository.SLUG_WINNER_P)
                .contains("q.country_code = p.country_code")
                .contains("q.slug = p.slug")
                .contains("NOT q.is_shadowed")
                // Die Resolver-Ordnung, in der Reihenfolge von SEAT_TIEBREAK.
                .contains("ROW(q.population")
                .contains("ROW(p.population")
                .contains("CASE WHEN q.id > 0 THEN 1 ELSE 0 END")
                .contains("PPLA3");
    }

    @Test
    void beideTopNAbfragenTragenSie() {
        for (String sql : new String[]{PlaceRepository.TOP_CITY_PATHS_SQL, PlaceRepository.TOP_CITY_PARAMS_SQL}) {
            assertThat(sql).contains(PlaceRepository.SLUG_WINNER_P);
            assertThat(sql).contains("NOT p.is_shadowed");
            // Der Boden gehoert dazu: ohne ihn ist `places_indexable` unbenutzbar und die
            // Abfrage sortiert 5,4 Mio. Zeilen auf Platte (siehe HAS_POPULATION_P).
            assertThat(sql).contains("AND p.population >= 1");
            assertThat(sql).contains("ORDER BY p.population DESC, p.id LIMIT ?");
        }
    }
}
