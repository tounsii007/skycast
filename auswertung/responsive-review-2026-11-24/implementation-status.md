# Weathervio: Responsive Ansichtenprüfung

Stand: 2026-11-24T14:22:00.873054+00:00. **Web 1.41.52 ist produktiv bereitgestellt**, Java-API
weiterhin 1.3.8. Quellstand: `62b26c0c91358d08a8401ef3cf91d54f090510fa`.

Die Prüfung erfasst sämtliche **107 unter dem englischen Routenbaum vorhandenen
Seitenvorlagen**. Pro Vorlage wird ein konkretes Beispiel geprüft: die deutsche
Gegenstelle, soweit vorhanden, andernfalls die englische Ansicht. Die gemeinsamen
Layouts werden damit abgedeckt, nicht jede Sprachfassung einzeln. Mit Detailbeispielen,
vier Wetter-Zeitvarianten, zwei Länder-/Tageszuständen der Vorhersagekarte,
dem eingebetteten Widget und der Fehlerseite ergeben sich **115 Routenfälle**.
Eine Seitenvorlage steht dabei für ihre gleich aufgebauten Orts-/Länderseiten;
es wurde nicht jede einzelne Orts-URL der Datenbank besucht.

## Ergebnis

- **3.450 eindeutige Größenprüfungen**: je Routenfall 26 Profile in Chrome und
  vier in WebKit. Im endgültigen Ergebnis keine Seitenüberstände,
  unerwartet abgeschnittenen HTML-Texte oder JavaScript-Ausnahmen.
- **20 Bedienprofile**: Einstellungen, Sprachliste, Suche und zusätzliche
  Navigation. Neben den Panel-Grenzen wurde geprüft, ob die letzten Einträge
  erreichbar sind und nicht von der schwebenden Navigation verdeckt werden.
- **64 gezielte Komponenten-/Regressionstests bestanden**, Lint ohne Warnungen.
  Drei neue Hydrierungsfälle schlagen mit dem ursprünglichen Code fehl und
  bestehen mit den Korrekturen. Der native Linux-Build einschließlich
  TypeScript-Prüfung und 931 statischen Seiten ist erfolgreich.
- Öffentliche HTTPS-Abnahme: **16 Seitenfälle und
  2 kurze Querformat-Menüprüfungen bestanden**.

Der Erstlauf hatte 5 nicht bestandene Browserfälle. Die Prüfung wartet jetzt auf den vollständig geladenen Server-Stream und die sichtbare Überschrift. Zudem wurde reproduziert, dass Chrome bei langen Ganzseitenaufnahmen seine primären Touch-Medienabfragen zurücksetzt; die Prüfroutine stellt diese vor jeder Messung wieder her und prüft ihren Zustand. Deshalb wurden alle 115 Chrome-Routenfälle und alle 20 Bedienprofile mit echten Touch-/Mauskontexten erneut geprüft. In WebKit wurde außerdem der ungültige Surf-Länder-Testfall durch Portugal ersetzt und neu geprüft; die übrigen 114 bereits erfolgreichen WebKit-Routenfälle bleiben erhalten. Der gesamte endgültige Datenbestand erfüllt auch die Überschriften- und Eingabeprofil-Prüfung. Erstlauf, ursprüngliche Befunde und Nachprüfungen bleiben dokumentiert. Diese Änderungen betreffen ausschließlich die Prüfroutine; das native Anwendungsabbild ist unverändert.

Die 3.450 Messungen zählen den endgültigen JSON-Beleg je Browser und Routenfall
genau einmal. Rohprotokolle und `measurements.jsonl` enthalten zusätzlich
Vorläufe und Wiederholungen und werden nicht zu dieser Zahl addiert.

## Behobene Probleme

| Bereich | Bestätigter Befund | Änderung |
|---|---|---|
| Flughafenverzeichnis | Nahe Flughafen-Kacheln ragen bei 320 Pixeln über Karte und Bildschirmrand | Rasterelemente und Fakten dürfen innerhalb ihrer Spalte schrumpfen |
| Flughafen, Länderwarnungen, Wetter-Unteransichten | Bei „Bewegung reduzieren“ unterscheidet sich das erste Browser-Markup vom Server; React baut Inhalte neu auf | Stabiles dekoratives Markup, per CSS verborgen und ohne laufende Pulsanimation bei reduzierter Bewegung |
| Einstellungsmenü | Im kurzen Querformat reicht das Menü unter den Bildschirmrand | Verfügbare Höhe begrenzen, Inhalt scrollbar, Menü über der unteren Navigation |
| Widget-Baukasten | Lange Beispiel-URL erzeugt bei 320 Pixeln einen Überstand | Umbruch innerhalb der URL erlauben |
| Städteverzeichnis | Große Gesamtzahl wird auf schmalen Displays innerhalb einer Kachel abgeschnitten | Kennzahlen auf kleinen Displays untereinander, ab sm wieder nebeneinander |
| Gemeinsame Bedienflächen | Aussparungen und Home-Indikator benötigen zusätzliche Sicherheitsabstände | Gemeinsame Safe-Area-Werte für Header, Suchdialog, Menüs, Navigation und Seitenränder |

## Größen und Zustände

Chrome: 320×740, 360×800, 390×844, 430×932, 568×320, 600×960,
639×900, 640×960, 667×375, 740×360, 767×1024, 768×1024,
834×1194, 1023×768, 1024×768, 844×390, 932×430, 1180×820,
1279×800, 1280×800, 1366×768, 1440×900, 1536×864, 1920×1080,
2560×1440 und 3840×2160 CSS-Pixel.

WebKit: 320×740, 568×320, 768×1024 und 1440×900. Touch- und
Mauskontexte sind getrennt. Der Bedienlauf ergänzt unter anderem simulierte
Portrait-Sicherheitsabstände oben 44/unten 34 Pixel und Querformat-Abstände
links/rechts 44/unten 21 Pixel. Die Prüfung berücksichtigt beide Seiten der
wichtigen Layout-Breakpoints. Verzögert geladene Module wurden eingeblendet,
FAQ-Abschnitte geöffnet und die tatsächlichen Elemente gemessen; ein durch
`overflow-x: hidden` nur verdeckter Überstand zählt weiterhin als Fehler.

## Prüfumgebung und Grenzen

Der vollständige Layoutlauf verwendet das identische neue Linux-Abbild in einer
getrennten Instanz ohne produktiven Seiten-Cache und ohne Live-Traffic-Zuordnung.
Deterministische Wetter-/Luftdaten prüfen gefüllte Browseransichten; serverseitige
Verzeichnisse und Ortsdaten stammen aus der tatsächlichen Datenbank. Nicht
gemockte Schreibzugriffe und Drittanbieter-Anfragen sind gesperrt. Absichtliche
Scrollbereiche, dekorative SVGs und ausdrücklich gekürzte Beschriftungen werden
bei der Textüberstandsprüfung berücksichtigt beziehungsweise ausgenommen.

WebKit benötigt im isolierten HTTP-Vorschaulauf eine Anpassung ausschließlich
der HTTPS-Upgrade-Direktive des abgefangenen Vorschau-Responses. Die produktive
Content-Security-Policy wurde nicht geändert. Die öffentliche Abnahme verwendet
unverändertes HTTPS auf weathervio.com, reale Daten und einen SSH-SOCKS-Transport
mit VPS-Ausgang. Sie enthält keine Wetter-Mocks oder CSS-Korrekturen im Browser.
Nur GET/HEAD und die bekannten lesenden Sammelabfragen sind dort erlaubt;
Feedback, Telemetrie und sonstige Schreibaktionen sind gesperrt.

**Firefox konnte in dieser Windows-Ausführungsumgebung nicht starten:** Der
Grafik-Renderer scheitert beim Anlegen seines Framebuffers. Daraus wird kein
App-Befund und kein bestandener Firefox-Test abgeleitet. Chrome und WebKit sind
Browseremulationen; eine Zertifizierung aller physischen Geräte, Browserstände,
Bildschirmtastaturen oder jedes denkbaren Inhaltszustands ist damit nicht gegeben.

Der bekannte ungültige kommerzielle Open-Meteo-Schlüssel bleibt unverändert:
betroffene öffentliche Luftdaten- und Reise-Sammelabfragen können weiterhin 502 liefern. Das ist
eine Datenverfügbarkeits-Abhängigkeit; die Darstellung des Ausfalls wurde geprüft.
Es wird kein verbesserter LCP-/INP-Feldwert aus diesen Layouttests abgeleitet.

## Belege und Quellstand

- [Interaktive Übersicht aller geprüften Ansichten und Screenshots](release-1.41.52/index.html)
- [Zusammenfassung der Größen- und Bedienprüfungen](release-1.41.52/summary.json)
- [Öffentliche Abnahme mit Screenshots](public-1.41.52/acceptance.json)
- [Produktionsbeleg](deployment-1.41.52.json)
- [Release-Manifest und Prüfsummen](release-1.41.52.manifest.json)
- [Vollständiges Quellarchiv](source-1.41.52.tar.gz)
- [Patch gegenüber 1.41.51](release-1.41.52.patch)
- [Firefox-/WebKit-Vorabprüfung](browser-preflight.json)
- [Reproduktion und Korrektur der Chrome-Touch-Emulation](pointer-emulation-preflight.json)
- [Abgleich sämtlicher Seitenvorlagen](template-inventory.json)

Die Anwendungsdateien dieses Releases liegen lokal unter
`C:\projects\skycast-suite\.validation-cache\production-worktree` und auf dem VPS
unter `/opt/weathervio`. Der lokale Stand enthält zusätzlich den unten genannten
Prüfroutinen-Folgecommit; auf dem VPS ist dieser separat als
`codex-responsive-verification/1.41.52-final` gesichert. Der ältere, bereits veränderte Hauptarbeitsbaum mit
Version 1.35.87 wurde erhalten; dessen Produktionsverweis wurde aktualisiert.
Die eigene Prüfungsinstanz wurde entfernt. Quell- und Image-Tags ermöglichen die
Rücknahme. Die API-Konfiguration und die kommerziellen Zugangsdaten wurden
nicht geändert. Es erfolgte kein Push zum privaten GitHub-Remote.

Prüfroutinen-Folgecommit: `c3ec33addd6e7abe06361bcece1aeb8156f99dd8`; [Prüfroutinen-Patch](verification-final-1.41.52.patch), [Erstlauf und Nachprüfungen](retries.json), [abschließende Browserläufe](final-validation-runs.json). Dieser Folgecommit ändert keine Anwendungsdateien und wurde nicht als neue App-Version bereitgestellt.

Die erste öffentliche Abnahme traf beim No-JavaScript-Aufruf auf eine Proxy-429-Antwort und beendete sich später bei einer zu frühen Menü-Aktivierung. [Erstbefunde und Screenshots](public-initial-1.41.52/observed-failures.json) sowie [Proxy-Beobachtungen](public-initial-1.41.52/proxy-error-observations.json) bleiben erhalten. Die abschließende Abnahme wartet vor Interaktionen auf die vollständig geladene Seite, ruft mit Pausen ab und beachtet gegebenenfalls Retry-After. Die produktiven Proxy-Grenzen wurden dafür nicht geändert. Vorladeanfragen können weiterhin 429 erhalten; die Abnahme bescheinigt keine Behebung dieser Betriebsgrenze.
