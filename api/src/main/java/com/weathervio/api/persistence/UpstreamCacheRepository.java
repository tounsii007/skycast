package com.weathervio.api.persistence;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * DURABLE L2 cache for IMMUTABLE Open-Meteo responses (#3, extended). Some upstreams return data
 * that never changes for a given query: the ERA5 archive for a finished date range, the CMIP6 climate
 * projections (fixed per model release), and the historical GloFAS river discharge. The in-process
 * Caffeine L1 caches are bounded and WIPED on every api restart, so across thousands of cities they
 * thrash and each deploy triggers a cold-cache re-fetch storm on the easily-throttled upstreams.
 *
 * <p>Persisting the immutable bodies in Postgres, keyed by ({@code source}, {@code query_hash}), makes
 * each such query fetched from Open-Meteo AT MOST ONCE, ever, then served from the DB forever and
 * across replicas/restarts. Resilient by design: read/write failures are swallowed and the caller
 * falls back to the upstream, so a DB blip degrades to the L1-only behaviour rather than breaking the
 * data path. The table is created lazily &amp; idempotently, so a fresh DB needs no migration.
 *
 * <h2>"Forever" hat einen Preis — hier ist er, gemessen am 02.09.2026</h2>
 *
 * <pre>
 *   Tabelle gesamt   61 GB   (heap 74 MB · Indizes 42 MB · TOAST ~60,9 GB)
 *     climate         63.958 Zeilen · median 621 kB · 44 GB
 *     archive        250.379 Zeilen · median  36 kB · 14 GB
 *     flood            3.567 Zeilen · median  64 kB · 221 MB
 *   Trefferquote     95,1 %   (779.078 Lookups, 38.388 Einfuegungen)
 *   Wachstum         ~90 MB/Tag organisch; die ~57 GB Grundstock stammen aus einer
 *                    einmaligen Nachbefuellung Anfang August, nicht aus dem Betrieb
 *   Platte           58 GB frei  =>  rund 1,5 Jahre Luft beim aktuellen Wachstum
 * </pre>
 *
 * <p>NICHT AUFRAEUMEN. Das war am 02.09. der naheliegende Reflex — 61 GB auf einer 232-GB-Platte,
 * nie eine Zeile geloescht (38.084 Einfuegungen gegen 47 Loeschungen) — und die Messung widerlegt
 * ihn: bei 95,1 % Trefferquote sind die Zeilen keine Altlast, sondern der Grund, warum wir Open-Meteo
 * nicht mit 64.000 Klima-Abfragen belasten. Eine Loeschung nach Alter waere zudem fachlich falsch:
 * die Daten sind unveraenderlich, Alter sagt hier nichts ueber Gueltigkeit.
 *
 * <p>DIE ZAHL, DIE DIE ENTSCHEIDUNG UMDREHT, ist die freie Platte, nicht die Tabellengroesse. Faellt
 * sie unter ~20 GB, ist {@code archive} der richtige Kandidat: 250.379 Zeilen zu median 36 kB, billig
 * nachzuladen. {@code climate} zuletzt — ein einzelner CMIP6-Abruf kostet Open-Meteo ueber 800 ms
 * Rechenzeit ({@code generationtime_ms} in den gespeicherten Koerpern).
 *
 * <p>WAS DIESE TABELLE TATSAECHLICH KOSTET, ist nicht die Platte, sondern der Puffer: ein Lesen von
 * median 621 kB zieht ~78 Seiten durch {@code shared_buffers} (512 MB) und verdraengt dabei die
 * heissen Index-Seiten von {@code places}. Gemessen an dem Tag: Trefferquote der Puffer auf dieser
 * Tabelle 48,0 %, auf den {@code places}-Indizes 76,8 %. Waehrend der Flut blockierten alle 40
 * Pool-Verbindungen auf genau diesen Lesevorgaengen, bei nur 56 % CPU — sie warteten auf Platte, und
 * 63 weitere Anfragen standen in der Schlange.
 *
 * <p>Der richtige Hebel dagegen ist NICHT Loeschen, sondern kleiner speichern: die
 * {@code climate}-Koerper sind rohe Open-Meteo-Ensemble-Antworten (sieben Groessen mal N Modelle mal
 * ~36.500 Tage). Wuerde hier das ABGELEITETE Produkt liegen statt der Rohantwort, faenden ein paar
 * Kilobyte statt 621 die gleiche Seite. Das ist eine eigene Aufgabe mit eigenem Risiko
 * (Cache-Schluessel, Korrektheit der Ableitung) und gehoert nicht in einen Vorfall.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class UpstreamCacheRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tablesReady = false;

    /** Create the immutable-cache table on first use (idempotent, memoized). */
    private void ensureTables() {
        if (tablesReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS om_immutable_cache (
              source     TEXT        NOT NULL,
              query_hash TEXT        NOT NULL,
              body       TEXT        NOT NULL,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              PRIMARY KEY (source, query_hash)
            )""");
        tablesReady = true;
    }

    /** L2 read: the stored immutable body for ({@code source}, {@code hash}), or {@code null} on miss/DB error. */
    public String get(String source, String hash) {
        try {
            ensureTables();
            List<String> rows = jdbc.queryForList(
                    "SELECT body FROM om_immutable_cache WHERE source = ? AND query_hash = ?",
                    String.class, source, hash);
            return rows.isEmpty() ? null : rows.get(0);
        } catch (DataAccessException e) {
            log.warn("upstream-cache read failed (falling back to upstream): {}", e.getMessage());
            return null;
        }
    }

    /** L2 write: persist an immutable body. Idempotent (first writer wins); errors are swallowed. */
    public void put(String source, String hash, String body) {
        try {
            ensureTables();
            jdbc.update(
                    "INSERT INTO om_immutable_cache(source, query_hash, body) VALUES (?, ?, ?) "
                            + "ON CONFLICT (source, query_hash) DO NOTHING",
                    source, hash, body);
        } catch (DataAccessException e) {
            log.warn("upstream-cache write failed (ignored): {}", e.getMessage());
        }
    }
}
