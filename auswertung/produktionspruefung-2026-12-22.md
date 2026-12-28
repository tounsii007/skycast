# Weathervio · Produktionsprüfung am 22. Dezember 2026

**Release 1.41.97 · Commit `fc5b465` · Europe/Berlin**

Die Kernvorhersage und mehrere unabhängige Messdatenquellen waren verfügbar. Das Open-Meteo-Tagesbudget war ausgeschöpft. Die meisten davon abhängigen Spezialseiten blieben erreichbar, zeigten aber keine aktuellen Fachwerte. Die wichtigsten Fehler mit direkter Nutzerwirkung sind die ausgefallenen Suchvorschläge, die fehlende Landeskarte und die falsche Binnenland-Meldung für den Küstenort Peniche.

## Prüfumfang und Messwerte

- 107 öffentliche Routenvorlagen anhand konkreter URLs geprüft. Dazu kamen acht Länder-, Orts- und Sprachvarianten. Die englische, französische, spanische und arabische Berlin-Seite lieferten lokalisierte Titel und passende `lang`-Attribute. Alle Routenvorlagen lieferten auf einem gültigen Prüfpfad HTTP 200. Die beiden zunächst gewählten Pfade `surf-spots/teahupoo` und `weather-maps/radar` lieferten 404. Die registrierten Alternativen `surf-spots/mavericks` und `weather-maps/rain` lieferten 200.
- 97 Browseraufrufe und Funktionsstichproben auf 390 px sowie auf 1.440 px. Es traten keine unbehandelten JavaScript-Ausnahmen auf. In den gemessenen Ansichten setzte der Seiteninhalt keinen horizontalen Dokument-Scroll voraus. Die Aufrufe enthalten die beiden 404-Kontrollen und Wiederholungen für Desktop und langsame Ansichten.
- 37 gezielte API-Proben. 22 lieferten HTTP 200, 11 HTTP 429, drei HTTP 204 und `/ads.txt` erwartungsgemäß 404. Die 204-Antworten betrafen die UBA-Stationssuche außerhalb Deutschlands und zwei ausgeschaltete WeatherAPI-Produkte.
- Gemessene Zeit bis zu den HTTP-Antwortheadern bei den 113 erfolgreichen Abrufen der ersten Serie. Median 2,15 s, 90. Perzentil 5,86 s, 95. Perzentil 7,13 s. Die langsamsten Antworten kamen für Berliner Klima-Zukunft und künftiges Hitzerisiko mit jeweils rund 15,59 s sowie für Wimbledon mit 12,35 s. Diese Stichprobe misst Abruflatenz. Für Nutzer-Metriken wie LCP wären Feldmessungen nötig.
- VPS-Status, Ressourcenzähler und öffentlicher Gesundheitscheck stimmten mit dem Release überein. Beide Frontend-Replikate, Backend, API, PostgreSQL und Redis waren gesund. Die Seite war werbefrei. Externe Formulare und Push-Abonnements wurden während der Prüfung nicht ausgelöst.

## Wichtigste Befunde

| Priorität | Beobachtung | Auswirkung |
|---|---|---|
| P1 | Open-Meteo stand beim VPS-Abgleich um 14:31 Uhr bei 8.000 von 8.000 gewichteten Tageseinheiten. Der vorhergehende UTC-Tag stand ebenfalls bei 8.000. In den zurückliegenden 24 Stunden entfielen 14.462 von 16.000 Einheiten auf 383 teure Anfragen mit mindestens 20 Einheiten. | Zahlreiche Live-Spezialwerte, Pollen, Modell-Luftqualität, Seegang und Suchvorschläge fielen aus. Die Stunden- und Tageslimits der neuen Version lassen sich erst mit Verkehr nach dem Reset vollständig bewerten. |
| P1 | WeatherAPI hatte bis 14:31 Uhr 200 produktive Reservierungen seit der Aktivierung verbucht. Damit war das intern konfigurierte Stundenlimit von 200 bereits vor Ablauf der ersten Stunde erreicht. | Die drei gemessenen Kurzprognosen blieben aus dem Cache verfügbar. Kalte Orte können bei wiederkehrenden Abrufspitzen zur Ersatzkette wechseln. Die Kontoprüfung war bis 23. Dezember 13:42:58 Uhr gültig. |
| P1 | Die Landesvorhersage öffnete mit HTTP 200 und zeigte „Wetterdaten konnten nicht geladen werden“. `/api/atlas` war erreichbar, das Wetterraster antwortete mit 429. Die Einzelpunkt-API lieferte MET-Norway-Werte. | Die Karte bzw. der Vergleich der Kartenzellen fehlt, auch wenn der Länderwechsel und die Stadtdaten verfügbar sind. |
| P1 | Die Ortssuche leitete „Berlin“ zur richtigen Stadtseite weiter. Der direkte Dienst für Suchvorschläge (`/api/geocode`) antwortete mit 429. | Bekannt verlinkte Orte bleiben erreichbar. Die Vorschlagsliste während der Eingabe ist bei erschöpftem Budget gefährdet. |
| P1 | Peniche wurde auf der Surf-Stadtseite als Binnenland bezeichnet. Der Code verwendet dieselbe Meldung für sämtliche fehlenden Seegangsdaten. | Die Fehleranzeige liefert eine sachlich falsche Ortsinformation. Peniche liegt auf einer Halbinsel mit mehreren Surfstränden. [Turismo de Portugal](https://www.visitportugal.com/en/destinos/centro-de-portugal/419041) |
| P2 | Wetterkarte und Regenradar waren teilweise verfügbar. Das Wolkenraster erhielt 429 und meldete 28 Sekunden Wartezeit. Die Wiederholung lieferte neun MET-Norway-Punkte. DWD-Radar, Grundkarte und WeatherAPI-Kacheln für Temperatur, Wind und Luftdruck blieben nutzbar. | Kartenebenen müssen einzeln bewertet werden. Das grobe Wolkenraster erholte sich im Test nach einer vorübergehenden Drosselung. |
| P2 | Die Vergleichsansicht Berlin–London berechnete eine Empfehlung, obwohl nur drei der fünf genannten Vergleichsgrößen einen Sieger hatten. Beim besten Wetter in Deutschland wurden drei Städte angezeigt. | Rankings und Empfehlungen haben im Ersatzbetrieb eine deutlich kleinere Datengrundlage. Umfang und fehlende Werte sollten im jeweiligen Ergebnis klar zu erkennen sein. |
| P2 | Klimazukunft und Wimbledon hatten die längsten gemessenen Antwortzeiten. | Diese Detailseiten sollten bei einer weiteren Produktionsmessung hinsichtlich Cache-Treffern und Serverzeit separat betrachtet werden. |

## Ergebnis je Ansicht

| Bereich | Ansicht | Ergebnis der Produktionsprüfung |
|---|---|---|
| Jetzt & Prognose | Startseite | WetterAPI-Kurzprognose sichtbar. Luftqualität im Modell gedrosselt. Warnmeldungs- und Ortsfunktionen erreichbar. |
| Jetzt & Prognose | Stadtwetter, Berlin, Hamburg, London | Die längere MET-Norway-Vorhersage lieferte für alle drei Orte jeweils elf Tage und 85 bis 93 Stunden. Die Berliner Seite zeigte aktuelle Werte und Tabellen. Luftqualität und Pollen fehlten in den entsprechenden Karten. |
| Jetzt & Prognose | Stündliche Vorhersage | Browseransicht und stündliche Werte verfügbar. Die Kurzprognose für Berlin, Hamburg und London enthielt je 72 Stunden und drei Tage. |
| Jetzt & Prognose | Wetterkarte | Grundkarte, Ortsmarker und DWD-Radarkacheln geladen. Temperatur-, Wind- und Luftdruck-Kacheln von WeatherAPI lieferten 200. Wolken-Ebene ließ sich aktivieren, der Datenabruf war zeitweise gedrosselt. |
| Jetzt & Prognose | Karten-Landingpages | Die registrierten Ansichten Regen, Wind, Wolken, Temperatur und Blitz/Sturm öffneten. Für Blitz/Sturm wurde die Seite geprüft, ohne ein Blitzereignis zu simulieren. |
| Jetzt & Prognose | Landesvorhersage | Deutschland und der Link für morgen öffneten. Länderwahl und Grunddaten verfügbar. Das Wetterraster lieferte 429 und im Browser fehlte die Datenanzeige. |
| Jetzt & Prognose | Regenradar und Niederschlag | Der DWD-Dienst meldete 13 Radarframes, Radarkacheln luden. Berlin zeigte einen klar beschrifteten stündlichen Niederschlagsverlauf von MET Norway. Bei keinem der drei Orte lieferte die API 15-Minuten-Werte. |
| Jetzt & Prognose | Langfristprognose | Berliner Ortsseite zeigte elf Tage. Das Langfristmodell und das Ensemble der Hauptansicht lieferten 429. |
| Jetzt & Prognose | Prognose-Konfidenz | Berliner Detailseite zeigte einen Hinweis auf fehlende Konfidenzdaten. Das Ensemble war gedrosselt. |
| Jetzt & Prognose | Wetter-Copilot | Ansicht, Ort und Wetterkontext luden. Der fragelose API-Aufruf erhielt erwartungsgemäß 400. Die Antwortgeneration durch ein KI-Modell bleibt ungeprüft. |
| Jetzt & Prognose | Wetter-Widget | Generator geöffnet. Das Berliner Embed lieferte HTTP 200, aktuelle Temperatur und drei Vorhersagetage. |
| Rückblick & Klima | Wetterrückblick | Berlin-Tempelhof und Hamburg-Fuhlsbüttel lieferten je 14 DWD-Tageswerte im API-Test. Der Berliner Detail-Einstieg zeigte 21 Zeilen. Der 14-Tage-Schalter der Hauptansicht war bedienbar und zeigte 14 Zeilen. London lieferte 429. |
| Rückblick & Klima | Klima und Klimatabelle | Klima-Hauptansicht zeigte Text und Teiltabellen, der Status „Klimadaten werden geladen“ blieb im Test sichtbar. Berlin zeigte einen Aufbereitungshinweis. Der direkte Klimaabruf lieferte 429. |
| Rückblick & Klima | Klima-Zukunft, Temperaturtrend, Niederschlagstrend und Hitzerisiko | Alle vier Berliner Unterseiten zeigten Projektionen und Erläuterungen. Der deutsche Zukunfts-Text verwendete an einer Stelle „Berlin, Germany“. Die beiden langsamsten Klima-Unterseiten brauchten im Erstabruf rund 15,6 s bis zu den Antwortheadern. |
| Rückblick & Klima | Klimarisiko-Profil | Übersicht verfügbar. Das Berliner Detail zeigte einen Aufbereitungshinweis statt eigener 2050-Kennzahlen. Die separaten Klima-Projektionsseiten enthielten Daten. |
| Rückblick & Klima | Wetterrekorde | Deutschland-Ansicht und Ortsbereich erreichbar. Die Stichprobe prüfte Darstellung und Navigation, keine einzelnen historischen Rekordwerte gegen Ursprungsarchive. |
| Rückblick & Klima | Luftqualitätsverlauf | Berlin zeigte einen Hinweis auf unzureichende historische Reanalyse-Abdeckung. Keine Verlaufstabelle im Browser. |
| Gesundheit & Gefahren | Amtliche Warnungen | Die Warnungsantworten für Berlin, London und New York meldeten erfolgreichen Feedabruf und eine Prüfzeit. Genannte Quellen waren DWD, MeteoAlarm und NWS. Die Stichprobe erfasste sowohl leere als auch nicht leere Warnlisten. |
| Gesundheit & Gefahren | Modellierte Unwetterdaten | Die Unwetteransicht öffnete und amtliche Hinweise blieben verfügbar. Das separate Unwettermodell antwortete mit 429. |
| Gesundheit & Gefahren | Luftqualität | Berlin-Mitte lieferte drei, Hamburg-Sternschanze fünf UBA-Messwerte. Modellierte Luftqualität lieferte 429. London erhielt für die Stationsabfrage 204. Das WeatherAPI-Luftprodukt blieb deaktiviert. |
| Gesundheit & Gefahren | Pollenflug | Berliner Seite zeigte ausdrücklich, dass keine Pollendaten verfügbar waren. Die Ansicht zeigte damit keine bestätigte Nullbelastung an. |
| Gesundheit & Gefahren | Hitzestress | Titel und Hinweis sichtbar. Kein Live-Hitzestresswert für Berlin. |
| Gesundheit & Gefahren | UV-Index | Stadtseite erreichbar, keine aktuellen UV-Werte in Berlin. Die UV-Newsseite zeigte Erläuterungen, im Prüffenster erschien kein gefülltes Live-Ranking. |
| Gesundheit & Gefahren | Hochwasserrisiko | Berlin zeigte den Hinweis auf vorübergehend fehlende Flussabflussdaten. Keine Live-Abflusswerte im Testfenster. |
| Gesundheit & Gefahren | Flusswetter | Berlin zeigte ebenfalls keine aktuellen Abflusswerte. |
| Gesundheit & Gefahren | Waldbrandwetter | Berliner Seite erreichbar, Live-Daten wurden als vorübergehend nicht verfügbar gekennzeichnet. |
| Profi | Profi-Wetter | Rahmen und Basisvorhersage luden. Das Profi-Datenpaket und die Marineabfrage lieferten 429. |
| Profi | Flugwetter | Beobachtungen EDDB und EGLC wurden über NOAA geladen. Die modellierte Berliner Flugvorhersage lieferte 429. Die Ansicht benannte die eingeschränkte Datenlage. |
| Profi | Flughafenwetter | Flughafenverzeichnis sowie BER-Seite luden. Der unabhängige METAR-Abruf bestätigte eine aktuelle EDDB-Beobachtung. |
| Profi | Solarwetter | Berlin zeigte einen Hinweis auf fehlende Einstrahlungsdaten. |
| Profi | Windenergie | Berliner Detail zeigte vorübergehend fehlende Windenergiedaten. Die separat geprüfte Karten-Windkachel war verfügbar. |
| Profi | Agrarwetter | Berliner Detail zeigte einen Hinweis auf fehlende Agrardaten. |
| Profi | Thermik und Gleitschirm | Berliner Detail zeigte einen Hinweis auf fehlende Thermikdaten. |
| Freizeit | Bergverzeichnis | Listen und Regionsnavigation waren verfügbar. Das Zugspitzen-Detail zeigte keine aktuellen Gipfelwerte. |
| Freizeit | Bergwetter | Die Ortsdetailseite für Garmisch-Partenkirchen zeigte keine aktuellen Bergwetterdaten. |
| Freizeit | Skigebietswetter | Verzeichnis erschien nach Abschluss des Renderns. Zermatt zeigte einen Hinweis auf vorübergehend fehlende Schneedaten. |
| Freizeit | Strandwetter | Verzeichnis mit Regionen verfügbar. Sitges-Detail zeigte keine aktuellen Strandwerte. |
| Freizeit | Surfspots | Verzeichnis und der darin verlinkte Spot Mavericks waren erreichbar. Mavericks zeigte keine Seegangsdaten. |
| Freizeit | Surf-Vorhersage | Peniche zeigte keine Seegangsdaten und wurde irrtümlich als Binnenland bezeichnet. Die Nordsee-Marineabfrage lieferte ebenfalls 429. |
| Freizeit | Outdoor-Wetter | Berliner Seite öffnete und die Basisvorhersage war verfügbar. Die Prüfung deckte die Anzeige ab, keine reale Aktivitätsentscheidung. |
| Freizeit | Beste Bedingungen für Laufen, Wandern, Radfahren, Camping und Grillen | Alle fünf Seiten zeigten Beschreibungen und Links. Jedes Live-Aktivitätsranking war vorübergehend nicht verfügbar. |
| Entdecken | Reisewetter | Reiseseite und Orte in der Nähe luden. Die API lieferte 240 Ortskandidaten. Ein weltweit vollständiges Live-Ranking war in der Stichprobe nicht nachweisbar. |
| Entdecken | Beste Reisezeit | Verzeichnis verfügbar. Spanien zeigte elf Tage Ersatzvorhersage. Der saisonale Reisezeit-Leitfaden stand im Aufbereitungszustand. |
| Entdecken | Event-Wetter | Übersicht und der Wimbledon-Eintrag öffneten. Beim künftigen Ereignis waren typische Wetterbedingungen und Einordnung sichtbar. |
| Entdecken | Wettervergleich | Berlin–London lud und zeigte einen Vergleich mit einer Empfehlung aus den verfügbaren Größen. |
| Entdecken | Bestes Wetter nach Land | Deutschland lieferte ein auf drei sichtbare Städte begrenztes Ranking. |
| Entdecken | Länder, Städte und Orte | Verzeichnisse und Deutschland-Detail erreichbar. Standortauflösung und direkte Berlin-Suche funktionierten. Suchvorschläge waren gedrosselt. |
| Entdecken | News und Wetter-FAQ | News-Übersicht, UV-Artikel und Berliner Wetter-FAQ öffneten. Die fehlenden aktuellen Ranglistenwerte sind oben bei UV vermerkt. |
| Information | Über Weathervio, Kontakt, Impressum und Datenschutz | Alle vier Seiten zeigten ihre vorgesehenen Überschriften auf dem Mobilgerät. Kontakt wurde ohne Nachrichtentest geprüft. |

## Ergänzende Kontrollen

Der VPS führte Open-Meteo ohne Schlüssel und WeatherAPI ohne bezahlte Funktionen oder Mehrverbrauch. Der Wetterdienst bestätigte die Release-Revision. Bei mehreren Modellrouten wurde `Retry-After` mitgesendet. Je nach Route und zwischengeschaltetem Wiederholungsfenster reichten die Hinweise von Sekunden bis zum Tageswechsel. Tagesgrenzen und Serverlimits wurden während der Prüfung nicht manuell zurückgesetzt.

Die beiden VPS-Nachprüfungen laufen am **23. und 24. Dezember um 01:15 Uhr MEZ**. Ihr Prüfumfang enthält die 37 API-Proben aus diesem Bericht samt Anbieter, Antwortstatus, Datenumfang und Wiederholungszeit. Die erste Prüfung erfasst den Zustand nach dem Open-Meteo-Reset. Die zweite erfasst die Nutzung nach einem weiteren UTC-Tag. Ergebnisse dieser zukünftigen Prüfungen stehen noch aus.

## Messprotokoll

Die folgenden Tabellen halten die konkreten Prüfrouten und die API-Stichprobe fest. Eine leere HTML-Hauptüberschrift beim reinen HTTP-Abruf kann bei den gestreamten Next.js-Seiten technisch bedingt sein. Die Browserbefunde oben beziehen sich auf den tatsächlich gerenderten Stand.

### Alle Routenvorlagen und Stichproben

Die Zeitspalte enthält die Zeit bis zu den HTTP-Antwortheadern in der ersten Abrufserie. Bei den beiden Ersatzpfaden stammt der HTTP-Status aus der Browserkontrolle.

| Routenvorlage | Öffentliche Prüf-URL | HTTP | Dauer | Browserkontrolle |
|---|---|---:|---:|---|
| about | [/de/about](https://weathervio.com/de/about) | 200 | 2213 ms | 200 · Über Weathervio |
| air-quality | [/de/air-quality](https://weathervio.com/de/air-quality) | 200 | 2860 ms | 200 · Luftqualität · Berlin |
| air-quality/[...slug] | [/de/air-quality/germany/berlin](https://weathervio.com/de/air-quality/germany/berlin) | 200 | 4210 ms | 200 · Luftqualität in Berlin, Deutschland |
| air-quality-history/[...slug] | [/de/air-quality-history/germany/berlin](https://weathervio.com/de/air-quality-history/germany/berlin) | 200 | 3606 ms | 200 · Luftqualität im Verlauf für Berlin, Deutschland |
| airport-weather/country/[country] | [/de/airport-weather/country/germany](https://weathervio.com/de/airport-weather/country/germany) | 200 | 2617 ms | — |
| airport-weather | [/de/airport-weather](https://weathervio.com/de/airport-weather) | 200 | 2165 ms | — |
| airport-weather/[iata] | [/de/airport-weather/ber](https://weathervio.com/de/airport-weather/ber) | 200 | 5500 ms | 200 · Flughafen Berlin Brandenburg (BER): Wetter |
| aviation-weather | [/de/aviation-weather](https://weathervio.com/de/aviation-weather) | 200 | 2043 ms | 200 · Flugwetter · Berlin |
| beach-weather/continent/[continent] | [/de/beach-weather/continent/europe](https://weathervio.com/de/beach-weather/continent/europe) | 200 | 1381 ms | — |
| beach-weather/country/[country] | [/de/beach-weather/country/spain](https://weathervio.com/de/beach-weather/country/spain) | 200 | 4183 ms | — |
| beach-weather | [/de/beach-weather](https://weathervio.com/de/beach-weather) | 200 | 2289 ms | 200 · Strandwetter-Vorhersagen |
| beach-weather/[slug] | [/de/beach-weather/sitges](https://weathervio.com/de/beach-weather/sitges) | 200 | 3269 ms | 200 · Strandwetter Sitges |
| best-time-to-visit/continent/[continent] | [/de/best-time-to-visit/continent/europe](https://weathervio.com/de/best-time-to-visit/continent/europe) | 200 | 3784 ms | — |
| best-time-to-visit/country/[country] | [/de/best-time-to-visit/country/spain](https://weathervio.com/de/best-time-to-visit/country/spain) | 200 | 1097 ms | — |
| best-time-to-visit | [/de/best-time-to-visit](https://weathervio.com/de/best-time-to-visit) | 200 | 4782 ms | 200 · Beste Reisezeit – beliebte Reiseziele |
| best-time-to-visit/[...slug] | [/de/best-time-to-visit/spain](https://weathervio.com/de/best-time-to-visit/spain) | 200 | 4455 ms | 200 · Beste Reisezeit für Spanien |
| best-weather | [/de/best-weather](https://weathervio.com/de/best-weather) | 200 | 1278 ms | — |
| best-weather/[region] | [/de/best-weather/germany](https://weathervio.com/de/best-weather/germany) | 200 | 2514 ms | 200 · Bestes Wetter in Deutschland gerade jetzt |
| best-weather-for-camping | [/de/best-weather-for-camping](https://weathervio.com/de/best-weather-for-camping) | 200 | 5719 ms | 200 · Bestes Wetter fürs Camping – gerade jetzt |
| best-weather-for-cycling | [/de/best-weather-for-cycling](https://weathervio.com/de/best-weather-for-cycling) | 200 | 5758 ms | 200 · Bestes Wetter fürs Radfahren – gerade jetzt |
| best-weather-for-grilling | [/de/best-weather-for-grilling](https://weathervio.com/de/best-weather-for-grilling) | 200 | 1131 ms | 200 · Bestes Wetter fürs Grillen – gerade jetzt |
| best-weather-for-hiking | [/de/best-weather-for-hiking](https://weathervio.com/de/best-weather-for-hiking) | 200 | 4797 ms | 200 · Bestes Wetter fürs Wandern – gerade jetzt |
| best-weather-for-running | [/de/best-weather-for-running](https://weathervio.com/de/best-weather-for-running) | 200 | 2066 ms | 200 · Bestes Wetter fürs Laufen – gerade jetzt |
| climate | [/de/climate](https://weathervio.com/de/climate) | 200 | 2127 ms | 200 · Klima-Rekorde · Berlin |
| climate/[slug]/future | [/de/climate/berlin/future](https://weathervio.com/de/climate/berlin/future) | 200 | 15589 ms | 200 · Klimawandel in Berlin bis 2050 |
| climate/[slug]/heat-risk | [/de/climate/berlin/heat-risk](https://weathervio.com/de/climate/berlin/heat-risk) | 200 | 15589 ms | 200 · Künftiges Hitzerisiko in Berlin |
| climate/[slug] | [/de/climate/berlin](https://weathervio.com/de/climate/berlin) | 200 | 29 ms | 200 · Klimatabelle für Berlin, Deutschland |
| climate/[slug]/rainfall-change | [/de/climate/berlin/rainfall-change](https://weathervio.com/de/climate/berlin/rainfall-change) | 200 | 1730 ms | 200 · Wird Berlin feuchter oder trockener? |
| climate/[slug]/temperature-change | [/de/climate/berlin/temperature-change](https://weathervio.com/de/climate/berlin/temperature-change) | 200 | 2951 ms | 200 · Wie viel wärmer wird Berlin? |
| climate-risk | [/de/climate-risk](https://weathervio.com/de/climate-risk) | 200 | 3504 ms | 200 · Klimarisiko-Profile bis 2050 |
| climate-risk/[slug] | [/de/climate-risk/berlin](https://weathervio.com/de/climate-risk/berlin) | 200 | 9045 ms | 200 · Klimarisiko-Profil – Berlin, Deutschland |
| contact | [/de/contact](https://weathervio.com/de/contact) | 200 | 2235 ms | 200 · Kontakt |
| country/[slug] | [/de/country/germany](https://weathervio.com/de/country/germany) | 200 | 2506 ms | 200 · Wetter in Deutschland |
| event-weather/continent/[continent] | [/de/event-weather/continent/europe](https://weathervio.com/de/event-weather/continent/europe) | 200 | 3318 ms | — |
| event-weather/country/[country] | [/de/event-weather/country/germany](https://weathervio.com/de/event-weather/country/germany) | 200 | 642 ms | — |
| event-weather | [/de/event-weather](https://weathervio.com/de/event-weather) | 200 | 63 ms | 200 · Event-Wetter |
| event-weather/[slug] | [/de/event-weather/wimbledon](https://weathervio.com/de/event-weather/wimbledon) | 200 | 12352 ms | 200 · Wimbledon Championships 2027 |
| faq/[...slug] | [/de/faq/germany/berlin](https://weathervio.com/de/faq/germany/berlin) | 200 | 2922 ms | 200 · Wetter Berlin – häufig gestellte Fragen |
| farming-weather | [/de/farming-weather](https://weathervio.com/de/farming-weather) | 200 | 4217 ms | — |
| farming-weather/[...slug] | [/de/farming-weather/germany/berlin](https://weathervio.com/de/farming-weather/germany/berlin) | 200 | 153 ms | 200 · Agrarwetter für Berlin, Deutschland |
| fire-weather | [/de/fire-weather](https://weathervio.com/de/fire-weather) | 200 | 3747 ms | — |
| fire-weather/[...slug] | [/de/fire-weather/germany/berlin](https://weathervio.com/de/fire-weather/germany/berlin) | 200 | 435 ms | 200 · Waldbrandwetter für Berlin, Deutschland |
| flood-risk | [/de/flood-risk](https://weathervio.com/de/flood-risk) | 200 | 5228 ms | — |
| flood-risk/[...slug] | [/de/flood-risk/germany/berlin](https://weathervio.com/de/flood-risk/germany/berlin) | 200 | 51 ms | 200 · Fluss-Hochwasserrisiko in Berlin, Deutschland |
| forecast-confidence | [/de/forecast-confidence](https://weathervio.com/de/forecast-confidence) | 200 | 4693 ms | — |
| forecast-confidence/[...slug] | [/de/forecast-confidence/germany/berlin](https://weathervio.com/de/forecast-confidence/germany/berlin) | 200 | 84 ms | 200 · Prognose-Konfidenz für Berlin, Deutschland |
| heat-stress | [/de/heat-stress](https://weathervio.com/de/heat-stress) | 200 | 858 ms | — |
| heat-stress/[...slug] | [/de/heat-stress/germany/berlin](https://weathervio.com/de/heat-stress/germany/berlin) | 200 | 79 ms | 200 · Hitzestress in Berlin, Deutschland |
| hourly-weather | [/de/hourly-weather](https://weathervio.com/de/hourly-weather) | 200 | 43 ms | 200 · Stündliche Vorhersage |
| imprint | [/de/imprint](https://weathervio.com/de/imprint) | 200 | 2930 ms | 200 · Impressum |
| long-range-forecast | [/de/long-range-forecast](https://weathervio.com/de/long-range-forecast) | 200 | 2258 ms | 200 · Langfristprognose · Berlin |
| long-range-forecast/[...slug] | [/de/long-range-forecast/germany/berlin](https://weathervio.com/de/long-range-forecast/germany/berlin) | 200 | 70 ms | 200 · Langfristwetter Berlin · 11 Tage |
| mountain-weather | [/de/mountain-weather](https://weathervio.com/de/mountain-weather) | 200 | 4914 ms | — |
| mountain-weather/[...slug] | [/de/mountain-weather/germany/garmisch-partenkirchen](https://weathervio.com/de/mountain-weather/germany/garmisch-partenkirchen) | 200 | 5863 ms | 200 · Bergwetter für Garmisch-Partenkirchen, Deutschland |
| mountains/continent/[continent] | [/de/mountains/continent/europe](https://weathervio.com/de/mountains/continent/europe) | 200 | 3404 ms | — |
| mountains/country/[country] | [/de/mountains/country/switzerland](https://weathervio.com/de/mountains/country/switzerland) | 200 | 3213 ms | — |
| mountains | [/de/mountains](https://weathervio.com/de/mountains) | 200 | 46 ms | 200 · Bergwetter & Gipfelprognosen |
| mountains/[slug] | [/de/mountains/zugspitze](https://weathervio.com/de/mountains/zugspitze) | 200 | 3414 ms | 200 · Wetter Zugspitze |
| outdoor-weather | [/de/outdoor-weather](https://weathervio.com/de/outdoor-weather) | 200 | 4835 ms | — |
| outdoor-weather/[...slug] | [/de/outdoor-weather/germany/berlin](https://weathervio.com/de/outdoor-weather/germany/berlin) | 200 | 71 ms | 200 · Outdoor-Wetterscore für Berlin, Deutschland |
| Startseite | [/de](https://weathervio.com/de) | 200 | 46 ms | 200 · Weathervio – Live-Wetter, Radar, Luftqualität und Klima weltweit |
| pollen | [/de/pollen](https://weathervio.com/de/pollen) | 200 | 3147 ms | — |
| pollen/[...slug] | [/de/pollen/germany/berlin](https://weathervio.com/de/pollen/germany/berlin) | 200 | 87 ms | 200 · Pollenflug für Berlin, Deutschland |
| privacy | [/de/privacy](https://weathervio.com/de/privacy) | 200 | 1336 ms | 200 · Datenschutzerklärung |
| professional-weather | [/de/professional-weather](https://weathervio.com/de/professional-weather) | 200 | 51 ms | 200 · Professionelle Vorhersagen · Berlin |
| rain-nowcast | [/de/rain-nowcast](https://weathervio.com/de/rain-nowcast) | 200 | 2150 ms | — |
| rain-nowcast/[...slug] | [/de/rain-nowcast/germany/berlin](https://weathervio.com/de/rain-nowcast/germany/berlin) | 200 | 54 ms | 200 · Regenradar für Berlin, Deutschland |
| river-weather | [/de/river-weather](https://weathervio.com/de/river-weather) | 200 | 1753 ms | — |
| river-weather/[...slug] | [/de/river-weather/germany/berlin](https://weathervio.com/de/river-weather/germany/berlin) | 200 | 64 ms | 200 · Flusswetter für Berlin, Deutschland |
| search | [/de/search?q=Berlin](https://weathervio.com/de/search?q=Berlin) | 200 | 108 ms | 200 · Wetter in Berlin, Deutschland |
| severe-weather | [/de/severe-weather](https://weathervio.com/de/severe-weather) | 200 | 7131 ms | 200 · Unwetter & Warnungen · Berlin |
| severe-weather/[country] | [/de/severe-weather/germany](https://weathervio.com/de/severe-weather/germany) | 200 | 31 ms | 200 · Wetterwarnungen Deutschland |
| ski-weather/continent/[continent] | [/de/ski-weather/continent/europe](https://weathervio.com/de/ski-weather/continent/europe) | 200 | 3278 ms | — |
| ski-weather/country/[country] | [/de/ski-weather/country/switzerland](https://weathervio.com/de/ski-weather/country/switzerland) | 200 | 2030 ms | — |
| ski-weather | [/de/ski-weather](https://weathervio.com/de/ski-weather) | 200 | 54 ms | 200 · Skigebiets-Wetter & Schneeberichte |
| ski-weather/[slug] | [/de/ski-weather/zermatt](https://weathervio.com/de/ski-weather/zermatt) | 200 | 5049 ms | 200 · Schneebericht Zermatt |
| soaring-weather | [/de/soaring-weather](https://weathervio.com/de/soaring-weather) | 200 | 621 ms | — |
| soaring-weather/[...slug] | [/de/soaring-weather/germany/berlin](https://weathervio.com/de/soaring-weather/germany/berlin) | 200 | 32 ms | 200 · Thermik- & Gleitschirm-Vorhersage für Berlin, Deutschland |
| solar-weather | [/de/solar-weather](https://weathervio.com/de/solar-weather) | 200 | 55 ms | — |
| solar-weather/[...slug] | [/de/solar-weather/germany/berlin](https://weathervio.com/de/solar-weather/germany/berlin) | 200 | 74 ms | 200 · Solarwetter für Berlin, Deutschland |
| surf-spots/continent/[continent] | [/de/surf-spots/continent/europe](https://weathervio.com/de/surf-spots/continent/europe) | 200 | 2284 ms | — |
| surf-spots/country/[country] | [/de/surf-spots/country/portugal](https://weathervio.com/de/surf-spots/country/portugal) | 200 | 2181 ms | — |
| surf-spots | [/de/surf-spots](https://weathervio.com/de/surf-spots) | 200 | 1381 ms | 200 · Surfspots weltweit |
| surf-spots/[slug] | [/de/surf-spots/mavericks](https://weathervio.com/de/surf-spots/mavericks) | 200 | — | 200 · Mavericks Surfbericht |
| surf-weather | [/de/surf-weather](https://weathervio.com/de/surf-weather) | 200 | 63 ms | 200 · Surf-Vorhersage weltweit |
| surf-weather/[...slug] | [/de/surf-weather/portugal/peniche](https://weathervio.com/de/surf-weather/portugal/peniche) | 200 | 5875 ms | 200 · Surf-Vorhersage für Peniche, Portugal |
| travel-weather | [/de/travel-weather](https://weathervio.com/de/travel-weather) | 200 | 45 ms | 200 · Reisewetter – die besten Ziele jetzt |
| uv-index | [/de/uv-index](https://weathervio.com/de/uv-index) | 200 | 8347 ms | — |
| uv-index/[...slug] | [/de/uv-index/germany/berlin](https://weathervio.com/de/uv-index/germany/berlin) | 200 | 62 ms | 200 · UV-Index für Berlin, Deutschland |
| weather/[...slug] | [/de/weather/germany/berlin](https://weathervio.com/de/weather/germany/berlin) | 200 | 232 ms | 200 · Wetter in Berlin, Deutschland |
| weather-cities | [/de/weather-cities](https://weathervio.com/de/weather-cities) | 200 | 103 ms | 200 · Wetter nach Stadt |
| weather-compare | [/de/weather-compare](https://weathervio.com/de/weather-compare) | 200 | 499 ms | 200 · Das Wetter zweier Städte vergleichen |
| weather-compare/[slug] | [/de/weather-compare/berlin-vs-london](https://weathervio.com/de/weather-compare/berlin-vs-london) | 200 | 2927 ms | 200 · Berlin vs. London – Wetter |
| weather-copilot | [/de/weather-copilot](https://weathervio.com/de/weather-copilot) | 200 | 50 ms | 200 · KI-Wetter-Copilot |
| weather-countries | [/de/weather-countries](https://weathervio.com/de/weather-countries) | 200 | 89 ms | 200 · Wetter nach Ländern |
| weather-history | [/de/weather-history](https://weathervio.com/de/weather-history) | 200 | 141 ms | 200 · Wetterrückblick · Berlin |
| weather-history/[...slug] | [/de/weather-history/germany/berlin](https://weathervio.com/de/weather-history/germany/berlin) | 200 | 58 ms | 200 · Wetterrückblick Berlin |
| weather-map | [/de/weather-map](https://weathervio.com/de/weather-map) | 200 | 89 ms | 200 · Live-Wetterkarte – Radar, Wind & Temperatur |
| weather-map-forecast/[[...slug]] | [/de/weather-map-forecast](https://weathervio.com/de/weather-map-forecast) | 200 | 46 ms | 200 · Wettervorhersage-Karte nach Land und Region |
| weather-maps/[layer] | [/de/weather-maps/rain](https://weathervio.com/de/weather-maps/rain) | 200 | — | 200 · Live-Regenradar-Karte |
| weather-news | [/de/weather-news](https://weathervio.com/de/weather-news) | 200 | 122 ms | 200 · Wetterthemen |
| weather-news/[slug] | [/de/weather-news/uv-index-europe](https://weathervio.com/de/weather-news/uv-index-europe) | 200 | 3318 ms | 200 · UV-Index in Europa – Live-Rangliste |
| weather-records | [/de/weather-records](https://weathervio.com/de/weather-records) | 200 | 5954 ms | — |
| weather-records/[country] | [/de/weather-records/germany](https://weathervio.com/de/weather-records/germany) | 200 | 54 ms | 200 · Wetterextreme in Deutschland gerade jetzt |
| weather-widget | [/de/weather-widget](https://weathervio.com/de/weather-widget) | 200 | 90 ms | 200 · Kostenloses Wetter-Widget für deine Website |
| wind-energy | [/de/wind-energy](https://weathervio.com/de/wind-energy) | 200 | 2434 ms | — |
| wind-energy/[...slug] | [/de/wind-energy/germany/berlin](https://weathervio.com/de/wind-energy/germany/berlin) | 200 | 67 ms | 200 · Windenergie für Berlin, Deutschland |
| outlook/land | [/de/weather-map-forecast/de](https://weathervio.com/de/weather-map-forecast/de) | 200 | 3749 ms | — |
| outlook/tag | [/de/weather-map-forecast/de/tomorrow](https://weathervio.com/de/weather-map-forecast/de/tomorrow) | 200 | 54 ms | 200 · Deutschland – Wetterkarte & Vorhersage |
| cities/hamburg | [/de/weather/germany/hamburg](https://weathervio.com/de/weather/germany/hamburg) | 200 | 2775 ms | — |
| cities/london | [/de/weather/united-kingdom/london](https://weathervio.com/de/weather/united-kingdom/london) | 200 | 5891 ms | — |
| locales/english | [/weather/germany/berlin](https://weathervio.com/weather/germany/berlin) | 200 | 909 ms | — |
| locales/français | [/fr/weather/germany/berlin](https://weathervio.com/fr/weather/germany/berlin) | 200 | 6321 ms | — |
| locales/español | [/es/weather/germany/berlin](https://weathervio.com/es/weather/germany/berlin) | 200 | 1308 ms | — |
| locales/arabisch | [/ar/weather/germany/berlin](https://weathervio.com/ar/weather/germany/berlin) | 200 | 6221 ms | — |

### Direkte API- und Dienstproben

| Prüfpunkt | HTTP | Daten, Quelle oder Limit | Dauer |
|---|---:|---|---:|
| Health und Release | 200 | ok | 203 ms |
| Werbeverzeichnis | 404 | erwartet bei deaktivierter Werbung | 782 ms |
| Kurzprognose Berlin | 200 | weatherapi · aktuelle Werte · 72 Stunden · 3 Tage | 33 ms |
| Kurzprognose Hamburg | 200 | weatherapi · aktuelle Werte · 72 Stunden · 3 Tage | 33 ms |
| Kurzprognose London | 200 | weatherapi · aktuelle Werte · 72 Stunden · 3 Tage | 40 ms |
| Vorhersage/Nowcast Berlin | 200 | metno · aktuelle Werte · 88 Stunden · 11 Tage · 88 stündliche Regenwerte | 26 ms |
| Vorhersage/Nowcast Hamburg | 200 | metno · aktuelle Werte · 85 Stunden · 11 Tage · 85 stündliche Regenwerte | 127 ms |
| Vorhersage/Nowcast London | 200 | metno · aktuelle Werte · 93 Stunden · 11 Tage · 93 stündliche Regenwerte | 130 ms |
| DWD-Radar | 200 | 13 Radarframes | 2896 ms |
| WeatherAPI Temperaturkachel | 200 | PNG, 2208 Byte | 22 ms |
| WeatherAPI Luftdruckkachel | 200 | PNG, 1768 Byte | 120 ms |
| Wolken Berlin | 429 | upstream_rate_limited · Retry-After 29 s | 35 ms |
| Amtliche Warnungen Berlin | 200 | DWD · Feedstatus ok · 0 Meldungen | 71 ms |
| Amtliche Warnungen London | 200 | MeteoAlarm · Feedstatus ok · 0 Meldungen | 1666 ms |
| Amtliche Warnungen New York | 200 | NWS · Feedstatus ok · 1 Meldungen | 234 ms |
| Unwettermodell Berlin | 429 | rate_limited · Retry-After 857 s | 26 ms |
| Modellierte Luftqualität Berlin | 429 | rate_limited · Retry-After 897 s | 21 ms |
| Stationsluft Berlin | 200 | Berlin Mitte · 3 Schadstoffwerte | 48 ms |
| Stationsluft Hamburg | 200 | Hamburg Sternschanze · 5 Schadstoffwerte | 92 ms |
| Stationsluft London | 204 | keine UBA-Station im Ergebnis | 22 ms |
| WeatherAPI Luftprodukt (Schalter) | 204 | Produkt deaktiviert | 31 ms |
| WeatherAPI Archivprodukt (Schalter) | 204 | Produkt deaktiviert | 28 ms |
| Wetterrückblick Berlin | 200 | dwd · Berlin-Tempelhof · 14 Stations-Tage | 89 ms |
| Wetterrückblick Hamburg | 200 | dwd · Hamburg-Fuhlsbüttel · 14 Stations-Tage | 161 ms |
| Wetterrückblick London | 429 | rate_limited · Retry-After 849 s | 21 ms |
| Langfrist Berlin | 429 | rate_limited · Retry-After 849 s | 23 ms |
| Ensemble Berlin | 429 | rate_limited · Retry-After 38025 s | 105 ms |
| Klima Berlin (kleine Stichprobe) | 429 | rate_limited · Retry-After 847 s | 57 ms |
| Profiwetter Berlin | 429 | rate_limited · Retry-After 846 s | 22 ms |
| Flugvorhersage Berlin | 429 | rate_limited · Retry-After 845 s | 27 ms |
| METAR Berlin | 200 | EDDB · METAR 2026-12-22T13:20:00.000Z | 35 ms |
| METAR London | 200 | EGLC · METAR 2026-12-22T13:20:00.000Z | 1135 ms |
| Seewetter Nordsee | 429 | rate_limited · Retry-After 38019 s | 69 ms |
| Länderkarte Kurzwerte Berlin | 200 | metno · aktuelle Werte · 88 Stunden · 11 Tage · 88 stündliche Regenwerte | 171 ms |
| Städte in der Nähe | 200 | candidates 240 | 38 ms |
| Ortsauflösung Berlin | 200 | place | 24 ms |
| Suchvorschläge Berlin | 429 | rate_limited · Retry-After 38016 s | 206 ms |
| Wolken Berlin, erneuter Abruf | 200 | MET Norway · neun Punkte nach einer 429-Antwort mit 28 s Wartezeit | — |
| Copilot, frageloser Abruf | 400 | erwartete Eingabevalidierung | — |

### Browserstichproben auf Desktop

| Ansicht | HTTP | Bedienung oder Daten |
|---|---:|---|
| [/de](https://weathervio.com/de) | 200 | Weathervio – Live-Wetter, Radar, Luftqualität und Klima weltweit |
| [/de/hourly-weather](https://weathervio.com/de/hourly-weather) | 200 | Stündliche Vorhersage |
| [/de/weather-map](https://weathervio.com/de/weather-map) | 200 | Wolken, Wind, Luftdruck ausgewählt. Live-Wetterkarte – Radar, Wind & Temperatur |
| [/de/weather-history](https://weathervio.com/de/weather-history) | 200 | 14 ausgewählt. Wetterrückblick · Berlin |
| [/de/air-quality/germany/berlin](https://weathervio.com/de/air-quality/germany/berlin) | 200 | Luftqualität in Berlin, Deutschland |

### Rohdaten

[HTTP-Stichprobe](../.validation-cache/production-views-http.json) · [API-Proben](../.validation-cache/production-views-api.json) · [Mobilbrowser](../.validation-cache/production-views-browser.json) · [Zusatzansichten](../.validation-cache/production-views-browser-extra.json) · [Desktop](../.validation-cache/production-views-browser-desktop.json) · [Karten, Surfspot und Embed](../.validation-cache/production-views-supplement.json)
