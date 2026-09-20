package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.HeroImageDtos.HeroImageRow;
import com.weathervio.api.persistence.HeroImageRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * ORTSBILDER-ABLAGE — die dauerhafte Stufe unter dem Redis-Zwischenspeicher der SSR-Schicht.
 *
 * INTERNE Flaeche, server zu server: die Next.js-Seite liest hier beim Kaltstart und schreibt,
 * was ihre Hintergrundsuche gefunden hat. Kein Besucher spricht diese Route je an — sein Weg
 * geht ueber {@code /api/hero/<cc>/<slug>} der SSR-Schicht, und die antwortet aus Redis.
 *
 * Der Pfad traegt den Schluessel in ZWEI Segmenten ({@code /hero-images/de/marburg}) statt als
 * {@code de:marburg}. Ein Doppelpunkt im ersten Segment einer relativen Adresse liest sich als
 * Schema-Trenner, und eine Zwischenschicht, die Pfade normalisiert, darf ihn kodieren oder
 * auch nicht — zwei Segmente sind die Form, ueber die niemand nachdenken muss.
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/hero-images")
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "Hero images", description = "Gespeicherte Ortsfotos fuer den Wetter-Hero")
public class HeroImageController {

    private final HeroImageRepository store;

    /** Ein Laendercode sind zwei Kleinbuchstaben. */
    private static final String CC = "[a-z]{2}";
    /** Ein Slug ist das, was auch die URL der Ortsseite traegt. */
    private static final String SLUG = "[a-z0-9-]{1,120}";

    @GetMapping("/{cc}/{slug}")
    @Operation(summary = "Den gespeicherten Eintrag eines Ortes lesen")
    public ResponseEntity<HeroImageRow> get(
            @PathVariable @Pattern(regexp = CC) String cc,
            @PathVariable @Pattern(regexp = SLUG) @Size(max = 120) String slug) {
        HeroImageRow row = store.find(cc + ":" + slug);
        // 404 heisst hier "ueber diesen Ort ist NICHTS bekannt" — unterschieden von einem
        // gefundenen Eintrag mit leerem imageUrl, der "nachgesehen, nichts gefunden" heisst.
        // Die SSR-Schicht braucht beide Antworten getrennt: die eine stoesst eine Suche an,
        // die andere darf es gerade nicht.
        return row == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(row);
    }

    @PutMapping("/{cc}/{slug}")
    @Operation(summary = "Den Eintrag eines Ortes schreiben oder ersetzen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void put(
            @PathVariable @Pattern(regexp = CC) String cc,
            @PathVariable @Pattern(regexp = SLUG) @Size(max = 120) String slug,
            @RequestBody HeroImageRow body) {
        // Der Schluessel kommt aus dem PFAD, nicht aus dem Rumpf: sonst koennte ein Aufrufer
        // unter der Adresse des einen Ortes den Eintrag eines anderen ueberschreiben.
        store.upsert(new HeroImageRow(
                cc + ":" + slug,
                body.provider(), body.providerImageId(), body.imageUrl(),
                body.photographer(), body.photographerUrl(), body.providerUrl(),
                body.width(), body.height(), body.dominantColor(), body.objectPosition(),
                body.queryUsed(), body.title(), body.qualityScore(), body.rulesVersion(), body.verified(), body.place(),
                null));
    }

    @DeleteMapping("/{cc}/{slug}")
    @Operation(summary = "Den Eintrag eines Ortes loeschen (ungueltig gewordener Verweis)")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable @Pattern(regexp = CC) String cc,
            @PathVariable @Pattern(regexp = SLUG) @Size(max = 120) String slug) {
        store.delete(cc + ":" + slug);
    }
}
