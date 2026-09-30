# Weathervio: Commits und Bewertung der Web-Ansichten

Stand: 29.09.2026, Europe/Berlin. Kalenderwoche 40, seit Montag, 28.09.2026.

**Ergänzende Prüfung am Abend:** 16 weitere lokale Browseraufrufe mit Edge/Playwright, jeweils HTTP 200, bei 1440 × 1000 Pixeln im hellen Thema. Die Aufnahmen heißen `followup-*.png` und `followup-*.json` im unten genannten Ergebnisverzeichnis. HTTP 200 bedeutet nicht, dass alle Wetterdaten geladen wurden. Nachrichten, Surfspot-Verzeichnis, Suche, Städteverzeichnis, Widget, Über uns, Kontakt, Impressum und die fünf Aktivitätsranglisten konnten nun visuell beurteilt werden. Wetterkarte, Landesvorhersage und „Bestes Wetter“ blieben zum Aufnahmezeitpunkt unvollständig. Die unten stehenden Bewertungen berücksichtigen diese Ergänzung. Die dunklen Desktop-Ansichten und mobilen Aufnahmen der ersten Prüfung wurden ergänzend erneut gesichtet. Es wurden keine Anwendungsänderungen vorgenommen.

## Prüfgrundlage

Geprüft wurde das aktuelle Frontend `web/`, Version 1.35.77, auf dem lokalen `main` bei `8e7e968a`. Der lokal gespeicherte Remote-Verweis `origin/main` steht bereits auf `2398dc8b`, acht Commits weiter. Es wurde kein Fetch, Pull oder Checkout ausgeführt. Das ältere Verzeichnis `wetter-getter-frontend/` und die Flutter-Oberflächen sind nicht Gegenstand der Web-Bewertung.

49 deutsche Routen wurden im lokalen Browser aufgerufen; 41 lieferten einen erfassten HTTP-200-Status. Einige Aufnahmen zeigten noch Ladezustände. Ausgewählte Ansichten wurden zusätzlich mit längerer Wartezeit und bei 390 Pixel Bildschirmbreite angesehen. Screenshots und erfasste Seitentexte liegen unter `web/test-results/review-20260929/`. Die öffentliche Website antwortete beim direkten Abruf mit HTTP 429. Lokale Kompilierung und nicht verfügbare Backend-Dienste begrenzten die Prüfung; daraus leite ich keine Aussage über die Geschwindigkeit oder Verfügbarkeit der Produktionsseite ab.

Die Noten sind subjektive Produkt-/UX-Einschätzungen von 1 bis 10. Sie bewerten Verständlichkeit, Struktur, Gestaltung und den Weg zu den Daten. Sie sind weder ein Nachweis meteorologischer Genauigkeit noch ein vollständiger Funktions-, Barrierefreiheits- oder Sicherheitstest. Insbesondere wurden keine Copilot-Antwortqualität und keine externe Nachrichtenübermittlung getestet.

**Kennzeichnung:** Ohne Stern liegen sichtbare Browser-Inhalte als Bewertungsgrundlage vor; ergänzend wurde Code gelesen. **\*** bedeutet eine vorläufige Bewertung überwiegend anhand von Code und/oder Seitentext, weil die vollständige Darstellung nicht belastbar geprüft werden konnte. **—** bedeutet keine seriöse Gesamtnote möglich. Orts-, Sprach- und Zeitraumvarianten sind als Ansichtsfamilien zusammengefasst, nicht einzeln geprüft.

## Commits dieser Woche

Alle folgenden Einträge stammen vom Montag, 28.09.2026. In den lokal bekannten Referenzen sind es zwölf Sachänderungen und ein Merge; fünf davon sind bereits im ausgecheckten `main` enthalten. Auch die zusätzlichen acht Einträge sind im lokal gespeicherten `origin/main` enthalten.

| Uhrzeit | Commit | Änderung | Im lokalen main? |
|---|---|---|---|
| 23:51 | `2398dc8b` | Web 1.35.79: 60 weitere Stadtporträts in 34 Sprachen, Charge 22. | Nein |
| 17:11 | `f75fe1f6` | Zusammenführung von origin/main in den Mobile-Audit-Branch. | Nein |
| 17:11 | `3a66abbd` | Mobile 1.58.9: Roadmap korrigiert, zwei Überläufe auf 390-Pixel-Telefonen behoben. | Nein |
| 16:47 | `eae64cdb` | Web 1.35.78: Stadtporträts für 60 kuratierte Reiseziele, Charge 21. | Nein |
| 16:41 | `46125468` | Mobile 1.58.8: Kompass-Lokalisierung und griechische Richtungsangaben korrigiert. | Nein |
| 16:23 | `a963c941` | Mobile 1.58.7: Vereinheitlichung von Sheets und sicheren Bildschirmrändern. | Nein |
| 16:07 | `02a58d4e` | Mobile 1.58.6: Lücke in der UI-Prüfregel und betroffene Kacheln korrigiert. | Nein |
| 15:58 | `03b89f9a` | Mobile 1.58.5: Überläufe bei 200 % Systemschrift und abgeschnittene Übersetzungen korrigiert. | Nein |
| 15:48 | `8e7e968a` | Mobile 1.58.4: Favoriten/Verlauf getrennt, Suchzustände verbessert. | Ja |
| 15:30 | `0140e896` | Mobile 1.58.3: fest codierte dunkle Farben und Kontrastprobleme im hellen Thema korrigiert. | Ja |
| 15:19 | `d183283a` | Mobile 1.58.2: RTL-Geometrie und Zuordnung von Diagrammbeschriftungen korrigiert. | Ja |
| 15:05 | `e1c353d0` | Mobile 1.58.1: sichtbare Übersetzungsschlüssel durch korrekte Beschriftungen ersetzt. | Ja |
| 14:23 | `4dc21f65` | Web 1.35.77: IndexNow-Skript und Deployment-Dokumentation an Cron-Aufruf und Optionen angepasst. | Ja |

Die Änderungen dieser Woche konzentrieren sich damit auf Mobile-Qualität sowie Web-Inhalte und Suchmaschinen-Indexierung. Die größere Web-UI ist überwiegend schon vorher entstanden. Die Commit-Beschreibungen dokumentieren Änderungen, nicht meine erneute Ausführung der darin erwähnten Tests oder Serverarbeiten.

## Gesamturteil

**Mein vorläufiger Produkteindruck: 7,5/10.** Weathervio besitzt eine erkennbare visuelle Identität: dunkle Flächen, konsistente Karten, Wetterzeichen, zurückhaltendes Cyan und gut hervorgehobene Hauptwerte. Besonders die Übersicht, die lokale Wetterseite, die Stundenansicht und die Unsicherheitsdarstellung der Langfristprognose überzeugen.

Der größte Verbesserungsbedarf liegt im Weg zur Antwort. Die App wechselt zwischen direkt nutzbaren Werkzeugen und vorgelagerten Verzeichnis-/Erklärseiten. Trotz bereits ausgewähltem Berlin verlangen manche Fachansichten einen weiteren Ortsklick. Wiederholte Erklärtexte, Werbung und globale Ortslisten verlängern Seiten, ohne die lokale Frage immer besser zu beantworten. Auf Mobilgeräten beanspruchen Kopfbereich, große Wetterkarte und der eingeblendete Werbehinweis viel Platz.

## Hauptnavigation: jede Ansicht

| Ansicht | Note | Urteil und wichtigste Verbesserung |
|---|---:|---|
| Wetterübersicht | 8/10 | Starker Temperaturfokus, verständliche Kennzahlen und Stundenleiste. Mobil den großen Kopf-/Hero-Bereich verkürzen, damit mehr Vorhersage sofort sichtbar wird. |
| Wetterkarte | — | Ebenenauswahl und Kartenbedienung sind nachvollziehbar angelegt. Die Karte blieb in den lokalen Aufnahmen unvollständig; keine belastbare Bewertung der eigentlichen Kartenfunktion. |
| Landesvorhersage | — | Land, Wettergröße und Tag bilden eine sinnvolle Bedienlogik. Lokale Darstellung nicht zuverlässig vollständig; außerdem werden Wetterkarte und Landesvorhersage gleichzeitig als aktiv markiert. |
| Wetter-Copilot | 7/10 | Gute Beispielfragen und klare Eingabe. Die große leere Chatfläche sollte mit einer kurzen lokalen Zusammenfassung starten. Antwortqualität nicht getestet. |
| Reisewetter | 8/10 | Anschauliche Ranglisten mit Temperatur, Wetterzustand, Score und Warnhinweisen. Die vielen Filter brauchen eine deutlichere Priorisierung. |
| Regenradar / Nowcast | 6,5/10* | Die Einstiegsseite erklärt die Funktion, liefert aber nicht unmittelbar die Antwort für den gewählten Ort. Lokalen Regenbeginn bzw. Trockenfenster zuerst zeigen. |
| Stündliches Wetter | 8,5/10 | Sehr brauchbare Kombination aus Stundenstreifen, auswählbaren Details und Tabelle mit Export. Die breite Tabelle und der lange mobile Einführungstext erhöhen die Bedienlast. |
| Langfristprognose | 8,5/10 | Konfidenzkegel, Prognosehorizont und schraffierter unsicherer Bereich sind starke Elemente. Begriffe wie Spread, Ensemble und Konfidenz direkt verständlich erklären. |
| Profi-Wetter | 7,5/10 | Eigenständige Visualisierungen für Solar, Wind und weitere Branchen. Ein Einstieg nach Branche würde die hohe Informationsdichte besser ordnen. |
| Wetterrückblick | 7,5/10* | Sinnvolle Kombination aus Trends, Summen, Wind und Extremwerten. Im erfassten Zustand steht bei Auswahl 30 zugleich „Letzte 31 Tage“; Zeitraumlogik und Beschriftung abgleichen. |
| Klima | 8/10* | Viel Substanz: Referenzzeitraum, Anomalien, Langzeittrend, Gradtage und Rekorde. Eine kurze Kernaussage sollte die vielen Fachkennzahlen erschließen. |
| Unwetterwarnungen | 6/10 | Gut gestaltete Gefahrenanzeige, aber amtliche Warnungen stehen hinter mehreren Modellmodulen. Schwerer wiegt die fehlende Unterscheidung zwischen Abruffehler und leerer Warnliste. |
| Luftqualität | 7,5/10 | Die lokale Seite zeigt Schadstoffe und Zeitverläufe gut. US-AQI und europäischer AQI ergeben sichtbar unterschiedliche Einstufungen; Bezugsmaßstab durchgängig klar halten und den Umweg über den Hub verkürzen. |
| Pollen | 8/10 | Die lokale Ampel, Allergen-Aufschlüsselung und Mehrtagesmatrix erklären den Nutzen schnell. Der Hub bietet unter „Beliebte Städte“ auch Orte außerhalb der beschriebenen Europa-Abdeckung an. |
| Hitzestress | 7/10* | Stundenbezogener Risikoverlauf und Ausblick sind sinnvoll konzipiert. Auf der Einstiegsseite schneller zu den konkreten lokalen Daten führen; vollständige Detaildarstellung nicht geprüft. |
| UV-Index | 8/10 | Schutzfenster und Tageskurve sind anschaulich. Die Karte heißt „UV-Index jetzt“, stellt aber prominent das Tagesmaximum dar; diese beiden Zeitbezüge stärker trennen. |
| Hochwasserrisiko | 6,5/10* | Modellkontext und Ensemble sind sinnvoll. Auf dem Hub stehen globale Temperaturen und Wind vor Flussdaten; die lokale Detailseite konnte nicht vollständig geladen werden. |
| Bergwetter / Gipfelverzeichnis | 7,5/10 | Große Sammlung mit regionalem Einstieg. Temperaturvergleiche allein passen schlecht zum Versprechen „Bestes Wetter“ am Berg; Wind und Gefahren sollten stärker führen. |
| Strandwetter | 7,5/10 | Eigenständiger Einstieg und gute regionale Gliederung. Schon im Verzeichnis Wasser, Wellen und Badekomfort statt überwiegend Lufttemperatur zeigen. |
| Skiwetter | 6,5/10 | Nahe Skigebiete und Länderstruktur helfen. Die Formulierung „Wer heute die Wärme sucht“ passt nicht zum primären Ski-Nutzen; Schnee und Saisonstatus priorisieren. |
| Beste Reisezeit | 7,5/10 | Die Bewertungsmethode wird nachvollziehbar erklärt. Ideale Monate direkt an den Reisezielen anzeigen, damit der Hub selbst die Kernfrage beantwortet. |
| Event-Wetter | 7,5/10* | Zeitbezug, Kategorien und anstehende Events sind sinnvoll. Die vollständige visuelle Darstellung blieb unvollständig; Ortsnähe und nächste Termine sollten den Einstieg führen. |
| Länder | 7/10 | Kontinent-, Alphabet- und Sortierauswahl schaffen Orientierung. Sichtbare Temperaturwerte brauchen eine klare Erklärung, welchen Ort bzw. welche Aggregation sie repräsentieren. |
| Vergleich | 6,5/10 | Klarer Nutzen, aber zunächst Erklärungskarten und weitere Klicks. Zwei direkt bedienbare Stadtfelder samt sofortigem Vergleich gehören an den Anfang. |

## Weitere Fach-, Detail- und Serviceansichten

| Ansicht / Familie | Note | Urteil und wichtigste Verbesserung |
|---|---:|---|
| Wetter je Stadt, einschließlich Zeitraumvarianten | 8,5/10 | Der lokale Bildkopf macht die Seite eigenständig; Stunden, Heute und Auffälligkeiten folgen logisch. Auf dem Telefon beginnt die Stundenprognose spät. Berlin wurde als Beispiel betrachtet; weitere Zeitvarianten nicht einzeln getestet. |
| Solar / PV | 8/10* | Ertrag, Produktionsverlauf und Systemannahmen bilden eine konkrete Entscheidungshilfe. Die lokalen Daten sollten schneller erreichbar sein als der Erklärungshub. |
| Windenergie | 7,5/10* | Höhenprofil und Leistungskurve machen den Zusammenhang verständlich. Den Bezug auf eine generische Anlage bei den Ergebnissen deutlich halten. |
| Agrarwetter | 7,5/10* | Bodenprofile und Wasserbilanz geben der Ansicht einen eigenen Zweck. Eine priorisierte Tagesaussage würde den Einstieg erleichtern. |
| Flugwetter | 7/10* | Flugkategorie, Höhen-/Pistenwind und weitere Kennzahlen sind sinnvoll gegliedert. Vollständige Darstellung nicht geprüft; Modellschätzungen am jeweiligen Wert kenntlich machen. |
| Flughafenwetter | 8/10 | Vergleichbare Flughafenkarten mit Sicht, Wind und Wolkenuntergrenze; Modellcharakter direkt erläutert. Einstieg über nahe Flughäfen weiter stärken. |
| Segelflugwetter | 7/10* | Thermik-/Profil- und Windabschnitte bilden einen eigenständigen Fachnutzen. Die lokale Browseransicht blieb unvollständig; Bewertung bezieht sich auf die Struktur. |
| Prognose-Konfidenz | 8/10* | Unsicherheitskorridor, Regenwahrscheinlichkeit und Tabelle helfen, Vorhersagen einzuordnen. Überschneidung zur Langfristprognose klar erklären. |
| Wetternachrichten | 6/10 | Erneut vollständig als Verzeichnis geladen. Übersichtliche Länderblöcke, aber „444 News“ führt zu Themen wie Hitze, Frost und Sturm ohne sichtbares Veröffentlichungsdatum in der Übersicht. Konkrete aktuelle Meldungen mit Zeitpunkt und Quelle vor das Themenverzeichnis stellen. Artikelinhalte nicht einzeln geprüft. |
| Klimarisiko | 7,5/10* | Eigene Fragestellung mit Referenz- und Projektionsperiode sowie verschiedenen Indikatorgruppen. Szenario, Zeitraum und Modellannahmen müssen unmittelbar am Ergebnis verständlich sein. |
| Wetterrekorde | 6,5/10 | Der Einstieg ist überwiegend ein Länderverzeichnis. Einige konkrete aktuelle Spitzenwerte würden das Seitenversprechen schon vor der Länderwahl erfüllen. |
| Luftqualitäts-Verlauf | 5/10 für den gesehenen Leerzustand | Berlin zeigte nur den Hinweis, historische Daten würden vorbereitet. Verständlich formuliert, aber ohne Zeitraum, alternative Auswertung oder direkt passende aktuelle Luftqualitätsansicht. |
| Waldbrandwetter | 7/10* | Eigener Gefahrenscore mit erklärten Einflussgrößen und Ausblick. Die Einordnung als abgeleiteter Modellwert sollte die Ergebnisdarstellung prägen. |
| Flusswetter | 6,5/10* | Abfluss, Verlauf und saisonaler Vergleich ergeben ein stimmiges Detailkonzept. Der Hub zeigt zunächst Temperatur-/Windvergleiche; Abgrenzung zu Hochwasserrisiko schärfen. |
| Bergwetter nach Höhenlagen | 7,5/10* | Höhenprofil, Nullgradgrenze und Schneefallgrenze bieten mehr als eine Stadtprognose. Beziehung zum separaten Gipfelverzeichnis klarer machen. |
| Surf-Vorhersage | 7/10* | Welle, Dünung, Windsee und Temperatur sind zweckmäßig. Der Hub empfiehlt auch unpassende Binnenstädte; Auswahl konsequent an Küsten ausrichten. |
| Surfspots | 7/10 Hub; 8/10* Detailkonzept | Das Verzeichnis lädt und gliedert 308 Spots nach Regionen. „Bestes Wetter gerade jetzt“ zeigt jedoch Temperaturen und UV statt Wellenhöhe, Periode und Windrichtung. Diese surfbezogenen Werte gehören schon auf die Einstiegskarten. Detailkonzept nur anhand des Codes bewertet. |
| Outdoor-Wetter | 7,5/10* | Aktivitätsspezifische Gewichtungen sind verständlicher als ein universeller Wetterwert. Für den eigenen Ort passende Zeitfenster unmittelbar sichtbar machen. |
| Aktivitäts-Ranglisten: Wandern, Laufen, Radfahren, Camping, Grillen | siehe Einzelnoten unten | Jetzt alle fünf im Browser aufgerufen; die Rangdaten waren lokal nicht verfügbar. |
| Städteverzeichnis | 5/10 im gesehenen Leerzustand | Suche und Kontinentfilter sind klar. Die eigentliche Auswahl bleibt leer; die Abdeckungszahlen zeigen dreimal 0, während Erklärungstexte eine große Datenbasis versprechen. Abrufstatus anzeigen und Suchfeld vor den weltweiten Wettertext setzen. Kein Nachweis eines Produktionsausfalls. |
| Suche | 5/10 im gesehenen Leerzustand | Berlin wird lokal nicht gefunden. „Probiere eine davon“ erscheint ohne Vorschläge; zudem deutscher Hauptinhalt mit englischem Footer und Seitentitel. Datenfehler und fehlenden Treffer unterscheiden, Hinweis an tatsächlich vorhandene Alternativen anpassen. Erfolgreiche Suche nicht verifiziert. |
| Wetter-Widget-Konfigurator | 8/10 | Ort/URL, Sprache, Einheit, Thema und Tage stehen neben einer geladenen Berlin-Vorschau. Klarer, kompakter Ablauf. Builder selbst nur auf Englisch; lokalisieren und Größenwahl anbieten. Kopieren und Einbettung auf einer fremden Website nicht getestet. |
| Über uns / Datenquellen | 7,5/10 | Gut gegliederte Quellen-, Aktualisierungs- und Bewertungsinformationen. Aussagen wie „jeder Ort immer ein Ergebnis“ sind sehr absolut; beobachtbare Datenabdeckung und Grenzen präziser formulieren. |
| Kontakt | 8/10 | Verständliche Anliegen, konkrete Angaben für Fehlermeldungen und sichtbare Antwortzeit. Orts- und Seitenkontext bei einer Fehlermeldung automatisch vorbelegen. Keine Nachricht versendet. |
| Datenschutz | 7/10 | Gut gegliederte Textansicht mit nachvollziehbaren Themenblöcken. Sprungnavigation würde die lange Seite erleichtern. Keine rechtliche Prüfung. |
| Impressum | 6/10 für Darstellung und Informationswirkung | Lesbare Abschnitte, aber die Anschrift wird lediglich „auf Anfrage“ bzw. für einen späteren kommerziellen Start angekündigt. Das wirkt als Informationsseite unfertig. Keine rechtliche Bewertung. |
| Einstellungen im Kopfmenü | 7/10* | Sprache, Einheiten und Farbschema liegen kompakt zusammen. Im selben „Mehr“-Begriff wie die Fachnavigation steckt Verwechslungsgefahr; kein eigenständiger Einstellungs-Screen. |
| 404-Ansicht | 8/10 | Verständliche Meldung mit Wegen zur Übersicht, Suche, Ländern und Reiseansicht; der Nutzer bleibt nicht in einer Sackgasse. |

## Wichtigste Befunde und Reihenfolge

1. **Warnzustände unterscheiden.** `src/lib/warnings.ts:33` liefert bei HTTP-Fehlern `[]`, ebenso bei Exceptions. `src/components/severe/SevereView.tsx:700` behandelt eine leere Liste als „keine Warnungen“. Der Code erlaubt deshalb eine irreführende Entwarnung bei Abruffehlern. Außerdem steht das Warnmodul erst hinter Konvektionsausblick, Nowcast, Gefahrenmatrix und Zeitachse (`SevereView.tsx:183`).
2. **Lokale Antwort direkt zeigen.** Luftqualität, Pollen, UV und weitere Themen besitzen nützliche Stadtansichten. Der Aufruf aus der App-Navigation sollte den bereits gewählten Ort unmittelbar nutzen oder zumindest die wichtigsten lokalen Daten auf dem Hub zeigen.
3. **Mobile Flächen priorisieren.** Der Adblock-/Finanzierungshinweis verdeckte in den Aufnahmen einen erheblichen Teil des Inhalts, beim Copilot auch den Eingabebereich. Eine kleinere, weniger überlagernde Darstellung wäre hilfreicher. Die lokalen „Slot fehlt“-Werbeflächen sind Entwicklungsplatzhalter und kein Nachweis, dass die öffentliche Seite so aussieht.
4. **Navigation eindeutig markieren.** `src/components/shell/nav-items.ts:190` verwendet `bare.startsWith(href)`. Damit passt `/weather-map-forecast` auch auf `/weather-map`. Beide aktiven Einträge wurden im Browser bestätigt. Ein Pfadsegmentvergleich wäre präziser.
5. **Spezialseiten inhaltlich spezialisieren.** Schnee/Saison auf Ski, Wasser/Wellen am Strand, Abfluss bei Flüssen und Küstenorte beim Surf-Einstieg. Allgemeine Wettervergleiche und unpassende Ortsvorschläge schwächen die ansonsten guten Spezialfunktionen.

Anwendungscode wurde nicht geändert. Der für die Prüfung gestartete Entwicklungsserver wurde beendet. Die lokal vorhandene unversionierte `Microsoft/`-Struktur wurde nicht verändert.

## Ergänzende Einzelbewertungen und Abdeckung

Die Bewertung gilt für Ansichtsfamilien. Sprachfassungen, einzelne Städte, Länder, Kontinente, Flughäfen, Events und Zeitraumvarianten wurden nicht alle separat aufgerufen. Die erste Tabelle umfasst die Hauptnavigation; die folgenden Zeilen ergänzen dort nicht separat aufgeführte Oberflächen. Eine Codebewertung ist keine Bestätigung einer funktionierenden Live-Ansicht.

| Ansicht | Note | Kritik und konkrete Verbesserung |
|---|---:|---|
| Bestes Wetter: global / regional | — | Globaler Aufruf blieb zum Aufnahmezeitpunkt im Ladezustand. Regionales Ranking nicht separat geladen; keine belastbare Funktionsnote. Ladezustand braucht bei längerem Warten einen nachvollziehbaren Status und erneuten Versuch. |
| Wandern-Rangliste | 6/10 Leerzustand | Eigene Gestaltung und verständliche Bewertungsfaktoren. Ranking fehlt lokal; ein Link zur lokalen Outdoor-Prognose wäre hilfreicher als nur die Aufforderung zum Aktualisieren. Städtekomfort ersetzt keine Einschätzung einer konkreten Bergtour. |
| Laufen-Rangliste | 6/10 Leerzustand | Temperaturpriorität wird erklärt. Die Aussage über schwüle Luft wird durch den gelesenen Score nicht über einen Feuchteparameter abgebildet. Aussagen auf die tatsächlich verwendeten Faktoren begrenzen oder den Score erweitern. |
| Radfahren-Rangliste | 6/10 Leerzustand | Höhere Windgewichtung passt zum Thema. Die Erklärung spricht von Gegenwind, der Score kennt jedoch nur Windgeschwindigkeit, keine Strecke oder Fahrtrichtung. Dies als allgemeinen Windkomfort formulieren. |
| Camping-Rangliste | 5,5/10 Leerzustand | Gut gegliederte Erklärung. „Die Nacht zählt genauso viel wie der Tag“ passt nicht zu einem Ranking, das aktuelle Temperatur und Tages-Regenwahrscheinlichkeit an den Score übergibt. Nachtminimum und Nachtverlauf ausdrücklich berücksichtigen. |
| Grillen-Rangliste | 5,5/10 Leerzustand | Trockenheit und Temperatur sind verständlich erklärt. Die Beschreibung verspricht einen angenehmen Abend, die Berechnung nutzt aber keinen gezielten Abendzeitraum. Abendstunden bewerten und Zeitraum anzeigen. |
| Länder-Detailseite | 7/10* | Städte, Regionen, Flughäfen und Fachlinks ergeben einen brauchbaren Einstieg. Wichtigste regionale Wetterlage vor der Linkfülle zusammenfassen. Grundlage: `Country.tsx`. |
| Amtliche Warnungen je Land | 6,5/10* | Gruppierung nach Schweregrad und lokalisierte Warnungen sind sinnvoll. Eine leere Liste erzeugt auch hier eine Entwarnungsdarstellung; Datenstatus und letzten erfolgreichen Abruf direkt daneben sichtbar machen. Backend-Fehlerpfad nicht separat durchgetestet. Grundlage: `CountryWarningsView.tsx`. |
| Karten-Einstiegsseiten je Ebene | 7/10* | Vorschau, Legende und erklärter Sprung zur Live-Karte sind nachvollziehbar. Der Nutzer gelangt erst mit einem weiteren Klick zur eigentlichen Karte; Vorschau klar als solche kennzeichnen. Grundlage: `MapLayerView.tsx`; keine eigene Live-Funktionsprüfung. |
| Lokale Wetter-FAQ | 7/10* | Wetterabhängige Antworten und Aktualisierungshinweis sind nützlich. Beim Datenausfall bleibt im gelesenen Zweig nur eine Überschrift mit Text; direkten Weg zur Stadtvorhersage ergänzen. Die Familie wird laut Code nicht mehr für den Suchindex beworben. |
| Klima: Zukunftsübersicht | 7,5/10* | Mehrere Veränderungsindikatoren geben einen breiten Überblick. Eine zentrale lokale Aussage und Bezugsperiode vor den Kennzahlen würden helfen. |
| Klima: Temperaturveränderung | 8/10* | Modellspanne und ergänzende Hitze-/Frostkennzahlen sind sinnvoll angelegt. Absolute Temperatur und Änderung gegenüber der Referenz deutlich auseinanderhalten. |
| Klima: Hitzerisiko | 7,5/10* | Heiße Tage, tropische Nächte und Kühlbedarf bilden verschiedene Folgen ab. Kennzahlen priorisieren und Schwellen jeweils direkt erläutern. |
| Klima: Niederschlagsveränderung | 7,5/10* | Jahresmenge, Starkregen und saisonale Unterschiede werden getrennt behandelt. Mehr Jahresregen darf sprachlich nicht automatisch mit weniger Trockenheitsrisiko gleichgesetzt werden. |

Die vier Klima-Unterseiten wurden anhand von `src/components/seo/climate/render.tsx` und `ClimateChangeShell.tsx` beurteilt, nicht als vollständig geladene Browseransichten. Landes-/Kontinent-Verzeichnisse und Detailseiten von Bergen, Stränden, Ski, Surf, Events und Reisezeit gehören zu den oben bewerteten Familien; ihre individuellen Daten und Interaktionen bleiben ungeprüft.

### Neue Befunde aus der ergänzenden Prüfung

- **Leerzustände haben zu wenig Anschluss:** Suche ohne Vorschläge, Städteverzeichnis mit Nullzählern, fünf Ranglisten ohne lokale Alternative. Die fehlenden Daten sind umgebungsabhängig; die sichtbaren Texte und Ausweichwege sind unabhängig davon verbesserbar.
- **Seitenversprechen präzisieren:** „News“ zeigt primär Themenlinks; Surfspots zeigen im Einstieg Temperaturen statt Wellen; Camping-/Grilltexte versprechen einen Nacht-/Abendbezug, den der gelesene Ranking-Aufruf nicht abbildet.
- **Lokalisierung:** Im Suchseitenaufruf stehen deutscher Inhalt und englischer Footer/Seitentitel nebeneinander. Der englische Widget-Builder ist dagegen eine bewusst englische Oberfläche.
- **Helles Thema:** Serviceseiten und Verzeichnisse bleiben klar gegliedert und gut lesbar. Die sehr ähnlichen großen Karten verstärken bei langen Verzeichnissen allerdings die Gleichförmigkeit.

Beleg für den Ranking-Zeitbezug: `ActivityRanking.tsx` übergibt `b.temperature`, `b.windSpeed`, `b.precipProbMax`, `b.cloudCover` und `b.weatherCode` an `activityScore`. Dessen Eingabetyp in `src/lib/seo/activity-score.ts` enthält weder Feuchte, Windrichtung/Strecke noch einen Nacht- oder Abendzeitraum. Das ist Kritik an der Übereinstimmung von Erklärung und Berechnung, keine Prüfung meteorologischer Modellgüte.

## Empfohlene Reihenfolge für die Produktarbeit

1. Warnabrufe mit getrennten Zuständen für Laden, Fehler, keine Warnung und aktive Warnung; amtliche Warnungen nach oben.
2. Navigation segmentgenau markieren; UV-Zeitbezug und Rückblick-Zeitraum korrigieren.
3. Mobile Hinweise verkleinern; Vorhersage und Copilot-Eingabe freihalten.
4. Gewählten Ort in Fachansichten übernehmen; lokale Kernaussage vor Verzeichnisse und Erklärtexte.
5. Aussagekräftige Leerzustände mit Wiederholen und passender Alternative; Sprachmischung in der Suche korrigieren.
6. Fachseiten nach ihrem eigentlichen Nutzen gestalten: Wellen, Schnee, Abfluss, Nacht-/Abendwetter statt allgemeiner Temperaturvergleiche.

**Gesamteindruck weiterhin etwa 7,5/10:** starke visuelle Basis und umfangreiche Fachfunktionen, mit klaren Abzügen für Umwege, unpassende Einstiegstexte und einige irreführende Zustände. Das ist ein qualitativer Produkteindruck, kein arithmetischer Durchschnitt und kein Produktions-Funktionszertifikat.
