# GEO, Märkte, Nutzwert und Wachstum

## Historische KI-Stichprobe

Die drei bereitgestellten rumänischen Abfragen hatten zusammen ein geschätztes monatliches Google-Suchvolumen von 3.570. ChatGPT erwähnte und zitierte Weathervio in drei Fällen. Die Zitationspositionen waren 6, 8 und 5. Für Google AI Overviews gab es nach der übermittelten Methodik eine Antwort ohne Weathervio-Zitat und zwei Versuche ohne AI Overview. Das entspricht für diese Stichprobe einer Antwortverfügbarkeit von 1/3 und einer Zitationsrate von 0/1 vorhandenen Antworten. Erhebungsdatum und Wiederholungszahl wurden nicht mitgeliefert.

Die zwei zitierten URLs besitzen beobachtbar lokalisierte Ortsnamen, klaren Wetter-Intent, eindeutige Titel und Orts-/Breadcrumb-Objekte. Diese Eigenschaften passen zum Inhalt der Abfragen und sind plausible Hypothesen zur damaligen Nützlichkeit. Dieselben Merkmale existieren auch im Vergleichskorpus. Acht der 30 Kontrollen besaßen zum Messzeitpunkt stärkere Sichtbarkeitssignale als die zitierten Seiten, darunter Hreflang und vollständigeres Wetter-HTML. Weder der heutige Zustand noch die historische Stichprobe bestimmt den Grund einer früheren Zitation. Für die Vergleichsseiten liegen keine bekannten Zitate vor. Es wurde keine Negativmessung in allen KI-Systemen durchgeführt.

Die historische Rangfolge und Wettbewerberwerte sind im Baseline-JSON als Angaben der vorgelegten Auswertung erhalten. Die Prozentwerte verschiedener Domains lassen sich ohne Anbieter-Denominatoren und Wiederholungsmessungen nicht in Treffer pro drei Abfragen umrechnen.

## Öffentlich beobachteter Wettbewerb

| Quelle | Sichtbare Merkmale | Konsequenz für Weathervio |
|---|---|---|
| Meteoblue, Thessaloniki | Ortsdaten, Höhe, textliche Tagesentwicklung, 7-Tage-Ansicht und Meteogramm. Separate Modellvergleichsseite erklärt verschiedene Eingangsmodelle und die räumliche Auflösung. | Nutzbare Tagesantwort, aktualisierte Quellenzeile und Modellherkunft am Wetterkopf prüfen. [Stadtseite](https://www.meteoblue.com/en/weather/week/thessaloniki_greece_734077) · [Modellvergleich](https://www.meteoblue.com/en/weather/forecast/multimodel/thessaloniki_greece_734077) |
| Meteoblue, öffentlicher Bericht | Monatlicher Bericht zu Windprognosen mit Referenzmodell und Stationsvergleich. | Künftig Prognosen vor Ereigniseintritt speichern und auf echte Beobachtungen abgleichen. [Bericht November 2026](https://www.meteoblue.com/pub/verification/reports/wind_2026_11_external.pdf#page=2) |
| XIONIA, regionaler Wettbewerber | Öffentlich sichtbarer Thessaloniki-Modellvergleich mit stündlichen Daten, Ensembles und eindeutiger Quellennennung. | Lokale Produktseiten mit Zeitbezug und Erklärung der Quellengültigkeit untersuchen. [Vergleich](https://xionia.com/prognwsi_kairou/poleis/thessaloniki_en.html) |
| AccuWeather, Windy, Weather.com, emy.gr | Vorliegende historische Vergleichsprozente je Anbieter. Kein vollständiger aktueller HTML-/Mobile-/CWV-Vergleich dieser vier Domains. | Technische Vergleichswerte offen halten, bis diese mit gleichen Bedingungen und zulässigem Zugriff erhoben wurden. |

## Märkte und Suchintentionen

| Markt | Pilotintentionen | Aktuell verfügbare Evidenz |
|---|---|---|
| Deutschland | Frankfurt heute, Wetter morgen, Wandern, Prognosegenauigkeit | Lokale i18n-Fixture und öffentliche HTTP-Stadtstichprobe. |
| Rumänien | Salonic, București, Wochenende, Wetterwarnungen | Historisches Anbieter-Sample mit drei Keywords und aktueller HTML-Audit mit 30 Kontrollseiten. |
| USA | New York, Wochenendvorhersage, Sonnentage | Öffentliche HTTP-Probe für New York. |
| Frankreich | Paris, météo demain, beste Reisezeit | Öffentliche HTTP-Probe für Paris und französische Vergleichsvariante. |
| Großbritannien | London, weekend weather, Regen | Öffentliche HTTP-Probe für London. |
| Spanien | Madrid, mañana, playa | Locale-Manifest und Pilot-Queries. |
| Italien | Roma, domani, Reisezeit | Locale-Manifest und Pilot-Queries. |
| Griechenland | Αθήνα, Θεσσαλονίκη, Inseln, Hitzebelastung | Orts- und Variantenvergleich. |
| Ungarn | Budapest, Nyíregyháza, Wochenende | Orts- und Variantenvergleich. |
| Tunesien | météo Tunis, الطقس في تونس, Küste | Öffentliche HTTP-Probe für Tunis und lokale arabische Browser-Fixture. |

Impressionen, Klicks, CTR, durchschnittliche Position, tatsächlicher Indexstatus, Top-Queries, Landingpages, Backlinks und aktuelle KI-Messwerte fehlen für alle zehn Märkte. Rumänien ist als Testmarkt aufgrund des konkreten Zitationskorpus geeignet. Eine Marktpriorisierung nach Wachstum braucht GSC- und Bing-Exporte und Sicht auf Quoten, Locale-Qualität und Inhaltslücken. Geografischer Suchmarkt und Sprachpräfix im URL-Pfad sind eigene Dimensionen.

### Priorisierung vorhandener Seiten

Zusätzliche Pilotbewertung mit normalisierten Messwerten von 0 bis 100. Gewichte für Nachfrage 30 %, GSC-Impressionen 25 %, Vollständigkeit 15 %, Datenqualität 10 %, beobachtete Linkstärke 10 % und beobachtete KI-Zitate 10 %. Die Summe wird durch die Summe gemessener Gewichte geteilt. Messabdeckung daneben als Summe der vorhandenen Gewichte ausweisen. Echte Null ist ein Messwert. Fehlende Messwerte lassen sich mit voller Abdeckung nicht gleichsetzen. Quellen, Zeitraum, Normalisierung und Freigabe müssen je Faktor nachvollziehbar sein.

Pilot mit 100 URLs und einer Vergleichsgruppe. Phasen bis 1.000 und 10.000 nur bei stabiler Qualität und belegtem Interesse. Bestehende Index-Value-Heuristik dient als zusätzlicher Hinweis. Sie nutzt teilweise Populationsproxies und ersetzt die Messwerte für den Pilot nicht. Technische Probleme, Lizenz oder meteorologisch unbrauchbare Daten können eine Veröffentlichung blockieren. Der Pilot verändert keine Indexregeln automatisch.

Der lokale [Scorer](opportunity-score.py) nimmt pro JSONL-Zeile eine kanonische URL als url und die vorhandenen Faktoren als signals auf. Er meldet für jede Zeile Score, Messabdeckung und fehlende Signale. Die Faktornamen stehen im Skript. Vor einer Rangliste nur Seiten mit vergleichbarer Messabdeckung, Beobachtungszeit und Datenlizenz zusammenführen.

## Messbetrieb

1. Die 50 Abfragen im [Pilotkorpus](prompt-pilot.json) pro Markt und Oberfläche unter gleichbleibenden Einstellungen wiederholen. Methode, Locale, Bildschirmfläche, Suchmodus, Abfrageversion, Zeit und Antworten dokumentieren. Eine Suche im UI und eine API-Antwort sind eigene Messreihen.
2. Der lokale [CSV-Import](geo-import.py) erwartet UTF-8 und das folgende normalisierte Format. Ein SEOmonitor-Originalexport muss vor dem Import auf dieses Format abgebildet werden. Es ist möglich, eine Zitation ohne exportierte URL festzuhalten. Die Position ist optional. Nur beobachtete Weathervio-URLs eintragen.

~~~csv
external_id,engine,surface,market,locale,query,query_version,measured_at,method,source,status,cited_url,citation_position,sample_weight
~~~

Die zulässigen Zustände sind mentioned_and_cited, mentioned_only, cited_only, neither, no_answer, error und not_measured. Doppelte Paare aus Quelle und externer ID werden abgelehnt. Die Erwähnungs- und Zitationsrate verwenden gültige KI-Antworten als Nenner. Die Antwortverfügbarkeit verwendet gültige Versuche. Gewichtete Kennzahlen enthalten nur Gewichtswerte aus dem Export und weisen ihre eigene Stichprobengröße aus. Die historischen Werte mit unbekanntem Datum bleiben im separaten Baseline-JSON.

3. In der bestehenden GSC-Ingestion aggregierte Query-, Page- und Country-Größen prüfen. Für detaillierte Marktsegmente mit Device und Datum sind passender Export oder partitionierte API-Abfragen nötig. Anonymisierte Queries, Datenverzögerung und API-Topzeilen begrenzen die Abdeckung. GSC-Generative-AI-Berichte und Bing-AI-Performance sind offiziell dokumentiert. Freischaltung, API-Export und Bedeutung für dieses Konto wurden nicht geprüft. Bing Grounding Queries, Bing-Zitate, ChatGPT-Zitate und Google-Zahlen getrennt speichern. [Search Console API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) · [Google-Bericht](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights) · [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
4. GA4-Referral-Sessions mit Referrer oder dokumentiertem UTM erfassen. API-/Bot-Requests nur als Infrastrukturmetrik nutzen. Fehlende Referrer bleiben unzugeordnet. Engagement, wiederkehrende Nutzung und Umsatz je Landingpage nur aus zulässigen Quellen mit dokumentierter Attribution messen. Separate KPIs für klassische Rankings/Impressionen, KI-Erwähnungen, Zitate, Referrals und Brand Search führen.
5. Nach dem Pilot bei Bedarf auf 500 und 2.000 Fragen erweitern. Mess-Versuche, Märkte, Oberflächen und wiederholte Suchanfragen zählen. Datenbank-Erweiterung nur für echte Serien. Im bestehenden Analytics-Speicher lassen sich Messung und mehrere Zitationszeilen mit Fremdschlüssel trennen. Quelle und externe ID deduplizieren. Zeit-/Engine-/Marktindex anhand gemessener Abfragen auswählen. Migrationswiederholung, Aufbewahrung und Rechte in Staging testen.

IndexNow ist bereits angelegt. Neu publizierte, relevant geänderte oder entfernte URLs eignen sich als gezielte Meldungen. Wiederholte Stundenmeldungen aller Wetterorte und Sitemap-Vollpings sind für den Pilot ungeeignet. [IndexNow](https://www.indexnow.org/documentation)

| Grober Planungshorizont | Ziel der Messabdeckung |
|---|---|
| Erster Pilot | 50 feste Abfragen und wiederholte Messung auf ausgewählten Oberflächen. Produktions- und Kontrollgruppen nach Monat vergleichen. |
| Drei Monate | Bis zu fünf Markt-Piloten, rund 30 SEOmonitor-Keywords und 500 eigene Abfragen, sofern Datenzugang und Kosten passen. |
| Sechs Monate | Bis zu zehn Märkte, mindestens 100 verfügbare SEOmonitor-Keywords und bis zu 2.000 eigene Abfragen. Ausweitung nach Stichprobenqualität, realer Nachfrage und Budget. |

Für Zitationszahlen, organische Klicks, Referrals und Anzeigenumsatz fehlen zu Beginn hinreichend große aktuelle Zeitreihen. Ziele hierfür nach der ersten Vergleichsperiode aus beobachteten Werten ableiten.

## Produkt- und Geschäftsplan

| Funktion | Vorhanden oder belegt | Voraussetzung für die nächste Ausbaustufe |
|---|---|---|
| Warme Reiseziele und Beach Weather | Best Weather, Travel und Beach-Routen vorhanden. Die Nutzbarkeit aller datengesteuerten Ausgaben war nicht geprüft. | Gleiche lokale Tagesdefinition, tatsächliche Kandidatenmenge und Ausgabedatum. Wasser, UV, Wellen und amtliche Gefahren getrennt und fehlt ein Wert, sichtbar unvollständig. |
| Ski und Outdoor | Kuratierte Ski-, Surf- und Outdoor-Ansichten sowie Aktivitäten vorhanden. | Komfort als Nutzerpräferenz kennzeichnen. Öffnungsstatus, Lawinenwarnungen und Sicherheit auf geeignete amtliche/verifizierte Quellen beziehen. |
| Climate Explorer | Klimaseiten und Vergleichshubs vorhanden. | Reanalyse- oder Stationsquelle, gegebenenfalls 30-jähriger Referenzzeitraum, Einheit, Fehlwerte und Abdeckung für jede geprüfte Veröffentlichung. |
| Forecast Accuracy Center | Kein aktueller Messreihenbeleg in dieser Sitzung. | Mit 50–100 Standorten beginnen. Prognosen vor dem Ereignis mit Run/Lead-Time einfrieren. Vergleich mit lizenzierten Beobachtungen und Station, Höhe, Abstand, Zeitraum, Einheit, N und Datenlücke veröffentlichen. |
| Einbettung | Weather Widget und Framing-Ausnahme vorhanden. Berlin lieferte produktiv 200 mit noindex. | Benutzergesteuerte, freiwillige Quellenangabe. Vor einer breiten Freigabe Quoten, Consent, Third-Party-Kontext und Missbrauch ohne Privilegien testen. |
| Anzeigen | AdSense und Werbeflächen vorhanden. Aktuelle Consent-, RPM- und Erlösdaten fehlen. | Mobiles Layout und CLS vor allem an Wetterwarnungen, Wetterkopf und Interaktionen vergleichen. Anzeigenpolicy und CMP-Anforderung für den tatsächlichen Markt überprüfen. [AdSense-Platzierung](https://support.google.com/adsense/answer/1346295) |

Für einen Accuracy-Pilot mit 100 Standorten, einem Run pro Tag, vier Vorhersagehorizonten und fünf Metriken entstehen rechnerisch 730.000 Prognosewerte pro Jahr vor Beobachtungen und Indizes. Bei angenommenen 100–300 Bytes pro Wert wären das rund 73–219 MB Rohdaten. Dies ist eine Kapazitätsannahme. Tatsächlicher Speicherbedarf muss an einem lokalen SQLite- oder PostgreSQL-Datenprofil mit Index- und Retentionkosten gemessen werden. Temperatur-MAE/RMSE/Bias und Niederschlags-Brier-Score eignen sich für unterschiedliche Fragen und müssen nach Horizont und Stichprobe veröffentlicht werden.

Ein erstes Linkable Asset eignet sich erst nach geklärter Klima- oder Beobachtungsquelle. Beispiel ist ein Vergleich der Wintermonate für Tunis, Barcelona und Athen. Die Veröffentlichung braucht unveränderliche URL, Methodik, Zeitraum, Standortauswahl, N, Aktualisierungsdatum, zugängliche Tabelle/Visualisierung und Social Preview. Outreach kann anschließend je Zielgruppe erfolgen. Ein Blog erhält einen lokalen Vergleich, ein Tourismusbüro eine Wetter-/Klimareferenz, ein Hotel oder Campingplatz die Widget-Demo und eine Redaktion Methodik und Ergebnisse. Keine Kontaktaufnahme wurde ausgelöst.

**Entwurf für eine Reise- oder Wissenschaftsredaktion**

> Guten Tag, wir haben die Wintermonate in Tunis, Barcelona und Athen mit derselben Datengrundlage verglichen. Die Seite enthält die Monatswerte, den Referenzzeitraum und die Berechnungsmethode. Falls sie für Ihren Beitrag zu Winterreisezielen relevant ist, können Sie die Tabelle als Quelle verwenden. Bei Fragen zu Auswahl oder Datenlücken geben wir gerne Auskunft.

Das ist eine Vorlage für eine spätere tatsächlich veröffentlichte Analyse. Für aktuelle Umsatz- oder Trafficprognosen fehlen belastbare Session- und RPM-Daten. Planungsziele für Zitate und Märkte bleiben an Erhebungsmethode, Abdeckung und verfügbare Kosten gebunden.
