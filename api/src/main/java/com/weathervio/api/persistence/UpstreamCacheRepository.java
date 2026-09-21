package com.weathervio.api.persistence;

import com.zaxxer.hikari.HikariDataSource;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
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
 *
 * <h2>Die Ableitung ist geprueft — 02.09.2026, an echten Antworten gemessen</h2>
 *
 * <p>Der Absatz darueber liess offen, ob das abgeleitete Produkt reicht. Es reicht. Zwei Fenster
 * EINER Koordinate wurden dafuer live geholt und beide Wege gegeneinander gerechnet:
 *
 * <pre>
 *   Rohkoerper /climate-risk 1991-2020   1.998.595 B  (gzip 483 kB)   ~78 Seiten
 *   abgeleitet daraus                        3.377 B  (gzip 1,2 kB)     1 Seite
 *   Faktor                                      592x
 *   Round-Trip   aus den Rohkoerpern gebaut == aus dem Abgeleiteten gebaut, JSON byte-identisch
 *                (Erwaermung 1,0814 Grad, 16 Kennzahlen, 59 Streifenjahre, 4 Modelle)
 * </pre>
 *
 * <p>Bei ~1,7 kB gespeichert bleibt die Zeile UNTER der TOAST-Schwelle (2032 B): ein Heap-Zugriff
 * statt 78 TOAST-Seiten. Fuer die 7-Modell-Form von /climate-change eher 1-3 Seiten.
 *
 * <p>WER DEN ROHKOERPER BRAUCHT, sind genau zwei Funktionen, beide unmittelbar nach dem Abruf:
 * {@code computePeriodStats} (climate-change-projection.ts) und {@code buildRiskProfile}
 * (climate-projection.ts). Alles dahinter — {@code buildProjection}, {@code buildEnsembleProfile},
 * jede /climate-Unterseite — sieht nur noch Skalare. Sonst niemand: nicht die Flutter-App, nicht
 * wetter-getter-frontend, keine Route unter web/src/app/api, kein Skript; Java parst den Koerper
 * ueberhaupt nicht. Entscheidend ist, dass die Ableitung PRO FENSTER faktorisiert — ein Rohkoerper
 * ergibt genau ein abgeleitetes Produkt, ohne den Schluessel zu veraendern.
 *
 * <p>DER SCHLUESSEL MUSS NEU VERGEBEN WERDEN, aus einem schaerferen Grund als "nicht vermischen":
 * die Praemisse der Tabelle kippt. Ein roher Koerper ist eine reine Funktion der Abfrage,
 * unveraenderlich per Konstruktion. Ein abgeleiteter ist eine Funktion aus (Abfrage,
 * Ableitungscode) und damit unter unseren EIGENEN Deploys nicht unveraenderlich — eine geaenderte
 * Schwelle entwertet jede Zeile, und {@link #put} kann wegen ON CONFLICT DO NOTHING nicht
 * ueberschreiben. Also zwei versionierte Quellen, {@code climate-risk-v1} und
 * {@code climate-change-v1}, nicht eine gemeinsame: die beiden Ansichten haben verschiedene
 * Kennzahlenkataloge und Modelllisten, eine Aenderung an der einen darf die andere nicht entwerten.
 * Der Versionssprung IST die Invalidierung. {@code source='climate'} wiederzuverwenden waere der
 * gefaehrlichste Weg: /om/climate ist ein als woertlich dokumentierter Passthrough, und ein
 * Rollback liesse abgeleitete Zeilen zurueck, die als {@code daily: undefined} parsen — Profil
 * null, Thin-Gate, noindex. Genau dieser Ausfall steht im Javadoc von {@code ClimateRiskOutcome}.
 *
 * <p>DIE UMSTELLUNG BRAUCHT KEINE NEUBERECHNUNG: beim Lesen erst die abgeleitete Quelle, bei
 * Fehltreffer die rohe, daraus ableiten und schreiben. Jede der 63.958 Zeilen wird hoechstens noch
 * EIN Mal gelesen — kein Massenlauf, keine Upstream-Abfrage, jederzeit unterbrechbar. Und das ist
 * auch der Grund, warum diese Aufgabe dem NICHT-AUFRAEUMEN oben nicht widerspricht, sondern es
 * traegt: Pufferdruck entsteht durch LESEN, nicht durch Bytes auf der Platte. Die 44 GB duerfen
 * liegenbleiben, sie werden nur kalt — und sie werden zur Quelle der Neuableitung: eine neue
 * Kennzahl kostet dann einen Lauf ueber Postgres statt 64.000 Open-Meteo-Abfragen. Das ist der
 * zweite, unabhaengige Grund gegen eine Aufbewahrungsfrist.
 *
 * <p>OFFEN IST NUR, WO DIE ABLEITUNG LAEUFT. Domaenenfrei geht sie nicht: jeder Indikator ist ein
 * Tagespraedikat ueber ausgerichtete Felder (Tmax &gt;= 30 UND RH &gt;= 60; laengster Lauf
 * precip &lt; 1 mm), keines ueberlebt eine generische Pro-Variablen-Zusammenfassung. Entweder ~400
 * Zeilen Klimamathematik dauerhaft doppelt in Java, oder die Mathematik bleibt in TypeScript und
 * das Backend bekommt einen internen Ablage-Endpunkt nach dem Muster von {@code SeoStoreController}
 * / {@code AppStateController} — dieses Repository kann den Blob bereits, es fehlt nur ein
 * Controller. Der zweite Weg spart zusaetzlich die zwei ~1,9-MB-{@code JSON.parse} pro kaltem
 * Render, die heute im Frontend-Heap liegen.
 *
 * <p>NICHT GEMESSEN: der pglz-Faktor (~1,3x gzip) ist aus dem Median 621 kB erschlossen, nicht
 * nachgerechnet. Die 7-Modell-Form von /climate-change ist aus der 4x9-Antwort hochgerechnet, weil
 * deren neun Groessen die sieben der anderen enthalten — das Stundenlimit von Open-Meteo kam
 * dazwischen. Und der Pool ist eine eigene Baustelle: alle Lesevorgaenge hier teilen sich den
 * {@code places-pool} (POSTGRES_POOL_MAX=40), weshalb 40 Verbindungen ueberhaupt auf Klima-Lesen
 * blockieren konnten. Ein eigener kleiner Pool haette das unabhaengig von der Nutzlastgroesse
 * begrenzt; das ist die Aushunger-Haelfte, die Ableitung ist die Puffer-Haelfte.
 */
@Repository
@Slf4j
public class UpstreamCacheRepository {

    /**
     * EIN EIGENER KLEINER POOL (21.09.2026) — die "Aushunger-Haelfte" aus dem Absatz oben, jetzt
     * umgesetzt. Bis hierher lasen diese 0,6–2-MB-Koerper ueber den {@code places-pool}, denselben,
     * den {@code /places/resolve} fuer jede Stadtseite braucht. Unter Swap-Druck blockierten alle 40
     * Verbindungen, und jede nicht gecachte Seite endete nach 5 s als 500 (7.859 in fuenf Minuten am
     * 21.09.). Jetzt: hoechstens {@value #POOL_SIZE} Verbindungen, 1 s Wartezeit, 3 s pro Anweisung.
     * Ist der Pool voll oder die Platte langsam, faellt {@link #get} wie bisher still auf den Upstream
     * zurueck — nur ohne die Stadtseiten mitzunehmen.
     *
     * <p>Der Pool wird hier gebaut und NICHT als {@code DataSource}-Bean veroeffentlicht: eine zweite
     * DataSource-Bean schaltet Spring Boots Autokonfiguration des Haupt-Pools ab.
     */
    static final int POOL_SIZE = 4;
    static final int QUERY_TIMEOUT_S = 3;

    private final JdbcTemplate jdbc;
    private final HikariDataSource ownPool;

    @Autowired
    public UpstreamCacheRepository(DataSourceProperties props) {
        HikariDataSource ds = new HikariDataSource();
        ds.setPoolName("cache-pool");
        ds.setJdbcUrl(props.determineUrl());
        ds.setUsername(props.determineUsername());
        ds.setPassword(props.determinePassword());
        ds.setMaximumPoolSize(POOL_SIZE);
        ds.setMinimumIdle(0);
        ds.setConnectionTimeout(1000);
        ds.setValidationTimeout(1000);
        // Wie der Haupt-Pool: eine fehlende DB darf den Start nicht verhindern.
        ds.setInitializationFailTimeout(-1);
        JdbcTemplate t = new JdbcTemplate(ds);
        t.setQueryTimeout(QUERY_TIMEOUT_S);
        this.jdbc = t;
        this.ownPool = ds;
    }

    /** Fuer Tests: ein fertiges JdbcTemplate, kein eigener Pool. */
    UpstreamCacheRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
        this.ownPool = null;
    }

    @PreDestroy
    void close() {
        if (ownPool != null) ownPool.close();
    }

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
