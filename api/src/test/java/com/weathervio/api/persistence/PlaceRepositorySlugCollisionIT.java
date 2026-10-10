package com.weathervio.api.persistence;

import com.weathervio.api.dto.CityParam;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Nagelt fest, dass {@link PlaceRepository#topCityPaths} und
 * {@link PlaceRepository#topCityParams} KEINE doppelte URL mehr liefern -- an einem
 * KOLLISIONS-FIXTURE, nicht an den Produktionsdaten.
 *
 * WARUM EIN FIXTURE UND NICHT DIE ECHTEN DATEN: die drei Kollisionen vom 10.10.2026 (jingan/CN,
 * benito-juarez/MX, szczecin/PL) sind Datenstand, kein Vertrag. Werden sie in der Datenbank
 * geschattet -- und das sollen sie --, waere ein Test gegen die Produktion wieder gruen, ohne dass
 * die Abfrage etwas gelernt haette. Das Fixture baut die Kollision deshalb selbst.
 *
 * Es baut sie in ein EIGENES Schema und laeuft in der Transaktion, die {@code @JdbcTest} ohnehin
 * zurueckrollt: Postgres kann DDL transaktional, also ueberlebt weder Schema noch Zeile den Test.
 * {@code SET LOCAL search_path} wirkt auf die Verbindung, die Spring an die Transaktion bindet --
 * dieselbe, die das Repository benutzt --, und die unqualifizierten `places`/`countries` der
 * Abfragen treffen damit das Fixture statt der echten Tabellen.
 *
 * DER KONTROLLFALL IST TEIL DES TESTS. Ein Fixture, das gar nicht kollidiert, waere auch ohne die
 * Bedingung gruen; {@link #dasFixtureKollidiertWirklich} laesst darum die ALTE Abfrage ohne die
 * Bedingung laufen und verlangt die Dublette, die sie damals geliefert hat.
 *
 * GATED auf {@code SEO_IT_DB=1}, wie {@link PlaceRepositoryIT} -- es braucht ein laufendes
 * Postgres (der Fixture-Teil braucht KEINE geladenen Daten, nur die Verbindung):
 *   SEO_IT_DB=1 POSTGRES_HOST=localhost mvn -Dtest=PlaceRepositorySlugCollisionIT test
 */
@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(PlaceRepository.class)
@EnabledIfEnvironmentVariable(named = "SEO_IT_DB", matches = "1")
class PlaceRepositorySlugCollisionIT {

    @Autowired
    PlaceRepository repo;

    @Autowired
    JdbcTemplate jdbc;

    /** Die Abfrage, wie sie VOR dem 10.10.2026 aussah -- ohne Eindeutigkeitsbedingung. */
    private static final String OLD_TOP_PATHS =
            "SELECT '/weather/' || c.slug || '/' || p.slug AS path FROM places p"
                    + " JOIN countries c ON c.code = p.country_code WHERE NOT p.is_shadowed"
                    + " ORDER BY p.population DESC, p.id LIMIT ?";

    @BeforeEach
    void fixture() {
        jdbc.execute("CREATE SCHEMA slug_collision_fixture");
        jdbc.execute("SET LOCAL search_path TO slug_collision_fixture");
        jdbc.execute("CREATE TABLE countries (code TEXT PRIMARY KEY, slug TEXT NOT NULL)");
        jdbc.execute("CREATE TABLE places ("
                + " id BIGINT PRIMARY KEY, slug TEXT NOT NULL, country_code TEXT NOT NULL,"
                + " feature_code TEXT, population BIGINT NOT NULL,"
                + " is_shadowed BOOLEAN NOT NULL DEFAULT false)");
        jdbc.update("INSERT INTO countries (code, slug) VALUES"
                + " ('PL','poland'), ('MX','mexico'), ('CN','china'), ('DE','germany')");
        jdbc.update("INSERT INTO places (id, slug, country_code, feature_code, population, is_shadowed) VALUES"
                // DER FALL AUS DER PRODUKTION, mit seinen gemessenen Zahlen: zwei
                // nicht-geschattete Zeilen, ein Slug. Die GeoNames-Zeile (positive id) ist die
                // groessere, die OSM-Zeile (negative id) die kleinere.
                + " (3083829,'szczecin','PL','PPLA',395513,false),"
                + " (-5001,  'szczecin','PL','PPL',  387700,false),"
                // Der Pflock ZWISCHEN den beiden Zwillingen. Er entscheidet zwei Dinge: welche
                // der zwei Zeilen die Liste einsortiert hat (bleibt die groessere uebrig, steht
                // szczecin VOR hamburg), und ob `LIMIT 3` eine Dublette verbraucht -- ohne die
                // Bedingung ist der dritte Treffer der OSM-Zwilling.
                + " (2,      'hamburg', 'DE','PPLA', 393000,false),"
                // GLEICHSTAND, Stufe 2: gleiche Einwohnerzahl, nur eine Zeile ist Verwaltungssitz.
                + " (6957079,'benito-juarez','MX','PPLA2',385439,false),"
                + " (-5002,  'benito-juarez','MX','PPLX', 385439,false),"
                // GLEICHSTAND, Stufe 3: gleiche Zahl, beide keine Sitze -- GeoNames vor OSM.
                + " (12324233,'jingan','CN','PPL',57825,false),"
                + " (-5003,   'jingan','CN','PPL',57825,false),"
                // Eine geschattete Zeile bleibt draussen -- und sie darf den Pfad auch nicht
                // MITNEHMEN, obwohl sie die einwohnerstaerkste der drei jingan-Zeilen ist. Genau
                // dafuer vergleicht SLUG_WINNER_P nur gegen nicht-geschattete Zeilen.
                + " (-5004,   'jingan','CN','PPL',99999,true),"
                // Ohne Einwohnerzahl -- die Rangliste NACH Einwohnerzahl fuehrt sie nicht mehr
                // (HAS_POPULATION_P), und ihre Seite traegt ohnehin noindex.
                + " (3,       'mitte',  'DE','PPLX',     0,false)");
    }

    @Test
    void dasFixtureKollidiertWirklich() {
        List<String> old = jdbc.query(OLD_TOP_PATHS, (rs, i) -> rs.getString("path"), 50);

        assertThat(old).hasSize(8);  // acht Zeilen fuer fuenf Orte
        assertThat(old.subList(0, 3)).containsExactly(
                "/weather/poland/szczecin", "/weather/germany/hamburg", "/weather/poland/szczecin");
        assertThat(old).filteredOn("/weather/poland/szczecin"::equals).hasSize(2);
        assertThat(old).filteredOn("/weather/mexico/benito-juarez"::equals).hasSize(2);
        assertThat(old).filteredOn("/weather/china/jingan"::equals).hasSize(2);
    }

    @Test
    void topCityPathsLiefertJedenPfadGenauEinmal() {
        List<String> paths = repo.topCityPaths(50);

        assertThat(paths).doesNotHaveDuplicates();
        assertThat(paths).containsExactly(
                "/weather/poland/szczecin",   // 395.513 -- die GeoNames-Zeile hat einsortiert,
                "/weather/germany/hamburg",   // 393.000    sonst stuende szczecin hinter hamburg
                "/weather/mexico/benito-juarez",
                "/weather/china/jingan");
    }

    @Test
    void topCityParamsLiefertJedesSegmentpaarGenauEinmal() {
        List<CityParam> params = repo.topCityParams(50);

        assertThat(params).doesNotHaveDuplicates();
        assertThat(params).containsExactly(
                new CityParam("poland", "szczecin"),
                new CityParam("germany", "hamburg"),
                new CityParam("mexico", "benito-juarez"),
                new CityParam("china", "jingan"));
    }

    /** Die Obergrenze zaehlt jetzt PFADE, nicht Zeilen: der dritte Platz gehoert dem naechsten
     *  ORT, nicht dem Zwilling des ersten (ohne die Bedingung stand dort szczecin ein zweites Mal). */
    @Test
    void dieObergrenzeZaehltPfade() {
        assertThat(repo.topCityPaths(3)).containsExactly(
                "/weather/poland/szczecin", "/weather/germany/hamburg", "/weather/mexico/benito-juarez");
    }
}
