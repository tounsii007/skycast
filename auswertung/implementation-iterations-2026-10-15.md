# Umsetzung der Projektanalyse – 15.10.2026

Vorhandene lokale Änderungen bleiben erhalten. Keine Veröffentlichung oder Deployment.

## Iterationen

1. Warnquellen: Teilfehler, Abdeckung und vorhandene Warnungen zuverlässig transportieren und anzeigen.
2. Mobile Benachrichtigungen: keine wiederholten veralteten Prognosen; lokalisierte Erinnerung und konfigurierbare Uhrzeit.
3. Status-/Fehlertexte: alle 34 Sprachen, Vollständigkeitsprüfung, bestehende Navigation absichern.
4. Datenkette: reproduzierbare PostgreSQL-Fixture und CI-Integration für Java/Web.
5. Aktivitätsrankings: stündliche Abend-/Nachtfenster statt gemischter Moment-/Tageswerte.
6. Mobile Karte: Windrichtung in Briefs und sparsame Windanimation, gezielte Kartenprüfung.
7. Produktions-Smoke-Test/WebKit, Dokumentation und Abschlussvalidierung.

Prüfergebnisse und verbleibende Umgebungsgrenzen werden nach den Iterationen ergänzt.

## Fortsetzung: priorisierte Optimierungen – 22.11.2026

Die vorgefundenen lokalen Änderungen wurden erhalten. Umsetzung im Arbeitsbaum;
keine Veröffentlichung, kein Deployment und keine Produktionsdatenbankänderung.

### Iteration 1 – begrenzte Datenabrufe

- `getForecastDirect` teilt ein Gesamtbudget über beide Anbieter, JSON-Lesen und
  Wiederholpausen. Standard 10 Sekunden; konfigurierbar über
  `SSR_FORECAST_BUDGET_MS` mit Obergrenze 20 Sekunden.
- Vorhandene kurze Wiederholungen bleiben innerhalb dieser Frist möglich.
  Versuchszahl und Einzelzeitlimit werden auf endliche Werte begrenzt.
- Tests prüfen hängende Anbieter, Abbruchsignale, Wiederholpausen, freigegebene
  Timer und die gemeinsame Frist über Primäranbieter und Rückfall hinweg.

### Iteration 2 – CI und vorhandenen Arbeitsstand absichern

- Web-Lint ist eine verpflichtende CI-Stufe. Generierte Next-Prüfverzeichnisse,
  Browserberichte und Testergebnisse werden ausgeschlossen.
- Zwei vorhandene React-Effektfehler wurden mit abbrechbarer Wiederherstellung
  nach der Hydration korrigiert; Speicherzugriff darf fehlschlagen.
- Die Warnkarten-Tests verwenden den neuen Ergebnisvertrag. Datumsanzeigen und
  Aktivitätsfenster verwenden die bestehenden Kalender-/Ziffernformatierer.
- Französische Produktstatus-Texte wurden mit der bestehenden Apostrophregel
  abgeglichen und beide Verbraucher neu erzeugt. Paket-/Lockfile-Versionen stimmen
  wieder überein. Die Routingprüfung berücksichtigt native Suchseiten.

### Iteration 3 – mobile Informationshierarchie

- Der gemeinsame Wetterkopf hat auf Telefonen eine niedrigere Mindesthöhe.
- Wind und Feuchte stehen sofort bereit. Die übrigen Werte stehen einmal im
  serverseitigen HTML und sind mobil über eine lokalisierte, tastaturbedienbare
  Schaltfläche aufklappbar. Auf größeren Ansichten bleiben alle sichtbar.
- Die Browserprüfung misst die tatsächliche Höhe und prüft das Aufklappen.
  Der bestehende Überlauf-Test wartet jetzt auf den echten Stundenstreifen;
  ein leeres Layout gilt nicht mehr als erfolgreicher Prüflauf.

### Iteration 4 – gezielte Performance-Messung

- Die Messkette Browser → Next → Java speichert bekannte Seitentypen und grobe
  Geräteklassen ohne URL, Stadt, Suchbegriff oder Besucherkennung.
- Stündliche Histogramme liefern über den internen Endpunkt
  `/api/v1/vitals/summary?days=7` Mittelwert, Anzahl und eine obere Bucket-Grenze
  für das 75. Perzentil. Dies ist ausdrücklich kein exakter Perzentilwert.
- Zeitfenster sind auf 1–30 Tage begrenzt; Zellen älter als 31 Tage werden
  stündlich bereinigt. Die bisherigen globalen Zähler bleiben erhalten.
- Der Web-Vitals-Callback behält seine Referenz, um erneute Registrierungen bei
  gewöhnlichen Renderdurchläufen zu vermeiden.

### Iteration 5 – versionierte Datenbankänderungen

- Flyway ersetzt die verteilten Schema-DDL-Aufrufe in fünf Repositories.
  V1 übernimmt Anwendungstabellen additiv; V2 ergänzt die Histogramme.
- Docker validiert/migriert vor dem API-Start. Lokal bleibt Migration beim ersten
  persistenten Zugriff möglich. Eine fehlende Datenbank erzwingt dort keinen
  fehlgeschlagenen Start.
- Die Fixture prüft leeres Schema, Übernahme vorhandener Daten, wiederholtes
  Ausführen, Prüfsummenfehler, Histogramme und Aufbewahrung. Sie ist in die
  PostgreSQL-CI eingebunden. GeoNames-Importe bleiben getrennt.

### Iteration 6 – geprüfte Backups und Wiederherstellung

- `deploy/backup.py` erzeugt Custom-Dumps, prüft SHA-256 und Archivstruktur,
  unterstützt SSH/rsync auf einen zweiten Rechner und bereinigt Altbestände erst
  nach erfolgreicher Übertragung. Eine Betriebssystem-Sperre verhindert parallele
  Sicherungsläufe.
- Der Wiederherstellungsprobelauf verwendet ausschließlich eine neu erzeugte
  Testdatenbank und dokumentiert seinen Erfolg. Konfigurations- und Cronvorlagen
  liegen bei. Fünf lokale Fehlerpfadtests bestehen.
- CI führt zusätzlich einen echten Dump-/Restore-Roundtrip mit ihrer
  wegwerfbaren PostgreSQL-Fixture aus.
- Die externe Sicherung ist vorbereitet, aber nicht auf einem echten Backup-Ziel
  eingerichtet: Host, SSH-Zugang, Speicher, Aufbewahrung und Betriebsalarm sind
  Installationskonfiguration außerhalb dieses Arbeitsbaums.

### Iteration 7 – Backend-Qualität und Dokumentation

- Eine Tagesböe wird jetzt anhand der maximalen Böen statt des mittleren Windes
  für Warnungen berücksichtigt; der Regressionstest prüft ruhigen aktuellen Wind
  bei späteren starken Böen.
- Ergänzte Backend-Tests prüfen Warnungen, lokalisierte Ortssuche, genaue große
  Statistikzähler, Anteilsberechnung, Fehlerprotokollierung, interne App-State-
  Verträge, Cacheausfälle und LLM-Anbieterauthentifizierung/Fehlerweitergabe.
- README, API-/Deployment-Dokumentation und die lokale Mobile-Roadmap wurden
  abgeglichen. WetterGetter ist als deaktivierter Altbestand gekennzeichnet.
- Die bestehende Backend-Abdeckungsgrenze wurde beibehalten. Der vollständige
  lokale `mvn clean verify`-Lauf besteht mit den ergänzten Tests.

### Iteration 8 – Produktionsbuild und abschließende Regressionen

- Die Produktionskompilierung mit Turbopack kam hier nicht zum Abschluss. Der
  unterstützte Webpack-Build kompiliert denselben Stand erfolgreich; `npm run build`
  verwendet deshalb explizit `next build --webpack`. Die Entwicklung verwendet
  weiter Turbopack.
- Die vollständige Next-Typprüfung deckte unzulässige Hilfsfunktions-Exporte in
  API- und Icon-Routen auf. Die Routen exportieren jetzt ausschließlich erlaubte
  Next-Einstiegspunkte. Geocoder-Rangfolge und Copilot-Begrenzungen liegen in
  separaten Modulen; der Copilot verwendet den bestehenden gemeinsamen
  Request-Body-Leser. Alle 139 betroffenen Tests bestehen.
- Der vollständige lokale Produktionsbuild inklusive Typprüfung, 1.066 statischen
  Seiten und Build-Traces besteht. Mangels Datenbank wurde mit
  `SKIP_DETAIL_PRERENDER=1` gebaut; die echte Datenkette prüft der CI-Fixture-Job.
- Alle neun mobilen Geometrie- und Tastaturprüfungen bestehen nun gemeinsam
  gegen diesen Produktionsbuild in Chrome.

### Abschlussvalidierung

- Mobile: vollständige Suite mit **922 bestandenen Tests**, einem bewusst
  übersprungenen Generatortest und sauberer statischer Analyse.
- API: vollständiger `mvn clean verify`-Lauf mit **161 bestandenen Tests** und
  **53,4 %** Zeilenabdeckung; die 50-%-Grenze bleibt unverändert.
- Web: abschließender Gesamtlauf mit **9.278 bestandenen Tests** in 690 Dateien;
  sechs Tests/eine Datei sind wie vorgesehen übersprungen. Alle unveränderten
  globalen, Bibliotheks- und API-Abdeckungsgrenzen bestehen. Die gesamte
  Zeilenabdeckung beträgt **67,03 %**, die Bibliotheksabdeckung **82,96 %**.
  Die zuvor allein unter Last gescheiterten Typografieprüfungen verwenden nun
  einen gemeinsamen Quelltext- und Segmentzwischenspeicher, ohne den geprüften
  Textbestand oder Regeln zu verkleinern.
- Die API-Routen hatten trotz grüner Funktionstests ihre bestehende Abdeckungsgrenze
  verfehlt. Zusätzliche Tests für Statistiken, anonyme Beacons, Feedback, Push,
  Klima-/Kartendaten, Wörterbücher, SEO-Ingest und IndexNow schließen diese Lücke:
  **499 bestandene Tests** im gezielten Routenlauf. Im abschließenden Gesamtlauf
  erreichen die API-Dateien **85,60 %** Zeilen-, **84,35 %** Anweisungs-,
  **81,07 %** Funktions- und **71,55 %** Zweigabdeckung. Alle bisherigen API-Grenzen
  bleiben bestehen.
- Dabei gefundene Eingabefehler sind korrigiert: `null`-Nutzdaten liefern definierte
  Fehlerantworten; fehlende/leere Koordinaten werden bei Ortsabfrage und
  Push-Anmeldung nicht mehr zu 0°/0°. Tatsächliche Nullkoordinaten bleiben gültig.
- Mobile Browsergeometrie: alle **neun Prüfungen** bestehen gemeinsam gegen den
  Produktionsbuild. Der Wetterkopf bleibt auch mit Fotoquelle kompakt.
- CI und Compose sind als YAML geprüft; fünf Backup-Fehlerpfadtests und die
  Generatordriftprüfung für alle 34 Produktstatus-Sprachen bestehen.

Die abschließenden lokalen Prüfungen sind abgeschlossen. Lint und der
Webpack-Produktionsbuild inklusive vollständiger Next-Typprüfung bestehen.
PostgreSQL-Integration und echte Wiederherstellung sind in CI vorbereitet;
lokal ist kein Docker-Daemon verfügbar. Backend-Prüfungen laufen hier mit
JDK 26 und release-23-Bytecode; die CI verwendet weiterhin JDK 25. Die mobile
Analyse und alle 922 Tests wurden mit Flutter 3.41.7 ausgeführt. Der lokale
Web-Build verwendet Node 25, CI weiterhin Node 22. Der Build meldet noch die
bestehende `metadataBase`-Warnung bei der statischen Seitenerzeugung; sie blockiert
den Build nicht. Ein externes Backup-Ziel ist weiterhin vom Betreiber
zu konfigurieren. Es wurde keine produktive Datenbank verändert und nichts
veröffentlicht oder bereitgestellt.


## Produktionsreview und Umsetzung vom 23. November 2026

Die sieben Prioritäten aus `production-review-2026-11-23/findings.json` wurden in
acht lokalen Iterationen bearbeitet. Anschließend wurde der aktuelle Quellstand
authentifiziert vom VPS übernommen und separat auf der Produktionslinie 1.41.x weiterbearbeitet.
Die tatsächliche Datenreparatur benötigt noch einen gültigen Anbieterschlüssel. Die Reihenfolge und Prüfbelege stehen
in `web/releases/iterations-2026-11-23.json`. Vor Beginn wurde der vorhandene,
umfangreich veränderte Arbeitsbaum separat unter `.validation-cache` gesichert.

| Iteration | Web-Version | Ergebnis |
| --- | --- | --- |
| 1 | 1.35.80 | Geteilter Last-good-Cache bewahrt Alter und Fehlerstatus; gedrosselte Upstream-Diagnosen und lesende Datenbereitschaftsprobe. |
| 2 | 1.35.81 | Fehlende oder alte Luft-/Pollendaten ergeben einen neutralen unbekannten Status; echte gemessene Nullwerte bleiben gültig. |
| 3 | 1.35.82 | Tatsächliche Vorhersagedauer und Provider in Oberfläche/Metadaten; keine pauschale 16-Tage-Garantie bei kürzerem Fallback. |
| 4 | 1.35.83 | Optionale Dashboard-Module laden nahe dem Sichtbereich; optionale Serverabfragen haben eine abbrechbare 1,5-Sekunden-Frist. |
| 5 | 1.35.84 | Lokale amtliche Warnungen stehen auch bei Modellfehlern vor dem eingeklappten Länderverzeichnis. |
| 6 | 1.35.85 | Eigenständig gestaltete globale 404 mit gültiger Sprache, lokalisierter Navigation und nutzbarer Darstellung ohne JavaScript. |
| 7 | 1.35.86 | Community-Stichprobengröße sichtbar, Prozente erst ab 20 Stimmen; Ortswechsel übernehmen keine alten Antworten oder Abstimmungszustände. |
| 8 | 1.35.87 | Unbekannte Rootpfade erreichen die vollständige globale 404 vor dem dynamischen Sprachlayout; bekannte Routen bleiben durch Driftprüfungen geschützt. |

Alle Iterationen erhielten erst nach ihren gezielten Prüfungen eine neue Version.
Status-/Feedback-Texte sind für alle 34 Sprachen synchronisiert. Die minimale
404-Sprachdatei wird aus dem vorhandenen Wörterbuch erzeugt und in CI auf Drift
geprüft. Die Feedback-API behält ihren bestehenden Vertrag; die Oberfläche
validiert die Zählwerte und entscheidet selbst über die Prozentanzeige.

Die kontrollierte lokale Chrome-Messung gegen Produktionsbuilds ergab beim ersten
Dashboard-Aufruf 3.880.645 statt 3.424.396 dekodierte JavaScript-Bytes, also 11,8 %
weniger; übertragen 1.270.824 statt 1.149.625 Bytes. Die Vergleichsbasis war der
vorhandene lokale Build 1.35.79, das Ergebnis der Build 1.35.83. Diese Messung ist
kein Vergleich mit der aktuellen Produktion und keine Feldmessung von LCP/INP.

Mit dem vom Betreiber in den Arbeitsbereich kopierten SSH-Schlüssel gelang der
Root-Zugriff auf den VPS. Der saubere Quellstand `/opt/weathervio` entspricht
Commit `4c00458af95baff00f5e19d8cd3640c5ace5bcda`, Web-Version 1.41.36.
Die Änderungen werden in `.validation-cache/production-worktree` auf genau dieser
Basis weitergeführt; die ältere lokale Entwicklungslinie bleibt erhalten.
Die aktuelle Versionsfolge steht dort in `web/releases/iterations-2026-11-23.json`.

Die Datenursache ist inzwischen direkt auf dem VPS bestätigt: Der kommerzielle
Open-Meteo-Schlüssel wird vom Anbieter mit HTTP 400 als ungültig abgelehnt.
Konfigurationsdatei und laufender API-Container verwenden denselben Schlüssel.
Der Weiterleitungsweg meldet daraus 502. Ein gültiger Kundenschlüssel fehlt noch;
die Anwendung wird nicht automatisch auf ein anderes Anbieterkontingent umgestellt.

Ein unabhängiger Bildfehler ist ebenfalls bestätigt: Wikimedia liefert für
`qlow-`-Thumbnails 400 und für die normalen Breitenpfade derselben gespeicherten
Fotos 200. Die Korrektur und die Übernahme des tatsächlichen Bild-MIME-Typs sind
im Release-Kandidaten enthalten. Serverdiagnosen und SQL-Testtransaktion änderten
keine produktiven Datensätze. Es wurde bisher kein neuer App-Stand bereitgestellt.


Das Produktions-CI prüft zusätzlich ein Dashboard-Budget von 3.600.000 dekodierten
JavaScript-Bytes auf derselben mobilen Route und im selben Messfenster. Ein leerer
Resource-Timing-Bericht gilt dabei als Fehler. Der vorhandene Produktionsjob
führt außerdem die Warnungsreihenfolge, globale 404, verzögertes Laden und mobile
Geometrie aus. Entwicklungsbuilds werden nicht gegen ein Produktionsgrößenbudget
bewertet.

Im ersten gemeinsamen Testlauf wurden sechs Fehler in vier Dateien gefunden:
zwei neue CJK-Titel verwendeten den falschen Trenner, die neue 404 enthielt ein
Schriftsymbol, zwei ältere Quelltextprüfungen erwarteten die bisherigen
Titelvorlagen und zwei Gesundheitsprüfungen erwarteten bei fehlenden Luftdaten
noch eine Entwarnung. Die Darstellung und die fachlich überholten Erwartungen
wurden korrigiert; alle 104 gezielten Tests dieser vier Dateien bestehen danach.
Die vollständige Wiederholungsprüfung bleibt von diesen Einzelbelegen getrennt.

## Produktionsabschluss am 24. November 2026

Web 1.41.51 und Java-API 1.3.8 sind produktiv bereitgestellt. Der vollständige
Web-Lauf für den vorausgehenden Stand 1.41.50 bestand mit 13.148 Tests; die
verbleibende Live-Datenbankprüfung wurde separat nachgeholt. Für die zusätzliche
CSS-Iteration 1.41.51 bestehen 29 native Browserfälle, drei Detailseitenfälle und
sechs öffentliche Seitenfälle. Der gültige kommerzielle Open-Meteo-Schlüssel,
repräsentative Feldwerte und die Beobachtung des bestehenden Lastschutzes bleiben
offen. Belege und genaue Prüfgrenzen stehen im
[aktuellen Produktionsbericht](production-review-2026-11-23/implementation-status.md).
