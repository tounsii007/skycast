# Freigabe, Staging und Rücknahme

## Releasestand bestimmen

1. Produktionscommit, laufende Image-IDs und gerenderte Compose-/Nginx-Konfiguration lesend erfassen. Für den Bericht nur bereinigte Rollen-, Versions- und Limitsummen übernehmen.
2. Änderungen einzeln auf den tatsächlichen Release-Kandidaten übertragen. Der Root-Arbeitsbaum enthält eigene, bereits vorhandene Änderungen und ein älteres Regelwerk für Crawler. Ein vollständiger Deployment-Transfer dieses Arbeitsbaums ist deshalb ungeeignet.
3. Vor der Freigabe Konfigurationskopie, Image-Rücksprungpunkt und geprüftes Backup mit isoliertem Restore-Nachweis erfassen.
4. Mit nginx -t, Compose-Healthchecks, Anwendungssmokes, DB-Readiness und den Testfällen für gültigen Ort, Wetterausfall, fehlenden Ort und veraltete Cache-Daten prüfen. Dieser Audit fügt keine Produktionsmigration hinzu.

## Pilot

Wetterkopf und Indexierung zunächst mit echten Providerdaten für 20–100 ausgewählte URLs in Staging oder einer Preview untersuchen. Kandidaten sind die beiden historisch zitierten Seiten, ihre kanonischen Alternates und je Routentyp eine Kontrollgruppe. Features für dieselbe URL müssen für Browser und Suchsysteme konsistent sein.

Für den Forecast-Pilot den Zustand von Primäranbieter, Ersatzanbieter und Cache je Abruf erfassen. Das Zeitfenster soll mindestens eine Ortsmitternacht umfassen. Prüfe vollständige Antwort, Teilantwort und Kaltstart ohne Provider sowie den Wiederanlauf. Nach Wiederverfügbarkeit müssen Wetter-HTML und Hreflang gemeinsam mit den bisherigen Canonicals zurückkehren. Die zwölf erneut auffälligen Sitemap-Ziele aus der Nachprobe dienen als Kontrollgruppe. [Nachprobe](followup-2026-12-08.md)

Ein späterer Pilot zur Freigabe von OAI-SearchBot oder PerplexityBot benötigt einen separaten Kapazitäts- und Policy-Abgleich. Offizielle Netze über die vorgesehenen Quellen prüfen, verifizierte Identität getrennt von tatsächlicher IP und User-Agent auswerten, bei fehlgeschlagenem Listenupdate die letzte bekannte Liste behalten und den normalen Lastschutz anwenden. Trainingsrichtlinie und Nutzerabrufe sind eigenständige Entscheidungen. robots.txt und erzwingende Edge-Regeln gemeinsam prüfen.

## Betriebs-Baseline vor Freigabe

| Messung | Quelle und notwendiger Zugriff |
|---|---|
| 429/5xx, Backend-Ursprung, Cache, User-Agent-Effekte | Bereinigte Nginx- und Upstream-Zeitreihen, 7–14 Tage pro Route, Status, Limit-Gruppe und verifiziertem Crawler. Verhältnis statt Rohzahl und Beobachtung vergleichbarer Zeitfenster. |
| CPU, RSS, JVM Heap/GC, Worker, Connection Pool, Redis, I/O | Read-only VPS-, Docker- und Actuator-Daten, inklusive Speicherkontingent und Spitzenzeiten. Keine vollständigen URL-/Ortslabels in Metriken. |
| PostgreSQL-Größe, Abfragezeit, Autovacuum, Wachstum | Read-only DB-Zugang. pg_database_size, pg_stat_user_tables, pg_stat_activity und vorhandene aggregierte Query-Telemetrie. EXPLAIN mit repräsentativen Parametern. EXPLAIN ANALYZE bevorzugt in Staging. |
| Quellen, Prognoseabdeckung, Altersverteilung | Provider-Konfiguration ohne Schlüsselwerte, Lizenz-/Vertragsnachweis, tatsächliche Fetch- und Gültigkeitszeiten, Cache-/Fallback-Status je Datenprodukt. |
| Performance, Conversion und Umsatz | CrUX oder aggregierte eigene Felddaten mit Stichprobengröße, GA4 und AdSense mit Consent und Getrenntheit von Referrals und Botrequests. |

## Rücknahme

Bei reproduzierbar falschen Wetterwerten, globalen Crawling-/Indexierungsfehlern, falschen Canonicals, kritischem Sicherheits-/Accessibility-Fehler oder Dienstüberlastung den Pilot anhalten. Numerische 429-, 5xx-, Speicher- und Latenzschwellen vorab aus einer aktuellen vergleichbaren Baseline und einem definierten Mindestvolumen ableiten. Die historischen Werte und 111 einzelnen Audit-GETs ergeben keine belastbaren produktiven Alarmgrenzen.

Anwendungsänderungen über das vorherige Image zurücknehmen. Crawler-Pilot oder Feature Flag separat deaktivieren und Nginx-Konfiguration kontrolliert über die validierte vorangehende Version wiederherstellen. Vorhandene Flyway-Schemata brauchen im Fehlerfall eine separat geprüfte Vorwärtskorrektur oder Wiederherstellung. Caches zuerst über den dokumentierten, gezielten Ablauf behandeln, damit ein Kaltstart die Provider nicht zusätzlich belastet.

Rolloutstatus für diese Änderung ist lokale Validierung. Staging, Produktionsfreigabe, Restore-Probe und Beobachtung nach Release sind offen.

## Freigabestatus nach dem Betriebsabgleich

Der Produktionscommit ist bestätigt. Die Produktionsfreigabe bleibt wegen der gemessenen Providerfehler, der Redis-Auslastung und der fehlenden externen Staging-Verifikation gesperrt. Kein Produktiv-Rollout und keine Crawler-Freigabe wurden ausgelöst. Die genaue Vorgehensweise und der Rücksprung stehen in der Freigabeakte. [Deployment-Bereitschaft](deployment-readiness.md)
