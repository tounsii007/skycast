package com.weathervio.api.persistence;

import com.weathervio.api.dto.HeroImageDtos.HeroImageRow;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * ORTSBILDER — die dauerhafte Ablage hinter dem Redis-Zwischenspeicher der SSR-Schicht.
 *
 * WARUM ES SIE GIBT. Die Next.js-Seite legt ein gefundenes Ortsbild in Redis ab, mit einer
 * Frist von 180 Tagen. Das traegt den Betrieb, aber Redis ist ein Zwischenspeicher: ein
 * Neustart mit leerem Datentraeger, ein FLUSHALL oder ein Wechsel der Instanz loescht die
 * Zuordnung — und dann sucht die Anwendung Zehntausende Orte neu, aus einem Kontingent von
 * 200 Anfragen je Stunde. Diese Tabelle ist der Boden darunter.
 *
 * WARUM HIER UND NICHT IN NEXT. ADR-0007: die Java-`api` ist die einzige Datenschicht; Next.js
 * hat keine Datenbankverbindung mehr. Dass die Tabelle lazy und idempotent entsteht
 * (CREATE TABLE IF NOT EXISTS), ist ebenfalls Hausform — eine frische Datenbank braucht keinen
 * Wanderungsschritt.
 *
 * DER SCHLUESSEL ist `<laendercode>:<slug>`, also `de:marburg` — dasselbe Paar, das die URL der
 * Ortsseite bildet. Nicht die GeoNames-Id: die `City`, mit der die SSR-Schicht arbeitet, traegt
 * keine, ein live geokodierter Ort hat ueberhaupt keine, und ein Neuaufbau des Verzeichnisses
 * kann Ids verschieben.
 *
 * EIN NEGATIVER EINTRAG IST EIN EINTRAG. `image_url` darf leer sein; das heisst dann
 * "nachgesehen, nichts Brauchbares gefunden". Ohne diese Unterscheidung fragt jeder Aufruf
 * einer bildlosen Ortsseite erneut beim Anbieter an, und das Kontingent gehoert dauerhaft den
 * Orten, fuer die es ohnehin kein Bild gibt.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class HeroImageRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tableReady = false;

    private void ensureTable() {
        if (tableReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS location_hero_images (
              place_key         TEXT        PRIMARY KEY,
              provider          TEXT        NOT NULL DEFAULT '',
              provider_image_id TEXT        NOT NULL DEFAULT '',
              image_url         TEXT        NOT NULL DEFAULT '',
              photographer      TEXT        NOT NULL DEFAULT '',
              photographer_url  TEXT        NOT NULL DEFAULT '',
              provider_url      TEXT        NOT NULL DEFAULT '',
              width             INT         NOT NULL DEFAULT 0,
              height            INT         NOT NULL DEFAULT 0,
              dominant_color    TEXT        NOT NULL DEFAULT '',
              object_position   TEXT        NOT NULL DEFAULT 'center',
              query_used        TEXT        NOT NULL DEFAULT '',
              title             TEXT        NOT NULL DEFAULT '',
              quality_score     DOUBLE PRECISION NOT NULL DEFAULT 0,
              rules_version     INT         NOT NULL DEFAULT 0,
              verified          BOOLEAN     NOT NULL DEFAULT false,
              place             TEXT        NOT NULL DEFAULT '',
              last_checked_at   TIMESTAMPTZ NOT NULL DEFAULT now()
            )""");
        // Der Wartungslauf sucht die aeltesten Fehltreffer, um sie neu aufzuloesen: ein Ort ohne
        // Bild heute kann in einem Jahr eines haben. Ohne diesen Index ist das ein Seq-Scan
        // ueber die ganze Tabelle.
        jdbc.execute(
                "CREATE INDEX IF NOT EXISTS hero_images_misses ON location_hero_images (last_checked_at)"
                        + " WHERE image_url = ''");
        // Die Spalte kam spaeter dazu; eine bestehende Tabelle bekommt sie hier. ADD COLUMN IF
        // NOT EXISTS ist idempotent, genau wie das CREATE darueber — eine frische Datenbank
        // braucht weiterhin keinen Wanderungsschritt.
        jdbc.execute("ALTER TABLE location_hero_images ADD COLUMN IF NOT EXISTS rules_version INT NOT NULL DEFAULT 0");
        // Der Titel beim Anbieter. Er steht hier, damit eine spaetere Regelverschaerfung ohne
        // Netzabruf neu urteilen kann — die Bildart erkennt man am Titel.
        jdbc.execute("ALTER TABLE location_hero_images ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT ''");
        tableReady = true;
    }

    private static final RowMapper<HeroImageRow> MAPPER = (rs, i) -> new HeroImageRow(
            rs.getString("place_key"),
            rs.getString("provider"),
            rs.getString("provider_image_id"),
            rs.getString("image_url"),
            rs.getString("photographer"),
            rs.getString("photographer_url"),
            rs.getString("provider_url"),
            rs.getInt("width"),
            rs.getInt("height"),
            rs.getString("dominant_color"),
            rs.getString("object_position"),
            rs.getString("query_used"),
            rs.getString("title"),
            rs.getDouble("quality_score"),
            rs.getInt("rules_version"),
            rs.getBoolean("verified"),
            rs.getString("place"),
            rs.getTimestamp("last_checked_at").toInstant().toString());

    /** Der Eintrag eines Ortes, oder {@code null}, wenn ueber ihn noch nichts bekannt ist. */
    public HeroImageRow find(String placeKey) {
        ensureTable();
        List<HeroImageRow> rows =
                jdbc.query("SELECT * FROM location_hero_images WHERE place_key = ?", MAPPER, placeKey);
        return rows.isEmpty() ? null : rows.get(0);
    }

    /**
     * Einen Eintrag schreiben oder ersetzen.
     *
     * EIN VON HAND BESTAETIGTER EINTRAG WIRD NICHT UEBERSCHRIEBEN. Das ist der Grund fuer die
     * WHERE-Klausel am Ende: die Bildsuche laeuft im Hintergrund und ohne menschliches Urteil;
     * dass sie ein kuratiertes Foto ueberschreibt, weil ihr Automat gerade etwas anderes fand,
     * waere der teuerste stille Fehler dieser Tabelle.
     */
    public int upsert(HeroImageRow r) {
        ensureTable();
        return jdbc.update("""
                INSERT INTO location_hero_images
                  (place_key, provider, provider_image_id, image_url, photographer, photographer_url,
                   provider_url, width, height, dominant_color, object_position, query_used,
                   title, quality_score, rules_version, verified, place, last_checked_at)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, now())
                ON CONFLICT (place_key) DO UPDATE SET
                  provider = EXCLUDED.provider,
                  provider_image_id = EXCLUDED.provider_image_id,
                  image_url = EXCLUDED.image_url,
                  photographer = EXCLUDED.photographer,
                  photographer_url = EXCLUDED.photographer_url,
                  provider_url = EXCLUDED.provider_url,
                  width = EXCLUDED.width,
                  height = EXCLUDED.height,
                  dominant_color = EXCLUDED.dominant_color,
                  object_position = EXCLUDED.object_position,
                  query_used = EXCLUDED.query_used,
                  title = EXCLUDED.title,
                  quality_score = EXCLUDED.quality_score,
                  rules_version = EXCLUDED.rules_version,
                  verified = EXCLUDED.verified,
                  place = EXCLUDED.place,
                  last_checked_at = now()
                WHERE location_hero_images.verified = false
                """,
                r.placeKey(), nz(r.provider()), nz(r.providerImageId()), nz(r.imageUrl()),
                nz(r.photographer()), nz(r.photographerUrl()), nz(r.providerUrl()),
                r.width(), r.height(), nz(r.dominantColor()),
                r.objectPosition() == null || r.objectPosition().isBlank() ? "center" : r.objectPosition(),
                nz(r.queryUsed()), nz(r.title()), r.qualityScore(), r.rulesVersion(), r.verified(), nz(r.place()));
    }

    /** Einen Eintrag loeschen — der Weg, einen ungueltig gewordenen Verweis loszuwerden. */
    public int delete(String placeKey) {
        ensureTable();
        return jdbc.update("DELETE FROM location_hero_images WHERE place_key = ?", placeKey);
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
