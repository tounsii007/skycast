# Ausgangsstand vor der Änderung

Arbeitsbaum main auf `2398dc8b` mit 644 Statuszeilen einschließlich bereits vorhandener Änderungen. Das Web-Paket meldet 1.41.91, die API 1.3.9, Spring Boot 4.2.0 und Java 25. Die Java-Version wird für diesen Auftrag beibehalten.

Der vorliegende VPS-Audit erfasste unter anderem 2.944.705 Nginx-Anfragen für weathervio.com an einem Kalendertag, davon 114.294 mit erkannten externen Bot- oder Tool-Kennungen. Er unterscheidet Anfrage-, Seiten- und Upstream-Zähler. Die Anfragen sind keine Abrechnungsdaten eines Wetteranbieters. Im reproduzierbaren lokalen Vorlauf des vorherigen Auftrags erzeugten 32 gleichzeitige Climate-Brief-Anfragen 24 Archivaufrufe der Referenz. Das ist eine separate Route und keine Baseline für WeatherAPI.

## Datenfluss

- Java `WeatherController` → `ForecastService` → primärer Open-Meteo-Abruf und parallele Vergleichsabrufe. Java `UpstreamProxyController` bedient weitere Provider-Passthroughs. Der gepoolte Apache-Client hat vor dieser Änderung einen Transport-Retry. Einzelne Spring-Methoden verwenden zusätzlich Resilience4j.
- Next.js-API, SSR/ISR, Metadaten und Rankings verwenden `_upstream`, `_metno`, `forecast-server` und weitere spezialisierte Helfer. Diese können bei fehlendem Backend teilweise direkt auf externe Hosts ausweichen. Mehrere SEO-Pfade rufen im Metadatenpfad dieselbe Wetterfunktion wie beim Rendering auf. React- und Next-Caches allein garantieren kein gemeinsames Anbieterlimit.
- Wetterradar, Karten, offizielle Warnungen, Klima, historische Daten, Spezialwetter und statische Geodaten haben jeweils eigene Pfade. Crawler, Warmer und Client-Synchronisierung können sie über öffentliche Routen indirekt auslösen. Sitemaps und Healthchecks dürfen keine Anlassgeber für neue Wetterabrufe werden.
- Der frühere Audit dokumentierte die Ablehnung der konfigurierten Open-Meteo-Berechtigung, 429 bei MET Norway und temporäre Indexierungssignale. Der neue Auftrag führt keine Wetter-Provider-Probe gegen Produktion aus. Aktuelle Anbieter-Counters und Kontorechte werden nicht aus den alten Befunden abgeleitet.

[Vorliegender VPS-Audit](../vps-botpruefung-2026-12-13/Bericht.md) · [Vorheriger lokaler Performance-Vergleich](../weathervio-performance-2026-12-13/staging.json)
