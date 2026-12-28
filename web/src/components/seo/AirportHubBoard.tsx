// SERVER-ONLY (liest den Flughafen-Datensatz und holt Vorhersagen) — die Live-Kachelreihe des
// /airport-weather-Hubs.
//
// Warum sie existiert: der Hub trug am 18.09.2026 exakt eine nackte Länderliste und keinen
// einzigen Messwert. Eine Vertikale, die auf 8.600 Seiten mit Sicht, Wolkenuntergrenze und
// Flugkategorie steht, muss über ihrem Verzeichnis zeigen, WAS dort unten steht — sonst ist
// der Hub eine Inhaltsangabe ohne Inhalt.
//
// Bewusst SSR und nicht am Besucherstandort: diese Reihe ist die crawlbare Hälfte. Der
// standortabhängige Block steht darunter (AirportHubNearby) und ist deshalb ein Client — er
// baut seine Kacheln aber aus derselben Funktion (seo/airport-tiles.ts) und zeichnet sie mit
// derselben Komponente, damit der Hub einen Platz nicht zweimal verschieden bewertet.
import { featuredAirports } from "@/lib/seo/airport-hub-featured";
import { airportTiles } from "@/lib/seo/airport-tiles";
import { apStr } from "@/lib/seo/airport-locales";
import { AirportTileGrid } from "@/components/seo/AirportTileGrid";
import type { PageLang } from "@/lib/seo/i18n-seo";

export async function AirportHubBoard({ lang, prefix, heading }: { lang: PageLang; prefix: string; heading: string }) {
  const tiles = await airportTiles(featuredAirports(lang, 6), lang, prefix);

  // Alle sechs Vorhersagen tot (Open-Meteo gedrosselt) → der Block verschwindet, statt eine
  // Überschrift über sechs Platzhaltern stehen zu lassen. Das Verzeichnis darunter trägt die
  // Seite dann allein, wie zuvor.
  if (!tiles.length) return null;

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="airport-hub-board-heading">
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
      <h2 id="airport-hub-board-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <AirportTileGrid tiles={tiles} />
      <p className="mt-3 text-xs text-ink-dim">{apStr(lang, "estimateNote")}</p>
    </section>
  );
}
