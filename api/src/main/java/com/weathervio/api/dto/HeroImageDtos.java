package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * DTOs fuer die Ortsbilder-Ablage ({@code /api/v1/hero-images}). Spiegelt die
 * {@code LocationHeroImage}-Form der SSR-Schicht (web/src/lib/images/types.ts) eins zu eins,
 * damit die beiden Seiten sich nicht auseinanderentwickeln.
 */
public final class HeroImageDtos {
    private HeroImageDtos() {}

    /**
     * Eine Zeile der Tabelle {@code location_hero_images}.
     *
     * <p>Ein LEERES {@code imageUrl} ist kein Fehler, sondern eine Aussage: "nachgesehen, nichts
     * Brauchbares gefunden". Siehe HeroImageRepository.
     *
     * @param placeKey        {@code <laendercode>:<slug>}, z. B. {@code de:marburg}
     * @param verified        von Hand bestaetigt — dann ueberschreibt der Automat den Eintrag nie
     * @param lastCheckedAt   ISO-8601, gesetzt von der Datenbank
     */
    @Schema(description = "Ein gespeichertes Ortsbild (oder ein gemerkter Fehltreffer).")
    public record HeroImageRow(
            String placeKey,
            String provider,
            String providerImageId,
            String imageUrl,
            String photographer,
            String photographerUrl,
            String providerUrl,
            int width,
            int height,
            String dominantColor,
            String objectPosition,
            String queryUsed,
            /** Der Titel beim Anbieter — Grundlage fuer eine spaetere Neubewertung ohne Netz. */
            String title,
            double qualityScore,
            /** Nach welchen Bewertungsregeln dieses Bild angenommen wurde. Siehe
             *  SCORING_RULES_VERSION in web/src/lib/images/scoring.ts. */
            int rulesVersion,
            boolean verified,
            String place,
            String lastCheckedAt) {}
}
