# Weathervio · Technischer Abschlussbericht

**BLOCKED**

## Umfang und Versionen

- Geprüfte Produktion am 23. Dezember 2026: 1.41.104 (e3b9498b27be5f937d143a13920411cf67fe9318).
- Produktionskontrolle am 28. Dezember 2026: 1.41.104 (e3b9498b27be5f937d143a13920411cf67fe9318). Paris und Health-Endpunkt antworteten mit HTTP 200.
- Isolierter Kandidat: 1.41.105 (956c739ad52213940c73687c7738df9e155c0a44), Branch review/city-weather-quality-1.41.105.
- Serielles HTTP-Ortsinventar für 77 Ortsfälle, einschließlich 73 angefragter Orte. Djerba wird durch Houmt Souk repräsentiert. Die Berliner Route für Mitte wird kanonisch aufgelöst. Begleitfälle: Paris in Texas, Tromsø, Longyearbyen und La Paz.
- Chrome im Headless-Modus, geblockte Fremdressourcen und Vorabladevorgänge. Loopback-Vorschauen verwendeten kontrollierte, lokal erzeugte Wettersnapshots. Die parallelen 34 Sprachvarianten wurden ausschließlich lokal geprüft.
- Die 34 installierten Sprachen umfassen en, de, es, fr, it, pt, nl, pl, ru, uk, ro, el, sk, sv, fi, nb, bg, hr, lv, et, ca, is, tr, ar, cs, hu, da, sl, lt, fa, ja, zh, ko, vi. Hindi ist in dieser Version nicht konfiguriert.
- Historische Auffälligkeiten aus der Aufgabenstellung wurden als Fixtures oder Regressionseingaben verwendet. Die Produktionsstichprobe bildet den aktuellen Abruf ab.

## Release-Empfehlung

- Freigabe zurückstellen. Kritische Provider-, Code- und Fallbackpfade sind noch nicht vollständig abgenommen. Die Qualitätsnote 9 bis 9,5 ist bei dieser Abdeckung nicht nachgewiesen.
- Für die Abnahme fehlen Staging-Tests mit PostgreSQL-Geodaten, der Abgleich der Quotenprotokolle und Browser-Tests der offenen Spezialansichten.
- Kein Deployment durchgeführt. Aktive Crawler-Regeln und die Produktionsdatenbank wurden nicht geändert.
- Ausgewählte Backend-Suites wurden auf identischem Backendsource mit JDK 26 kompiliert. Der im Repository gesetzte Compiler-Target ist Java 23. Ein Java-21-Compilerlauf konnte diesen Stand nicht reproduzieren.

## Vorher und nachher

| Komponente | Vorher | Kandidat |
| --- | --- | --- |
| Regenhinweis | Ein trockener Nachsatz konnte bei unbekannter Regenchance erscheinen. | Alle 34 Vorlagen lassen diesen Satzteil aus. Messwerte und vorhandene Tagescodes bleiben sichtbar. |
| Sonnenzeiten | MET-Norway-Fixture ohne Sonnenzeiten. | Berechnung liefert für Paris lokale Zeiten, gekennzeichnet als berechnet. |
| Orte in der Nähe | Paris mit doppelten Links. Sydney mit zwei Orten im Großraum Melbourne. | Kanonische Liste, geographischer Radius und aufsteigende Entfernung. Regression mit Sydney und Pakenham. |
| Flughäfen | Stewart (88 km) stand vor LaGuardia (13 km). | Anzeige der ausgewählten Flughäfen nach Distanz sortiert. |
| Dauer der Langfristprognose | Der alte Routensuffix begrenzte die Ansicht auf 14 Tage. | Dieselbe Route zeigt mit 16-Tage-Fixture 16 Tage in den geprüften Ansichten von Paris und Tokio. |

## Automatisierte Prüfungen

- 373 Webtests bestanden, 0 fehlgeschlagen, in 26 Testdateien.
- 41 Java-Tests bestanden, 0 fehlgeschlagen.
- TypeScript bestanden. ESLint in geänderten TypeScript-Dateien bestanden.
- Der Versionsvergleich und der optimierte Webpack-Build sind bestanden. Die Startvorschau nutzt lokale Fixture-Daten. Das Docker-Produktionsabbild und die vollständige Staging-Infrastruktur sind offen.
- Deutscher Standard trotz US-Browserregion und dunkles Mobilschema · bestanden · Touch-Viewport 393 px, en-US, America/New_York, dunkles Schema, °C
- Tastaturmenü und expliziter Einheitenwechsel · bestanden · Tastaturöffnung, Touch-Auswahl, °F und mph im Wetterkopf
- Explizite Wahl bleibt beim Ortswechsel erhalten · bestanden · Berlin nach Paris im selben Browserkontext
- Arabische Ansicht bleibt im Touch-Viewport lesbar · bestanden · Arabischer Windsektor und RTL
- 34/34 Sprachvarianten mit HTTP 200 und H1. Gleicher lokaler Paris-Datensnapshot, angezeigte aktuelle Temperatur 6 °C. hreflang, kanonische Pfade und RTL sind in den Rohdaten separat erfasst.
- Getestete Breiten in Pixeln: 320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280, 1440, 1536, 1920, 2560. Prüfung bei 820 px × 460 px im Querformat.
- Ein Test simuliert 34 gleichzeitige Konsumenten und genau einen Provider-Forecast-Abruf. Die 34 Browser-Sprachvarianten sind separate SSR-HTTP-Antworten.
- Die Haversine-Referenztests für Brüssel–Austin und Amsterdam–Los Angeles ergeben plausible interkontinentale Entfernungen. Der historische Ausgabefehler in den Spezialansichten bleibt offen.
- Amtliche Warnungen wurden im Live-Browser als Datenquelle angezeigt. Die automatisierten Tests decken unter anderem fehlgeschlagene, unvollständige und veraltete Antworten ab.
- Die 429- und 503-Prüfungen laufen kontrolliert gegen Fixtures oder Mocks. Für den produktiven Paris-Folgeabruf wurde Retry-After protokolliert und kein erneuter Quotenversuch ausgeführt.

## Browser und Bildschirmgrößen

| Umgebung | Seiten | Mit H1 und HTTP 200 | Skriptfehler | Viewport-Messungen | Seitenüberläufe | API-Antworten 429 |
| --- | --- | --- | --- | --- | --- | --- |
| Live-Produktion | 13 | 13 | 0 | 91 | 0 | 18 |
| Lokaler Ausgangsstand | 4 | 4 | 0 | 64 | 0 | 0 |
| Lokaler Kandidat | 13 | 13 | 0 | 91 | 0 | 0 |
| Unteransichten des Kandidaten | 8 | 8 | 0 | 24 | 0 | 0 |
| Optimierter Kandidatenbuild | 4 | 4 | 0 | 64 | 0 | 0 |

## Performance

Einzelabrufe in vier Paris-Sprachen. Live, Dev-Modus und optimierter lokaler Build unterscheiden sich bei Bundles, Verbindung und Cache-Zustand. Vergleichbar sind als Stichprobe die beiden lokalen Dev-Spalten mit demselben Fixture-Profil. Der optimierte Build wurde separat gemessen. Ein fehlender CLS-Messwert wird nicht als Null gewertet. INP und reale Core Web Vitals wurden nicht gemessen.

Der optimierte Vergleichsbuild von 1.41.104 meldete ENOSPC. Der Vorgang wurde beim TypeScript-Schritt beendet, weil der Arbeitsdatenträger fast voll war. Die Werkzeugrichtlinie lehnte das rekursive Aufräumen der temporären Next-Build-Caches ab.

| Median | Live-Produktion | Dev 1.41.104 | Dev 1.41.105 | Lokal optimiert 1.41.105 |
| --- | --- | --- | --- | --- |
| LCP (ms) | 2280 (n=4) | 2354 (n=4) | 3582 (n=4) | 940 (n=4) |
| CLS | 0.001 (n=4) | — (n=0) | — (n=0) | 0 (n=4) |
| TTFB (ms) | 610.9 (n=4) | 1102.3 (n=4) | 2540.75 (n=4) | 438.55 (n=4) |
| Übertragene Skriptbytes | 3739761 (n=4) | 12428320 (n=4) | 11858560 (n=4) | 3754534 (n=4) |

## Abnahmekriterien mit offenen Punkten

| Priorität | Kriterium | Status | Stand |
| --- | --- | --- | --- |
| P0 | Wettertexte, Nullwerte und Provider-Codes | Teilweise geprüft | Paris und internationale Fixtures sind im gemeinsamen Pfad korrigiert. Alle übrigen Adapter und Verbraucher müssen auf fehlende Werte, Schneeregen und Icon-Parität geprüft werden. |
| P0 | Zeitzonen, historische Zeitfenster und lokale Tageswerte | Teilweise geprüft | DST, Datumsgrenze, Sonnenwenden und abgelaufene Hinweise sind durch Fixtures abgedeckt. Spezialdiagramme und alle DST-Darstellungen brauchen eine Ende-zu-Ende-Prüfung. |
| P0 | Geografische Zuordnung | Teilweise geprüft | Sydney und kanonische Dubletten sind zentral abgesichert. Historische Entfernungsangaben aus anderen Ansichten blieben ungeklärt. |
| P0 | Providerlimits, HTTP-Fehler, Warnbehörden und Last-Good | Teilweise geprüft | 429- und 503-Testfälle bestehen. Der Paris-Folgeabruf belegt die aktive Luftqualitäts-Sperre. Der auslösende Provider-Quota-Kontext, die übrigen 429 und die Abdeckung aller Behörden bleiben offen. |
| P1 | Textqualität und Sprachparität | Teilweise geprüft | 34 Vorlagen und parallele Paris-Antworten geprüft. Vollständiges muttersprachliches Lektorat, Regionalfälle und Linkparität der Spezialansichten bleiben offen. |
| P1 | Bilder, Zoom, Touch, Dark Mode und Accessibility | Teilweise geprüft | Screenshots und DOM-Messungen liegen vor. Visuelle Prüfung der gesamten Bildsammlung, physische Geräte, Kontraste, Screenreader und Zoom fehlen. |
| P1 | Indexierung und SEO | Teilweise geprüft | Status, Canonical, hreflang und angepasste Horizonte liegen in der Stichprobe vor. Vollständige Sitemap-, Datenstruktur- und Indexierungsabnahme offen. |
| P1 | Performance und Datenbank-Staging | Teilweise geprüft | Optimierter lokaler Next-Build und Browser-Smoke-Test erfolgreich. Vergleichbarer Staging-Build mit realer Datenbank, Rate-Limit-Telemetrie, INP und reale Felddaten fehlen. |

## Befunde

### WX-01 · P0 · Wettertext und FAQ

- **Orte** Paris, Berlin, London, Tokio, Sydney und New York
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar; 34 Vorlagen im Test
- **Komponente** Wettertext und FAQ
- **Beobachtung** Die Live-Stichprobe zeigte einen trockenen Nachsatz trotz fehlender Regenwahrscheinlichkeit. Die Tages-FAQ konnte die aktuelle Wetterlage übernehmen.
- **Erwartung** Niederschlag nur mit belegten Daten beschreiben. Aktuelle Lage und Tagesprognose klar zuordnen.
- **Reproduktion** Zusammenfassung, Tageszeile und Regenkachel desselben Seitenaufrufs vergleichen.
- **Ursache** Die Fallunterscheidung der Übersetzungsvorlagen verwendete Wahrheitswerte. Null und fehlender Wert führten zum selben Niederschlagskommentar. Die Tages-FAQ las den aktuellen Wettercode.
- **Korrektur** In allen 34 Vorlagen bleibt die Wahrscheinlichkeitsaussage bei fehlenden Werten aus. Die Tages-FAQ verwendet den Tagescode und ergänzt keinen Tagesbereich aus unvollständigen Stunden. Deutsche Wetterbegriffe bleiben grammatisch erhalten. Die Regen-FAQ nennt den verfügbaren Prozentwert direkt. Die Stundenansicht verwendet Niederschlagsmenge, WMO-Code und Abdeckung für Aussagen über Beginn und Pause. Sie datiert einen Wechsel am Folgetag.
- **Dateien** web/src/lib/seo/i18n-seo.ts; web/src/lib/seo/seo-locales-extra.ts; web/src/components/seo/CityWeather.tsx; web/src/lib/weather/city-window.ts
- **Testnachweis** Live-Browser, city-copy-geography.test.ts, lokale Ortsfixtures
- **Status** Im Kandidaten korrigiert

### WX-02 · P0 · Messwertmodell und Provideradapter

- **Orte** Alle Orte mit MET Norway und lückenhaften Providerwerten
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** alle
- **Komponente** Messwertmodell und Provideradapter
- **Beobachtung** Unbekannte Mengen wurden als 0 dargestellt. Bei MET Norway konnte ein Sechsstundenwert als Stundenwert erscheinen. Fehlende Böen wurden mit dem Dauerwind belegt.
- **Erwartung** Dauer, Datenabdeckung und Herkunft erhalten. Eine echte Null bleibt sichtbar.
- **Reproduktion** Drei Modellschritte mit 0 mm, fehlender Messgröße und Sechsstundenwert gegenüberstellen. Dasselbe mit nicht gelieferten Böen prüfen.
- **Ursache** Der MET-Adapter nutzte Null- und Dauerwind-Fallbacks. Der normalisierte Forecast übernahm diese ohne Herkunft pro Messgröße.
- **Korrektur** MET prüft Stundenmengen nach Zeitraum und weist Tagessummen erst bei kompletter Stundenabdeckung aus. Die Normalisierung markiert fehlende, nicht unterstützte, geschätzte und berechnete Felder. Wetterkopf, Tagesdetails, Stundentabelle und Statistik berücksichtigen die Kennzeichnung.
- **Dateien** web/src/app/api/_metno.ts; web/src/lib/types.ts; web/src/lib/weather/readings.ts; web/src/lib/open-meteo.ts; web/src/lib/weathervio-api.ts; web/src/lib/server/weatherapi-short.ts; web/src/components/dashboard/StatsChart.tsx
- **Testnachweis** city-reading-quality.test.ts, _metno.test.ts, WeatherAPI- und Forecast-Integrationstests
- **Status** Teilweise. Andere Spezialansichten und Legacy-Verbraucher benötigen eine vollständige Feldprüfung

### WX-03 · P0 · Wetterzustand, Bewölkung, Symbole

- **Orte** London und Orte mit MET Norway
- **URL** [/de/weather/united-kingdom/london](https://weathervio.com/de/weather/united-kingdom/london)
- **Sprachen** de; zentraler Adapter
- **Komponente** Wetterzustand, Bewölkung, Symbole
- **Beobachtung** London war im aktuellen Aufruf bei 97 % bereits als bewölkt beschriftet. Der historische Fall mit 96 % und teilweiser Bewölkung war mit einem MET-Fixture reproduzierbar.
- **Erwartung** Bei einer nicht niederschlagsbezogenen Lage stimmt der aktuelle Wolkentext mit der zeitgleichen Bewölkung überein.
- **Reproduktion** Aktuellen MET-Symbolcode partlycloudy mit 96 % Bewölkung einspeisen. Regen- und Nebelcodes getrennt prüfen.
- **Ursache** MET-Symbole beschreiben einen Zeitraum. Die Bewölkung stammt aus dem Zeitpunktfeld. Die Codes lagen zusätzlich in zwei Tabellen vor.
- **Korrektur** Aktuelle Wolkenzustände werden im MET-Adapter anhand des zeitgleichen Wolkenanteils präzisiert. Beide MET-Pfade verwenden dieselbe Symboltabelle. Leichter Regen hat den passenden WMO-Code 61.
- **Dateien** web/src/app/api/_metno.ts; web/src/lib/met-symbols.ts
- **Testnachweis** city-reading-quality.test.ts, MET-Regressionstests
- **Status** Teilweise. Für Schneeregen und alle Provider-Codefamilien fehlt die vollständige Icon-, Text- und A11y-Abnahme

### TIME-01 · P0 · Wetterauffälligkeiten und Zeitfenster

- **Orte** Sydney, Tokio, Berlin; internationale Datumsgrenze
- **URL** [/de/weather/australia/sydney](https://weathervio.com/de/weather/australia/sydney)
- **Sprachen** de und gemeinsame Zeitlogik
- **Komponente** Wetterauffälligkeiten und Zeitfenster
- **Beobachtung** Windspitzen konnten ohne Datum angezeigt werden. Die generische Aussage über trockenes Tageswetter konnte unvollständige Stunden auswerten. Das genaue historische Fenster 19:00–00:00 trat live nicht erneut auf.
- **Erwartung** Zukünftige Aussagen haben einen lokalen Kalendertag und eine belegte, zusammenhängende Zeitspanne.
- **Reproduktion** Abendzeit in Sydney und Modellstunden vom nächsten Morgen einspeisen. Berlin mit 23- und 25-Stunden-Tagen und Kiritimati prüfen.
- **Ursache** Zeitstempel wurden als Zeichenketten verglichen. Es gab einen Rückgriff auf alte Stunden, wenn keine zukünftigen vorlagen.
- **Korrektur** Zeitfenster verwenden absolute Instanzen und Ortszeitzone. Modellhinweise mit Zeitbezug tragen Datum und Ablauf. Fehlende Mengen und Lücken unterbinden ungesicherte Trocken- oder Summenaussagen.
- **Dateien** web/src/lib/weather/local-time.ts; web/src/lib/weather/insights/engine.ts; web/src/components/weather/WeatherInsightList.tsx
- **Testnachweis** DST-, Datumsgrenzen- und Insight-Tests
- **Status** Im geprüften Kernpfad korrigiert. Umstellungsfall in allen Diagramm- und Spezialansichten offen

### SUN-01 · P1 · Sonnenauf- und -untergang

- **Orte** Paris, deutsche Ortsseiten, Longyearbyen als Fixture
- **URL** [/de/weather/germany/berlin](https://weathervio.com/de/weather/germany/berlin)
- **Sprachen** alle; Ortszeitzone
- **Komponente** Sonnenauf- und -untergang
- **Beobachtung** MET Norway lieferte in der Stichprobe keine Sonnenzeiten.
- **Erwartung** Für gültige Koordinaten und ein lokales Datum Sonnenzeiten berechnen und kennzeichnen. Polarzustände gesondert darstellen.
- **Reproduktion** Sonnenzeiten aus dem Eingangssnapshot entfernen. Berlin im Dezember und Longyearbyen an beiden Sonnenwenden testen.
- **Ursache** Der MET-Transport bot kein astronomisches Ergebnis. Die Anzeige hatte zuvor keinen providerunabhängigen Rechenpfad.
- **Korrektur** Die gemeinsame Normalisierung ergänzt fehlende Zeiten mit vorhandener NOAA-Sonnenpositionsrechnung und dem astronomischen Standardhorizont. Bereits gelieferte Werte bleiben erhalten.
- **Dateien** web/src/lib/weather/solar-position.ts; web/src/lib/weather/sun-events.ts; web/src/lib/open-meteo.ts; web/src/lib/server/weatherapi-short.ts
- **Testnachweis** city-reading-quality.test.ts und lokale Screenshots. USNO-Horizontdefinition im Quellenverzeichnis.
- **Status** Im Kandidaten korrigiert. Astronomische Genauigkeit an Gelände-Horizonten nicht modelliert

### UV-01 · P1 · UV-Kacheln und Tagesdetails

- **Orte** Sydney, Tokio und andere Orte mit Teilabdeckung
- **URL** [/de/weather/australia/sydney](https://weathervio.com/de/weather/australia/sydney)
- **Sprachen** alle
- **Komponente** UV-Kacheln und Tagesdetails
- **Beobachtung** Ein Wert nahe 0 konnte ohne erkennbaren Zeitbezug als Tagesinformation gelesen werden.
- **Erwartung** Aktuellen Wert, Tagesmaximum, Herkunft und nur bei Übereinstimmung die Stunde des Maximums zeigen.
- **Reproduktion** Fehlende Solar- und UV-Felder im Fixture prüfen. Tagesmaximum mit den Stundenwerten abgleichen.
- **Ursache** Die Heute-Kachel verwendete einen pauschal bezeichneten Tageswert. Fehlende Werte konnten auf 0 fallen.
- **Korrektur** Zwei getrennte Werte mit Schätz- und Abdeckungskennzeichnung. Eine Stunde erscheint nur, wenn der Stundenwert dem verfügbaren vollständigen Tagesmaximum entspricht.
- **Dateien** web/src/components/seo/CityWeather.tsx; web/src/components/seo/CityForecastDays.tsx; web/src/lib/weather/readings.ts
- **Testnachweis** Meteorologische Fixtures und Responsive-Stichprobe
- **Status** Im Kandidaten korrigiert. Manuelle UV-Prüfung aller Spezialansichten offen

### RANGE-01 · P1 · Überschrift, Navigation, Metadaten und Diagramme

- **Orte** Alle Orte und langfristige Unteransicht
- **URL** [/de/weather/france/paris/14-days](https://weathervio.com/de/weather/france/paris/14-days)
- **Sprachen** alle
- **Komponente** Überschrift, Navigation, Metadaten und Diagramme
- **Beobachtung** Die aktuelle Produktion passte kurze Horizonte bereits an. Der alte Routensuffix begrenzte aber die sichtbare Langfristansicht auf 14, auch bei 16 bereitstehenden Tagen.
- **Erwartung** Tatsächlich vorhandenen Zeitraum über alle Beschriftungen konsistent anzeigen.
- **Reproduktion** Lokale Vorschau mit 16 Tagen öffnen; Vergleich mit der Quelle im Live-Browser bei MET Norway.
- **Ursache** Gemeinsamer Prognoseabruf und eine zusätzliche feste Begrenzung für die Langfristansicht waren getrennt implementiert.
- **Korrektur** Die indexierte Route bleibt gleich und zeigt die tatsächlich verfügbaren Tage. Temperaturkurven enden vor einer Zeitlücke und kürzere Ausschnitte erhalten eine passende Dauer.
- **Dateien** web/src/lib/seo/forecast-metadata.ts; web/src/components/seo/CityWeather.tsx; web/src/lib/weather/city-window.ts
- **Testnachweis** forecast-metadata.test.ts, forecast-horizon.test.ts, Browser-Unteransichten
- **Status** Im Kandidaten korrigiert

### I18N-01 · P1 · Orts- und Ländertexte

- **Orte** London, New York, Paris, kleinere Orte
- **URL** [/de/weather/united-kingdom/london](https://weathervio.com/de/weather/united-kingdom/london)
- **Sprachen** de, fr, ar und 34 veröffentlichte Sprachen
- **Komponente** Orts- und Ländertexte
- **Beobachtung** Die historischen Präpositionsfehler sind im gemeinsamen Code nachweisbar. Die französische Typografieprüfung meldete außerdem einen Apostroph im Meeresdatentext. In der schmalen arabischen Paris-Ansicht standen anfangs WSW und km/h im Wetterkopf.
- **Erwartung** Lokalisierte Länderformen, korrektes Deutsch und verständliche Einheiten in RTL.
- **Reproduktion** Länderlinks unter Entdecken prüfen. Alle Vorlagen mit und ohne Regenwahrscheinlichkeit auswerten.
- **Ursache** Ein Ländername war ohne grammatische Form in Satzteile eingesetzt. Deutsche Wetterzustände wurden pauschal kleingeschrieben.
- **Korrektur** Länderlink verwendet geprüfte Formen für die betroffenen Länder. Bei nicht hinterlegter französischer Form verwendet der Link eine lokalisierte inhaltliche Bezeichnung mit Ländernamen. Deutsche und arabische Wettertexte benutzen die passenden Wetter- und Einheitenausgaben. Arabische Wetterdetailtexte und Kacheln verwenden ausgeschriebene Windsektoren sowie die arabische metrische Einheit. Die kompakte Symbolrose in anderen Produkten bleibt separat.
- **Dateien** web/src/lib/seo/city-country-label.ts; web/src/lib/seo/i18n-seo.ts; web/src/lib/seo/new-views-locales.ts; web/src/components/seo/CityWeather.tsx; web/src/lib/units.ts
- **Testnachweis** 34 Vorlagen, 34 lokale Parallelabrufe und Typografieprüfung
- **Status** Teilweise. Vollständiges muttersprachliches Lektorat offen. Hindi ist nicht veröffentlicht

### CACHE-01 · P1 · Normalisierter Cache, SSR und Sprache

- **Orte** Paris in allen 34 Sprachvarianten
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** alle
- **Komponente** Normalisierter Cache, SSR und Sprache
- **Beobachtung** Live können separate ISR-Seiten unterschiedliche alte Modellstände enthalten. Der frühere sprachabhängige Ortszeitunterschied ließ sich mit einer identischen lokalen Fixture reproduzierbar ausschließen.
- **Erwartung** Bei demselben Snapshot stimmen Messwerte und Ortstag in jeder Sprache überein.
- **Reproduktion** Alle 34 URLs gleichzeitig mit derselben eingefrorenen Fixture aufrufen und Cache-Test mit 34 Konsumenten ausführen.
- **Ursache** Der Daten-Cache war bereits sprachunabhängig. Getrennte HTML-Seitencaches erklären mögliche Abweichungen zwischen unterschiedlichen Snapshots.
- **Korrektur** Der normalisierte Orts-Cache erhält einen versionsbezogenen Schlüssel für das neue Feldschema und bewahrt die Zeit des letzten erfolgreichen Datensatzes. Bestehende Deduplizierung und maximale Last-Good-Altergrenzen bleiben wirksam.
- **Dateien** web/src/lib/seo/air-cached.ts; web/src/lib/seo/air-cached.test.ts
- **Testnachweis** candidate-locales.json, 34 Cache-Konsumenten über einen Provideraufruf im Test
- **Status** Gleicher Snapshot nachgewiesen. Produktions-ISR der 34 Sprachseiten greift zu unterschiedlichen Zeiten auf den gemeinsamen Snapshot zu

### CLM-01 · P1 · Stadtporträt und Klimabeschreibung

- **Orte** Sydney und Orte ohne belastbares Porträt
- **URL** [/de/weather/australia/sydney](https://weathervio.com/de/weather/australia/sydney)
- **Sprachen** de, en und gemeinsame Geografievorlage
- **Komponente** Stadtporträt und Klimabeschreibung
- **Beobachtung** Das Sydney-Porträt bezeichnete Sommer als warm und feucht. Ein weiterer Absatz behauptete aufgrund des Breitengrades häufig trockene Sommer.
- **Erwartung** Lokales Porträt und abgeleitete Aussagen widersprechen sich nicht.
- **Reproduktion** Die beiden Absätze im selben Live-Aufruf lesen und mit Stationsdaten vergleichen.
- **Ursache** Die generische Klimavorlage leitete Niederschlagscharakter aus der Breitenzone ab.
- **Korrektur** Ortsseiten verwenden in der allgemeinen Einleitung die belegbaren Koordinaten und Hemisphäreninformationen. Vorhandene Ortsprofile bleiben sichtbar.
- **Dateien** web/src/lib/seo/city-climate-intro.ts; web/src/lib/seo/city-page-locales.ts; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Live-Snapshot Sydney, Bureau of Meteorology Observatory Hill, Geografie-Regressionstest
- **Status** Widerspruch korrigiert. Ortsprofile im Gesamtkatalog nicht einzeln klimatologisch verifiziert

### GEO-01 · P0 · Nahe gelegene Orte

- **Orte** Sydney, Paris und weltweit
- **URL** [/de/weather/australia/sydney](https://weathervio.com/de/weather/australia/sydney)
- **Sprachen** de, en und gemeinsame Ortsliste
- **Komponente** Nahe gelegene Orte
- **Beobachtung** Sydney zeigte Pakenham und Craigieburn. Paris zeigte doppelte kanonische Ziele für das 10. und 11. Arrondissement.
- **Erwartung** Luftlinienradius, nächste Orte zuerst und ein Eintrag pro kanonischer URL.
- **Reproduktion** Die Nahbereichsliste im Browser öffnen und kanonische Ziele mit Geokoordinaten vergleichen.
- **Ursache** Die Datenbankabfrage erweitert den Kandidatenradius. Danach sortierten Wetterunterschiede die geographischen Links um. Objektidentität verhinderte keine doppelten URLs.
- **Korrektur** Kandidaten werden im gemeinsamen Stadtrenderer nach Distanz geordnet, auf maximal 150 km begrenzt und anhand kanonischer Pfade dedupliziert. Der erste Radius ist 60 km. Entfernung erscheint mit gewählter Einheit.
- **Dateien** web/src/lib/seo/city-neighbors.ts; web/src/lib/geo-rank.ts; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Live-Dubletten und Ausreißer, city-copy-geography.test.ts sowie lokale Fixture mit Sydney und Pakenham
- **Status** Im Kandidaten korrigiert. Aliasbeziehungen mit verschiedenen kanonischen URLs nur bei belegter Identität zusammenführen

### GEO-02 · P0 · Automatische Entfernungsangaben

- **Orte** Brüssel/Austin und Amsterdam/Los Angeles
- **URL** [/de/weather-compare](https://weathervio.com/de/weather-compare)
- **Sprachen** de; geografischer Kern
- **Komponente** Automatische Entfernungsangaben
- **Beobachtung** Die genannten historischen Entfernungswerte konnten anhand der verwendeten Distanzfunktion nicht reproduziert werden.
- **Erwartung** Interkontinentale Orte erhalten interkontinentale Luftlinienentfernungen.
- **Reproduktion** Die gemeldeten Referenzkombinationen im Regressionstest mit den tatsächlichen Koordinaten berechnen.
- **Ursache** Die Haversine-Funktion im Vergleichskontext liefert plausible Werte. Eine fehlerhafte historische Ortsauflösung oder Textverknüpfung bleibt ungeklärt.
- **Korrektur** Referenztests für die gemeldeten Paare gesichert. Radiusprüfung für die Ortsdetailseiten greift auf dieselbe mathematische Distanzdefinition zurück.
- **Dateien** web/src/lib/seo/compare-context.ts; web/src/lib/geo-rank.ts; web/src/lib/seo/city-copy-geography.test.ts
- **Testnachweis** Referenztests. Kein vollständiger historischer Snapshot der Vergleichs- und Themenansichten vorhanden.
- **Status** Offen. Gesamtabnahme der betroffenen Vergleichs- und Reiseoberflächen

### GEO-03 · P1 · Flughäfen

- **Orte** New York und London
- **URL** [/de/weather/united-states/new-york-city](https://weathervio.com/de/weather/united-states/new-york-city)
- **Sprachen** de, en und gemeinsame Flughafenliste
- **Komponente** Flughäfen
- **Beobachtung** New York zeigte Stewart (88 km) vor LaGuardia (13 km). London zeigte ebenfalls Entfernungen außerhalb ihrer Sortierreihenfolge.
- **Erwartung** Angezeigte Flughäfen mit gültigem IATA-Link nach Luftlinie ausgeben.
- **Reproduktion** Flughafenliste öffnen und die angezeigten Entfernungen vergleichen.
- **Ursache** Flughafengröße und Hub-Eigenschaft bestimmten Auswahl und sichtbare Reihenfolge.
- **Korrektur** Die bestehende Auswahl geeigneter Flughäfen bleibt erhalten. Die Anzeige ordnet die gewählte Menge nach Distanz und übernimmt die Einheiteneinstellung.
- **Dateien** web/src/components/seo/NearbyAirports.tsx; web/src/lib/seo/airports.ts
- **Testnachweis** Live-Browser und Kandidaten-Fixture
- **Status** Im Kandidaten korrigiert

### REC-01 · P2 · Weltweite Empfehlungen

- **Orte** Paris, Berlin, London, Tokio, Sydney und New York
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** alle
- **Komponente** Weltweite Empfehlungen
- **Beobachtung** Die feste SSR-Auswahl wurde nach Hydration zufällig ersetzt und erzeugte für ihre Live-Temperaturen eine zusätzliche Brief-Abfrage.
- **Erwartung** Nachweisbare Wetterähnlichkeit aus ohnehin vorhandenen Daten.
- **Reproduktion** Weltweite Vorschläge über mehrere Städte und Netzwerktraces vergleichen.
- **Ursache** Der Abschnitt verwendete einen globalen Standardpool und lud seine Daten unabhängig von den vorhandenen Rankings.
- **Korrektur** Die Hauptansicht verwendet die schon geladenen Brief-Werte und reiht ausländische Orte nach Temperaturabstand. Bei fehlender Grundlage entfällt der Abschnitt. Prognosevarianten ohne Ranking-Daten laden dafür keine weiteren Briefs.
- **Dateien** web/src/components/seo/CityWeather.tsx; web/src/components/seo/SeoWorldStrip.tsx
- **Testnachweis** Codepfad und Browser-Netzwerkprotokoll
- **Status** Im Kandidaten korrigiert. Saisonale und klimatische Relevanz außerhalb der aktuellen Temperatur nicht bewertet

### OPS-01 · P0 · HTTP 429, 503 und Backoff

- **Orte** Orte mit Quoten- und Providerfehlern
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** gemeinsamer Datenpfad
- **Komponente** HTTP 429, 503 und Backoff
- **Beobachtung** Frühere 429-Beispiele sind bekannt. Die Live-Stichprobe bildet einen begrenzten Zeitraum ab und trennt keine historischen Grenzschichten ohne zusätzliche Telemetrie. Der Paris-Einzelabruf bestätigte HTTP 429 mit JSON-Code rate_limited und Retry-After von 2133 Sekunden. Am 28. Dezember antwortete derselbe Endpunkt mit HTTP 429 und x-circuit-open 2033 Sekunden.
- **Erwartung** Provider- und eigene Limits differenzieren, Retry-After einhalten, keine erfundenen Daten.
- **Reproduktion** Lokale API-Tests der Forecast-, Air- und Briefs-Routen ausführen. Live-Abrufe gedrosselt protokollieren.
- **Ursache** Der Dienst hat getrennte Nginx-, Java- und Providergrenzen. Ein externer Status allein identifiziert ohne Header oder Serverkorrelation nicht jede Ursache. Der Header bestätigt für den Folgeabruf die aktive Sperre im Webprozess für den Open-Meteo-Luftqualitätspfad. Der konkrete Auslöser der vorausgehenden Upstream-Drosselung und die Ursache der übrigen 429-Proben bleiben offen.
- **Korrektur** Bestehende Budgets, Breaker und Recency-Prüfungen beibehalten. Die optionale Empfehlungsabfrage entfällt im zentralen Stadtpfad. Eine direkt weitergereichte 429-Antwort trägt nun x-upstream-status. Bei bereits geöffneter Provider-Sperre gilt weiterhin x-circuit-open. Retry-After wird weitergereicht.
- **Dateien** web/src/app/api/forecast/route.ts; web/src/lib/seo/air-cached.ts; web/src/lib/request-dedupe.ts; deploy/nginx.conf; api/src/main/java/com/weathervio/api/observability/RateLimitFilter.java
- **Testnachweis** Route-Tests plus Java-Tests und Browser-Antwortstatus production-followup.json und production-air-recheck.json.
- **Status** Offen. Gesamtlast, Grenzschicht historischer 429 und produktive Cache-Hit-Rate nicht nachgestellt

### SRC-01 · P1 · Forecast-Quelle und Aktualisierung

- **Orte** Alle Orte und Fallbacks
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** alle
- **Komponente** Forecast-Quelle und Aktualisierung
- **Beobachtung** MET Norway war in der Live-Übersicht korrekt bezeichnet. Die Zeit des letzten erfolgreichen Abrufs war bei frischen SSR-Forecasts häufig unsichtbar.
- **Erwartung** Provider, Horizont und überprüfbaren Zeitpunkt zusammen anzeigen.
- **Reproduktion** Quellenzeile, FAQ und dieselben Angaben nach einer absichtlichen Cache-Übernahme vergleichen.
- **Ursache** Der Zeitstempel wurde im Ortscache gespeichert, aber bei der erstmaligen frischen Rückgabe teilweise nicht in die Anzeige übernommen.
- **Korrektur** Der Zeitpunkt des erfolgreichen Normalisierungslaufs wird als provenance weitergegeben. Vorherige Zeit bleibt bei Last-Good erhalten. Berechnete Sonnenzeiten und geschätzter UV-Index sind markiert.
- **Dateien** web/src/lib/seo/air-cached.ts; web/src/components/weather/ForecastAvailability.tsx
- **Testnachweis** Cache-Tests und Kandidatenscreenshots
- **Status** Teilweise. Ende-zu-Ende-Quellenverfolgung aller Spezialansichten offen

### WARN-01 · P0 · Amtliche Warnungen

- **Orte** Tokio, Peniche, Sydney sowie allgemeiner Warnpfad
- **URL** [/de/weather/japan/tokyo](https://weathervio.com/de/weather/japan/tokyo)
- **Sprachen** de; gemeinsamer Client
- **Komponente** Amtliche Warnungen
- **Beobachtung** Der Produktionsbrowser löst den Warnladezustand in den geprüften Orten auf. Sydney meldet unvollständige Abdeckung. Alte Zeitstempel wurden wie ein Abruffehler behandelt.
- **Erwartung** Geladen, bestätigt, unvollständig, nicht unterstützt und veraltet unterscheidbar. Keine Entwarnung nach fehlgeschlagenem Abruf.
- **Reproduktion** Live-Ort und eine API-Antwort mit altem Prüfzeitpunkt prüfen.
- **Ursache** Die Clientvalidierung verwarf bei alten Zeitstempeln die Zeitinformation zusammen mit dem Erfolgsstatus.
- **Korrektur** Staler Zustand behält die Zeit des letzten bestätigten Abrufs und zeigt die Wiederholungsfunktion. Ein alter Prüfstand gilt weiterhin nicht als Entwarnung.
- **Dateien** web/src/lib/warnings.ts; web/src/lib/use-official-warnings.ts; web/src/components/weather/WarningStatus.tsx
- **Testnachweis** Live-Browser plus Warnungs- und Komponententests
- **Status** Breit nachgewiesen. Jede weltweite Warnbehörde einzeln und alle Alterungsszenarien in Staging offen

### DES-01 · P1 · Ansicht und responsive Darstellung

- **Orte** Paris, Berlin, Marburg, Frankfurt, London, New York, Tokio, Sydney, Tunis und Dubai
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar
- **Komponente** Ansicht und responsive Darstellung
- **Beobachtung** Schmale Größen und RTL wurden gesondert gemessen. Layout- und Browserergebnisse stehen in der Matrix.
- **Erwartung** Keine unbeabsichtigten Seitenüberläufe und lesbare Beschriftungen bei allen untersuchten Breiten.
- **Reproduktion** Ansichten in der Browser-Matrix laden und nach Navigation und Hydration vermessen.
- **Ursache** Lange kombinierte Messinformationen und Orte brauchen umbrechende Kacheln. Datenlücken dürfen keine Zahlenplatzhalter erzeugen.
- **Korrektur** Bestehende Komponenten führen optionale Messwerte konditional. Heute-Karte ordnet sechs Werte passend an. Tabellen und Ortsdistanzen testen kompakte Platzverhältnisse.
- **Dateien** web/src/components/weather/TodayConditions.tsx; web/src/components/seo/CityHourlyTable.tsx; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Browser-Matrix und Screenshots
- **Status** Teilweise. Vollständige Zoom-, Touch-, Dark-Mode- und Geräteabnahme offen

### IMG-01 · P1 · Ortsporträtbild und Quelle

- **Orte** Stadtbilder auf den Live-Stichproben
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar
- **Komponente** Ortsporträtbild und Quelle
- **Beobachtung** Paris, London und Sydney zeigten Bild und Herkunftsangabe. Die Stichprobe deckt keine weltweite Zuordnung aller vorhandenen Bilddateien ab.
- **Erwartung** Das Bild zeigt den Ort, und die neutrale Wetterdarstellung übernimmt bei fehlendem Bild.
- **Reproduktion** Bilder und Alternativtexte pro repräsentativer Seite prüfen und eine fehlende Datei simulieren.
- **Ursache** Die vorhandene Bildzuordnung kommt aus einem separaten, ortsbezogenen Speicherpfad. Die erneute Einzelfallprüfung eines Fotos benötigt stabile Ortsidentität.
- **Korrektur** Bestehende Bildlogik und Credits weiterverwendet. Lesbarkeit wurde in den Browser-Screenshots geprüft.
- **Dateien** web/src/components/weather/WeatherHero.tsx; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Browser-Screenshots. Keine umfassende Foto-Lizenz- und Bildzuordnungsprüfung.
- **Status** Offen für seltene Orte, fehlende Bilder und Mehrdeutigkeit weltweit

### UNIT-01 · P1 · Einheiten und Tageswerte

- **Orte** Paris und deutsche Ansichten mit abweichender Browserregion
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de und gemeinsame Formatierung
- **Komponente** Einheiten und Tageswerte
- **Beobachtung** 1.41.104 respektierte eine gespeicherte Präferenz. Ohne Präferenz konnte ein en-US-Browser unabhängig von der deutschen Seite Fahrenheit auswählen.
- **Erwartung** Deutsche Standards metrisch. Explizite Wahl bleibt erhalten.
- **Reproduktion** Deutsche Seite mit Browserregion US laden, dann Maßeinheit wechseln und Route wechseln.
- **Ursache** Der Browserregion-Fallback war unabhängig von der aktiven deutschen Sprache.
- **Korrektur** Die deutsche Ansicht nutzt ohne explizite Wahl das metrische System. Weitere Ortswerte, Distanzen und Flughäfen sind im Einheitenwechsel enthalten.
- **Dateien** web/src/lib/location-context.tsx; web/src/components/seo/NearbyAirports.tsx; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Location-Tests und vorhandene interaktive Produktionsevidenz. Kandidaten-Interaktionen separat ausgewiesen.
- **Status** Teilweise. Einheiten-E2E für jede Spezialansicht offen

### SEO-01 · P1 · Kanonizität, Navigation und Metadaten

- **Orte** 77 Ortsfälle, alle 34 Paris-Sprachen
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar, 34 SSR-Varianten
- **Komponente** Kanonizität, Navigation und Metadaten
- **Beobachtung** Verdächtige Links wurden direkt im Browser geprüft. Longyearbyen unter Norwegen löste nicht auf; Djerba wurde über Houmt Souk geprüft. HTML-Antworten müssen bei Streaming auch einen gerenderten H1 enthalten. Die kanonische Longyearbyen-Route unter /svalbard-jan-mayen/ antwortete im Folgeabruf mit HTTP 200. Die Morgen- und Wochenend-Metadaten enthalten teilweise allgemeine astronomische Einleitungen. Der isolierte Next-Build protokolliert außerdem Warnungen zu fehlendem metadataBase bei Teilen der statischen Seitengenerierung. Die betroffenen URLs wurden noch nicht vollständig zugeordnet.
- **Erwartung** Kanonische Sprache und Zielort erhalten. Fehlende Daten sollen keine falschen Prognoseangaben erzeugen.
- **Reproduktion** HTTP, Canonical, hreflang, Seitentitel und H1 prüfen. Ortsaliases als eigene Route prüfen.
- **Ursache** Renderfehler wurden im isolierten Fixture durch einen unerwarteten Region-Antworttyp sichtbar. Manche Zusatzlinks waren bewusst auf die englische Route begrenzt. Die englischen Einstiegslinks zu Outdoor-Wetter und Wetter-FAQ sind eine dokumentierte Produktentscheidung. Die übrigen Sprachfassungen bleiben bis zur Freigabe ihrer Indexierung aus dieser Verlinkung ausgenommen.
- **Korrektur** Region-Metadaten prüfen die Form der Antwort. Prognosemetadaten verwenden den verfügbaren Horizont. Eine vollständige Linkparität wurde noch nicht freigegeben.
- **Dateien** web/src/lib/api/places.ts; web/src/lib/seo/forecast-metadata.ts; web/src/components/seo/CityWeather.tsx
- **Testnachweis** Ortsinventar, Browser-Matrix, Parallelabruf
- **Status** Teilweise. Sitemap-, Spezialrouten- und absichtliche Sprachgates separat abnehmen

### A11Y-01 · P1 · Accessibility und Diagramme

- **Orte** Browser-Stichprobe und wahrnehmbare Messgrößen
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar
- **Komponente** Accessibility und Diagramme
- **Beobachtung** Semantische Tabellen und Messgrößen wurden geprüft. Automatische Checks erfassen weder die vollständige Screenreader-Ansage noch jeden Kontrast auf Ortsfotos.
- **Erwartung** Fehlende Werte und zeitliche Zuordnung sind für alle Nutzenden verständlich.
- **Reproduktion** Browser-Matrix und Komponententests ausführen, anschließend Sprachansagen und Tastaturbindung auf Geräten prüfen.
- **Ursache** Fehlende Felder waren zum Teil als formal gültige Null dargestellt. Alte Modellhinweise hatten keinen ablaufenden Anzeigezustand.
- **Korrektur** Tabellen lassen unvollständige Daten erkennbar aus. Fehlende Windwerte erzeugen keinen Punkt im Statistikdiagramm. Geprüfte Datumskohorten und Warnzustände sind semantisch beschriftet.
- **Dateien** web/src/components/seo/CityHourlyTable.tsx; web/src/components/dashboard/StatsChart.tsx; web/src/components/weather/WarningStatus.tsx
- **Testnachweis** Komponententests und DOM-Zählungen
- **Status** Teilweise. Manuelle Screenreader-, Kontrast-, Zoom- und Fokusabnahme offen

### PERF-01 · P1 · LCP, CLS, TTFB, Requests und Clientcode

- **Orte** Paris live und reproduzierbar in zwei lokalen Versionen
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** de, en, fr, ar
- **Komponente** LCP, CLS, TTFB, Requests und Clientcode
- **Beobachtung** Einzelmessungen aus Live-Browser und lokalem Fixture erfassen Labordaten mit variierendem Cache- und Startzustand.
- **Erwartung** Verlässlicher Vorher-Nachher-Vergleich unter gleichen Bedingungen. Keine erhebliche Regression.
- **Reproduktion** Beide Versionen mit denselben Fixtures, Browsergrößen und Labormetriken vergleichen.
- **Ursache** SSR-Wärme und Netzlaufzeit beeinflussen einzelne Werte. Live- und Dev-Server haben andere Bundles.
- **Korrektur** Optionaler Brief-Request für die weltweiten Vorschläge entfällt im Stadtpfad. Zahlen und Quellen bleiben lokal genutzt. Messwerte sind ungefiltert über die Evidenzdateien einsehbar.
- **Dateien** web/src/components/seo/SeoWorldStrip.tsx; web/src/lib/seo/air-cached.ts; auswertung/ortsseiten-review/audit.mjs
- **Testnachweis** Produktions- und lokale Performance-Stichproben im Bericht build-local.log und build-baseline.log.
- **Status** Teilweise geprüft. Optimierter Kandidatenbuild mit Browser-Smoke-Test erfolgreich. Der optimierte Vergleichsbuild von 1.41.104 meldete ENOSPC. Der Vorgang wurde beim TypeScript-Schritt beendet, weil der Arbeitsdatenträger fast voll war. Die Werkzeugrichtlinie lehnte das rekursive Aufräumen der temporären Next-Build-Caches ab. Unter vergleichbaren Bedingungen ist daher nur die lokale Dev-Stichprobe vorhanden. INP und reale Felddaten fehlen.

### REL-01 · P1 · Releaseprüfung

- **Orte** Gemeinsame Ortsseiten
- **URL** [/de/weather/france/paris](https://weathervio.com/de/weather/france/paris)
- **Sprachen** alle
- **Komponente** Releaseprüfung
- **Beobachtung** Der Versionsprüfer akzeptierte nur zwei Stellen je Versionssegment. Die aktive Version 1.41.104 hat eine dreistellige Patchnummer.
- **Erwartung** Releaseversionsfelder stimmen überein und die Kandidatenversion liegt über dem Produktionsstand.
- **Reproduktion** check-release.mjs mit dem exakten Produk­tionscommit als RELEASE_BASE_SHA ausführen.
- **Ursache** Der Prüfer beschränkte Segmente auf zwei Stellen und verglich Versionen als Zahl zur Basis 100.
- **Korrektur** Semantische Versionssegmente werden ganzzahlig und einzeln verglichen.
- **Dateien** web/scripts/check-release.mjs; web/package.json; web/package-lock.json; web/src/lib/version.ts
- **Testnachweis** Release-Check 1.41.105 gegen e3b9498b bestanden.
- **Status** Im Kandidaten korrigiert

## Geprüfte Orte

| Ort | URL | HTTP |
| --- | --- | --- |
| Berlin | [https://weathervio.com/de/weather/germany/berlin](https://weathervio.com/de/weather/germany/berlin) | 200 |
| Frankfurt am Main | [https://weathervio.com/de/weather/germany/frankfurt-am-main](https://weathervio.com/de/weather/germany/frankfurt-am-main) | 200 |
| Hamburg | [https://weathervio.com/de/weather/germany/hamburg](https://weathervio.com/de/weather/germany/hamburg) | 200 |
| München | [https://weathervio.com/de/weather/germany/munich](https://weathervio.com/de/weather/germany/munich) | 200 |
| Köln | [https://weathervio.com/de/weather/germany/koln](https://weathervio.com/de/weather/germany/koln) | 200 |
| Marburg an der Lahn | [https://weathervio.com/de/weather/germany/marburg-an-der-lahn](https://weathervio.com/de/weather/germany/marburg-an-der-lahn) | 200 |
| Gießen | [https://weathervio.com/de/weather/germany/giessen](https://weathervio.com/de/weather/germany/giessen) | 200 |
| Cölbe | [https://weathervio.com/de/weather/germany/colbe](https://weathervio.com/de/weather/germany/colbe) | 200 |
| Butzbach | [https://weathervio.com/de/weather/germany/butzbach](https://weathervio.com/de/weather/germany/butzbach) | 200 |
| Kassel | [https://weathervio.com/de/weather/germany/kassel](https://weathervio.com/de/weather/germany/kassel) | 200 |
| Berlin-Mitte | [https://weathervio.com/de/weather/germany/mitte](https://weathervio.com/de/weather/germany/mitte) | 200 |
| Prenzlauer Berg | [https://weathervio.com/de/weather/germany/prenzlauer-berg](https://weathervio.com/de/weather/germany/prenzlauer-berg) | 200 |
| Kreuzberg | [https://weathervio.com/de/weather/germany/kreuzberg](https://weathervio.com/de/weather/germany/kreuzberg) | 200 |
| Paris | [https://weathervio.com/de/weather/france/paris](https://weathervio.com/de/weather/france/paris) | 200 |
| Lyon | [https://weathervio.com/de/weather/france/lyon](https://weathervio.com/de/weather/france/lyon) | 200 |
| Marseille | [https://weathervio.com/de/weather/france/marseille](https://weathervio.com/de/weather/france/marseille) | 200 |
| London | [https://weathervio.com/de/weather/united-kingdom/london](https://weathervio.com/de/weather/united-kingdom/london) | 200 |
| Manchester | [https://weathervio.com/de/weather/united-kingdom/manchester](https://weathervio.com/de/weather/united-kingdom/manchester) | 200 |
| Rom | [https://weathervio.com/de/weather/italy/rome](https://weathervio.com/de/weather/italy/rome) | 200 |
| Barcelona | [https://weathervio.com/de/weather/spain/barcelona](https://weathervio.com/de/weather/spain/barcelona) | 200 |
| Madrid | [https://weathervio.com/de/weather/spain/madrid](https://weathervio.com/de/weather/spain/madrid) | 200 |
| Amsterdam | [https://weathervio.com/de/weather/netherlands/amsterdam](https://weathervio.com/de/weather/netherlands/amsterdam) | 200 |
| Zürich | [https://weathervio.com/de/weather/switzerland/zurich](https://weathervio.com/de/weather/switzerland/zurich) | 200 |
| Wien | [https://weathervio.com/de/weather/austria/vienna](https://weathervio.com/de/weather/austria/vienna) | 200 |
| Oslo | [https://weathervio.com/de/weather/norway/oslo](https://weathervio.com/de/weather/norway/oslo) | 200 |
| Tromsø | [https://weathervio.com/de/weather/norway/tromso](https://weathervio.com/de/weather/norway/tromso) | 200 |
| Longyearbyen | [https://weathervio.com/de/weather/svalbard-jan-mayen/longyearbyen](https://weathervio.com/de/weather/svalbard-jan-mayen/longyearbyen) | 200 |
| Reykjavík | [https://weathervio.com/de/weather/iceland/reykjavik](https://weathervio.com/de/weather/iceland/reykjavik) | 200 |
| Helsinki | [https://weathervio.com/de/weather/finland/helsinki](https://weathervio.com/de/weather/finland/helsinki) | 200 |
| Bukarest | [https://weathervio.com/de/weather/romania/bucharest](https://weathervio.com/de/weather/romania/bucharest) | 200 |
| Lissabon | [https://weathervio.com/de/weather/portugal/lisbon](https://weathervio.com/de/weather/portugal/lisbon) | 200 |
| New York City | [https://weathervio.com/de/weather/united-states/new-york-city](https://weathervio.com/de/weather/united-states/new-york-city) | 200 |
| Manhattan | [https://weathervio.com/de/weather/united-states/manhattan](https://weathervio.com/de/weather/united-states/manhattan) | 200 |
| Brooklyn | [https://weathervio.com/de/weather/united-states/brooklyn](https://weathervio.com/de/weather/united-states/brooklyn) | 200 |
| Queens | [https://weathervio.com/de/weather/united-states/queens](https://weathervio.com/de/weather/united-states/queens) | 200 |
| Los Angeles | [https://weathervio.com/de/weather/united-states/los-angeles](https://weathervio.com/de/weather/united-states/los-angeles) | 200 |
| Chicago | [https://weathervio.com/de/weather/united-states/chicago](https://weathervio.com/de/weather/united-states/chicago) | 200 |
| Miami | [https://weathervio.com/de/weather/united-states/miami](https://weathervio.com/de/weather/united-states/miami) | 200 |
| Phoenix | [https://weathervio.com/de/weather/united-states/phoenix](https://weathervio.com/de/weather/united-states/phoenix) | 200 |
| Paris (Texas) | [https://weathervio.com/de/weather/united-states/paris](https://weathervio.com/de/weather/united-states/paris) | 200 |
| Toronto | [https://weathervio.com/de/weather/canada/toronto](https://weathervio.com/de/weather/canada/toronto) | 200 |
| Vancouver | [https://weathervio.com/de/weather/canada/vancouver](https://weathervio.com/de/weather/canada/vancouver) | 200 |
| Mexiko-Stadt | [https://weathervio.com/de/weather/mexico/mexico-city](https://weathervio.com/de/weather/mexico/mexico-city) | 200 |
| Tunis | [https://weathervio.com/de/weather/tunisia/tunis](https://weathervio.com/de/weather/tunisia/tunis) | 200 |
| Sousse | [https://weathervio.com/de/weather/tunisia/sousse](https://weathervio.com/de/weather/tunisia/sousse) | 200 |
| Hammamet | [https://weathervio.com/de/weather/tunisia/hammamet](https://weathervio.com/de/weather/tunisia/hammamet) | 200 |
| Djerba | [https://weathervio.com/de/weather/tunisia/houmt-souk](https://weathervio.com/de/weather/tunisia/houmt-souk) | 200 |
| Sfax | [https://weathervio.com/de/weather/tunisia/sfax](https://weathervio.com/de/weather/tunisia/sfax) | 200 |
| Monastir | [https://weathervio.com/de/weather/tunisia/monastir](https://weathervio.com/de/weather/tunisia/monastir) | 200 |
| Kairouan | [https://weathervio.com/de/weather/tunisia/kairouan](https://weathervio.com/de/weather/tunisia/kairouan) | 200 |
| Casablanca | [https://weathervio.com/de/weather/morocco/casablanca](https://weathervio.com/de/weather/morocco/casablanca) | 200 |
| Kairo | [https://weathervio.com/de/weather/egypt/cairo](https://weathervio.com/de/weather/egypt/cairo) | 200 |
| Dubai | [https://weathervio.com/de/weather/united-arab-emirates/dubai](https://weathervio.com/de/weather/united-arab-emirates/dubai) | 200 |
| Abu Dhabi | [https://weathervio.com/de/weather/united-arab-emirates/abu-dhabi](https://weathervio.com/de/weather/united-arab-emirates/abu-dhabi) | 200 |
| Doha | [https://weathervio.com/de/weather/qatar/doha](https://weathervio.com/de/weather/qatar/doha) | 200 |
| Riad | [https://weathervio.com/de/weather/saudi-arabia/riyadh](https://weathervio.com/de/weather/saudi-arabia/riyadh) | 200 |
| Kapstadt | [https://weathervio.com/de/weather/south-africa/cape-town](https://weathervio.com/de/weather/south-africa/cape-town) | 200 |
| Nairobi | [https://weathervio.com/de/weather/kenya/nairobi](https://weathervio.com/de/weather/kenya/nairobi) | 200 |
| Tokio | [https://weathervio.com/de/weather/japan/tokyo](https://weathervio.com/de/weather/japan/tokyo) | 200 |
| Osaka | [https://weathervio.com/de/weather/japan/osaka](https://weathervio.com/de/weather/japan/osaka) | 200 |
| Kyoto | [https://weathervio.com/de/weather/japan/kyoto](https://weathervio.com/de/weather/japan/kyoto) | 200 |
| Singapur | [https://weathervio.com/de/weather/singapore/singapore](https://weathervio.com/de/weather/singapore/singapore) | 200 |
| Bangkok | [https://weathervio.com/de/weather/thailand/bangkok](https://weathervio.com/de/weather/thailand/bangkok) | 200 |
| Mumbai | [https://weathervio.com/de/weather/india/mumbai](https://weathervio.com/de/weather/india/mumbai) | 200 |
| Delhi | [https://weathervio.com/de/weather/india/delhi](https://weathervio.com/de/weather/india/delhi) | 200 |
| Seoul | [https://weathervio.com/de/weather/south-korea/seoul](https://weathervio.com/de/weather/south-korea/seoul) | 200 |
| Sydney | [https://weathervio.com/de/weather/australia/sydney](https://weathervio.com/de/weather/australia/sydney) | 200 |
| Melbourne | [https://weathervio.com/de/weather/australia/melbourne](https://weathervio.com/de/weather/australia/melbourne) | 200 |
| Brisbane | [https://weathervio.com/de/weather/australia/brisbane](https://weathervio.com/de/weather/australia/brisbane) | 200 |
| Perth | [https://weathervio.com/de/weather/australia/perth](https://weathervio.com/de/weather/australia/perth) | 200 |
| Auckland | [https://weathervio.com/de/weather/new-zealand/auckland](https://weathervio.com/de/weather/new-zealand/auckland) | 200 |
| Rio de Janeiro | [https://weathervio.com/de/weather/brazil/rio-de-janeiro](https://weathervio.com/de/weather/brazil/rio-de-janeiro) | 200 |
| São Paulo | [https://weathervio.com/de/weather/brazil/sao-paulo](https://weathervio.com/de/weather/brazil/sao-paulo) | 200 |
| Buenos Aires | [https://weathervio.com/de/weather/argentina/buenos-aires](https://weathervio.com/de/weather/argentina/buenos-aires) | 200 |
| Santiago de Chile | [https://weathervio.com/de/weather/chile/santiago](https://weathervio.com/de/weather/chile/santiago) | 200 |
| Lima | [https://weathervio.com/de/weather/peru/lima](https://weathervio.com/de/weather/peru/lima) | 200 |
| La Paz | [https://weathervio.com/de/weather/bolivia/la-paz](https://weathervio.com/de/weather/bolivia/la-paz) | 200 |

## Sprachmatrix

| Sprache | HTTP | Schriftrichtung | Hreflang-Einträge | Wert |
| --- | --- | --- | --- | --- |
| en | 200 | ltr | 35 | 6°C |
| de | 200 | ltr | 35 | 6°C |
| es | 200 | ltr | 35 | 6°C |
| fr | 200 | ltr | 35 | 6°C |
| it | 200 | ltr | 35 | 6°C |
| pt | 200 | ltr | 35 | 6°C |
| nl | 200 | ltr | 35 | 6°C |
| pl | 200 | ltr | 35 | 6°C |
| ru | 200 | ltr | 35 | 6°C |
| uk | 200 | ltr | 35 | 6°C |
| ro | 200 | ltr | 35 | 6°C |
| el | 200 | ltr | 35 | 6°C |
| sk | 200 | ltr | 35 | 6°C |
| sv | 200 | ltr | 35 | 6°C |
| fi | 200 | ltr | 35 | 6°C |
| nb | 200 | ltr | 35 | 6°C |
| bg | 200 | ltr | 35 | 6°C |
| hr | 200 | ltr | 35 | 6°C |
| lv | 200 | ltr | 35 | 6°C |
| et | 200 | ltr | 35 | 6°C |
| ca | 200 | ltr | 35 | 6°C |
| is | 200 | ltr | 35 | 6°C |
| tr | 200 | ltr | 35 | 6°C |
| ar | 200 | rtl | 35 | 6°C |
| cs | 200 | ltr | 35 | 6°C |
| hu | 200 | ltr | 35 | 6°C |
| da | 200 | ltr | 35 | 6°C |
| sl | 200 | ltr | 35 | 6°C |
| lt | 200 | ltr | 35 | 6°C |
| fa | 200 | rtl | 35 | 6°C |
| ja | 200 | ltr | 35 | 6°C |
| zh | 200 | ltr | 35 | 6°C |
| ko | 200 | ltr | 35 | 6°C |
| vi | 200 | ltr | 35 | 6°C |

## Screenshots

- [built-candidate-ar-paris-1440.png](screenshots/built-candidate-ar-paris-1440.png)
- [built-candidate-ar-paris-320.png](screenshots/built-candidate-ar-paris-320.png)
- [built-candidate-de-paris-1440.png](screenshots/built-candidate-de-paris-1440.png)
- [built-candidate-de-paris-320.png](screenshots/built-candidate-de-paris-320.png)
- [built-candidate-en-paris-1440.png](screenshots/built-candidate-en-paris-1440.png)
- [built-candidate-en-paris-320.png](screenshots/built-candidate-en-paris-320.png)
- [built-candidate-fr-paris-1440.png](screenshots/built-candidate-fr-paris-1440.png)
- [built-candidate-fr-paris-320.png](screenshots/built-candidate-fr-paris-320.png)
- [candidate-ar-paris-1440.png](screenshots/candidate-ar-paris-1440.png)
- [candidate-ar-paris-320.png](screenshots/candidate-ar-paris-320.png)
- [candidate-de-paris-1440.png](screenshots/candidate-de-paris-1440.png)
- [candidate-de-paris-320.png](screenshots/candidate-de-paris-320.png)
- [candidate-en-paris-1440.png](screenshots/candidate-en-paris-1440.png)
- [candidate-en-paris-320.png](screenshots/candidate-en-paris-320.png)
- [candidate-fr-paris-1440.png](screenshots/candidate-fr-paris-1440.png)
- [candidate-fr-paris-320.png](screenshots/candidate-fr-paris-320.png)
- [fixture-baseline-ar-paris-1440.png](screenshots/fixture-baseline-ar-paris-1440.png)
- [fixture-baseline-ar-paris-320.png](screenshots/fixture-baseline-ar-paris-320.png)
- [fixture-baseline-de-paris-1440.png](screenshots/fixture-baseline-de-paris-1440.png)
- [fixture-baseline-de-paris-320.png](screenshots/fixture-baseline-de-paris-320.png)
- [fixture-baseline-en-paris-1440.png](screenshots/fixture-baseline-en-paris-1440.png)
- [fixture-baseline-en-paris-320.png](screenshots/fixture-baseline-en-paris-320.png)
- [fixture-baseline-fr-paris-1440.png](screenshots/fixture-baseline-fr-paris-1440.png)
- [fixture-baseline-fr-paris-320.png](screenshots/fixture-baseline-fr-paris-320.png)
- [production-ar-paris-1440.png](screenshots/production-ar-paris-1440.png)
- [production-ar-paris-320.png](screenshots/production-ar-paris-320.png)
- [production-de-paris-1440.png](screenshots/production-de-paris-1440.png)
- [production-de-paris-320.png](screenshots/production-de-paris-320.png)
- [production-en-paris-1440.png](screenshots/production-en-paris-1440.png)
- [production-en-paris-320.png](screenshots/production-en-paris-320.png)
- [production-fr-paris-1440.png](screenshots/production-fr-paris-1440.png)
- [production-fr-paris-320.png](screenshots/production-fr-paris-320.png)

## Rohdaten und öffentliche Quellen

- [production-inventory.json](production-inventory.json)
- [production-followup.json](production-followup.json)
- [production-recheck.json](production-recheck.json)
- [production-air-recheck.json](production-air-recheck.json)
- [production-browser.json](production-browser.json)
- [fixture-baseline-browser.json](fixture-baseline-browser.json)
- [candidate-browser.json](candidate-browser.json)
- [candidate-locales.json](candidate-locales.json)
- [candidate-variants-browser.json](candidate-variants-browser.json)
- [built-candidate-browser.json](built-candidate-browser.json)
- [candidate-interactions.json](candidate-interactions.json)
- [build-local.log](build-local.log)
- [build-baseline.log](build-baseline.log)
- [vitest-results.json](vitest-results.json)
- [java-tests.log](java-tests.log)
- [java-summary.json](java-summary.json)
- [revision.json](revision.json)
- [audit.mjs](audit.mjs)
- [fixtures.mjs](fixtures.mjs)
- [preview.mjs](preview.mjs)
- [interactions.mjs](interactions.mjs)
- [benchmark.mjs](benchmark.mjs)
- [findings.mjs](findings.mjs)
- [Geprüfte Produktionsseite](https://weathervio.com/de/weather/france/paris)
- [MET Norway Locationforecast Datenmodell](https://docs.api.met.no/doc/locationforecast/datamodel)
- [MET Norway Hinweise zu Stunden- und Sechsstundenwerten](https://docs.api.met.no/doc/locationforecast/FAQ.html)
- [US Naval Observatory zur Definition der Sonnenzeiten](https://aa.usno.navy.mil/faq/RST_defs)
- [Bureau of Meteorology, Sydney Observatory Hill](https://www.bom.gov.au/climate/averages/tables/cw_066062.shtml)
- [طقس الوطن، رموز خاصة على الخريطة الجوية](https://p-weather.ps/ar/article.php?article_id=3164)
