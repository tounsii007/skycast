// Die Beschriftung der Wertespalte eines Vertikalen-Hubs — in EINER Datei, ohne `server-only`.
//
// Drei Aufrufer brauchen sie: der Werteblock (ViewHubBoard, Server), die Huelle des Nahbereichs
// (ViewHubNearby, Server) und die Route, die den Nahbereich beantwortet (/api/hubs/nearby). Haette
// jeder seine eigene, wuerde dieselbe Spalte auf einer Seite zweimal verschieden heissen — und
// genau das ist die Klasse Fehler, die auf diesen Hubs ohnehin zu reparieren war.
//
// KEIN "server-only": die Nachschlagewerke dahinter sind reine Tabellen (lib/seo/i18n-seo-pages,
// lib/i18n-strings), kein Netz und kein Dateisystem. Als Client-Import waere es trotzdem falsch —
// es zoege zwei vollstaendige Sprachtabellen ins Browser-Buendel —, deshalb reichen die zwei
// Server-Komponenten die fertige Zeichenkette als Prop weiter.
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { HubMetricView } from "@/lib/seo/hub-metric-views";

/**
 * Was in der Wertespalte dieses Hubs steht, in der Sprache der Seite.
 *
 * Alle Schluessel existieren bereits in allen Sprachen — die Ortsseiten derselben Vertikalen
 * beschriften ihre Kacheln damit. Keine neue, abdeckungsgepruefte Zeichenkette.
 */
export function hubMetricLabel(view: HubMetricView, lang: PageLang): string {
  switch (view) {
    case "heatstress":
      return ps(lang, "heatstress.apparent");
    case "uv":
      return tstr(lang, "m.uvIndex");
    case "solar":
      return ps(lang, "solar.specificYield");
    case "fire":
      return ps(lang, "fire.scoreLabel");
    case "farming":
      return ps(lang, "farming.soilTempSurface");
    case "surf":
      return ps(lang, "surf.waveHeight");
  }
}
