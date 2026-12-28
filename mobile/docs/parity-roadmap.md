# Weathervio Mobile — Paritäts- & Modernisierungs-Roadmap

Ausgangspunkt: Mobile war bei **v1.14.2+62** (29.06.2026) eingefroren; Web ist seitdem
funktional weitergezogen. Diese Roadmap holt die funktionalen Lücken nach und härtet/
modernisiert die App in vielen kleinen, jeweils grün getesteten & gepushten Iterationen.

**Historischer Release-Stand 28.09.2026 — v1.58.8+150.**

**Lokale Ergänzung 22.11.2026:** Wind-Partikel, Warnstatus und konfigurierbare
Erinnerungen sind implementiert und gezielt getestet. Dieser Arbeitsstand ist noch
nicht veröffentlicht; die frühere Blockade der Windrichtung ist behoben.

**Frühere Bewertung:** Diese Datei stand monatelang falsch: sie führte 17
Punkte als offen, von denen 14 nachweisbar ausgeliefert waren — der Nowcast-Blend, das
Genauigkeits-Feedback, die ganze Compare-Ansicht. Eine Roadmap, die Fertiges als offen
führt, kostet mehr als eine, die gar nicht existiert: sie lässt dieselbe Arbeit zweimal
planen. Jeder Haken unten nennt jetzt die Datei oder die Zeile, an der er nachprüfbar ist,
und jedes verbleibende Kreuz nennt den Grund, warum es noch steht. Offen sind genau drei
Dinge: die Wind-Partikel (an der Datenschicht blockiert), das vom Modell verfeinerte
Langfrist-Narrativ (bewusst verworfen) und Testabdeckung für zwei Ansichten.

Gate pro Iteration: `flutter analyze` sauber + `flutter test` grün + Version-Bump + Commit/Push.

## Phase 1 — Neue Fähigkeiten (rote Lücken) — ABGESCHLOSSEN
- [x] 1. Nowcast-Blend — `weather/data/datasources/nowcast_blend.dart` + `nowcast_blend_test`
- [x] 2. `minutely_15` im Forecast-Request (`open_meteo_api.dart:61`), `extractNowcast` +
      Blend auf das kurzfristige Stunden-Precip (:96–99)
- [x] 3. `NowcastPoint` in `weather_entities.dart`, Extraktion in `nowcast_blend.dart`
- [x] 4. Minuten-Nowcast-Karte — `home/presentation/widgets/nowcast_card.dart`
- [x] 5. Karte in Home UND Severe eingebunden
- [x] 6. Genauigkeits-Feedback: `feedback/domain/feedback.dart` + `data/feedback_store.dart`
- [x] 7. Backend-Submit — `feedback/presentation/feedback_providers.dart` über `upstream`
- [x] 8. Widget-UI — `forecast_feedback_card.dart`
- [x] 9. In Home eingebunden (`home_screen.dart:113`)
- [x] 10–14. Compare-Ansicht — `compare/presentation/compare_screen.dart`, Diff-Logik mit
      `compare_logic_test`, Städtewahl über `showCitySearch(onPicked:)`, im Ansichtsmenü

## Phase 2 — Severe-Anreicherung
- [x] **Hazard-Matrix** (6 Gauges) — `severe/domain/hazards.dart`, 0–100 je Gefahr mit
      low/moderate/high-Band, absichtlich nur aus Basisfeldern der Vorhersage gebaut,
      damit sie keine zweite Anfrage braucht.
- [x] **Storm-Motion** — `_stormMotion` im Severe-Screen, mit gedrehtem Pfeil; seit
      v1.58.8 mit der Himmelsrichtung in der Sprache des Lesers.
- [x] **Severity-Timeline** — der `HeatStrip` im Severe-Screen (:152) über `hourlyHazard`.
- [x] **Convective-Outlook (CAPE)** — gelandet, aber in der **Pro**-Ansicht (`_storm`:
      `maxCape` in J/kg, `capeSeries`-Sparkline, Gewitter-Band), nicht in Severe: CAPE
      braucht eine eigene Anfrage, und die Hazard-Matrix ist ausdrücklich darauf gebaut,
      ohne eine auszukommen. Shear liefert der Upstream nicht — eine Scherungsanzeige
      würde ein Feld erfinden.

## Phase 3 — Karte
- [x] **Isothermen (Contour)** — Konturlinien gleicher Temperatur (4°-Bänder,
      beschriftet) über dem Temperaturfeld; `buildIsotherms`-Domain + Tests (v1.40.0).
- [x] **Klick-Popup** — `_tapPoint` im Karten-Screen.
- [x] **Radar-Player** — Loop über die beobachteten Bilder, Geschwindigkeit 1×/2×/4×
      (`cities_screen.dart:128–143`).
- [x] **Style-Picker-Thumbnails** — eine echte z3-Kachel je Stil als Vorschau
      (`basemaps.dart:111`), an denselben Tag gebunden wie der Stil selbst.
- [x] Wind-Partikel — lokal implementiert: `wind_particle_layer.dart`, optionale
      Windrichtung in `CurrentBrief`, `wind_vector.dart`; 22.11.2026 gezielt geprüft
      mit Windvektor- und Karten-Widget-Tests. Noch keine Aussage über einen Store-Release.

## Phase 4 — Home-Dashboard — ABGESCHLOSSEN
- [x] **48h-Ribbon** — `weather/domain/dayparts.dart` + `next_hours_card.dart`.
- [x] **Outdoor-Score /100** — in Home eingebunden (`home_screen.dart:93`), mit
      Stundenstreifen und bestem Zeitfenster.
- [x] **Sonnenbogen + Countdown** — `_SunArcPainter` in `metric_tiles.dart`, mit
      `formatCountdown` bis zum nächsten Sonnenauf- oder -untergang.

## Phase 5 — Longrange
- [x] **Confidence-Cone** — `_ConePainter` über P10/P50/P90 aus `longrange_data.dart`,
      mit eigenem Leerzustand (`lr.noCone`), wenn die Spanne fehlt.
- [x] **Narrativ** — `longrangeNarrative`: Trend plus der nässeste Tag. REGELBASIERT und
      nicht vom Modell verfeinert — und das bleibt so. Ein Sechzehn-Tage-Satz aus dem
      Modell wäre pro Aufruf nicht reproduzierbar, in 34 Sprachen nicht prüfbar, und
      würde eine Netzanfrage in eine Ansicht hängen, die offline aus dem Cache liest.

## Phase 6 — Weitere Ansichten — ABGESCHLOSSEN
- [x] **Stündlich-Detailtabelle** — `hourly_detail_screen.dart`, Export/Teilen über
      `weather/domain/hourly_export.dart`.
- [x] **Copilot-Temperaturkurve** — die `Sparkline` über den Bewertungsbalken in
      `recommendations_panel.dart:155`.
- [x] **Pro** — Garten-Entscheidungshilfe (`pro/domain/garden.dart`), fünf thematische
      Sektionen (Energie, Gefahren, Garten, Himmel, Marine) und die 48h-Streifen.

## Phase 7 — Sprachen
- [x] ja / zh / ko / vi ergänzt (Mobile 30 → 34)

## Phase 11 — Aktivitäts-Verticals (Web-Parität)
- [x] **Activities-Panel** (AI-Screen): aktuelle Bedingungen für Wandern/Laufen/
      Radfahren/Camping/Grillen bewertet (`activityScore`, identische Gewichte wie
      Web) + Tests (v1.41.0).
- [x] **Aktivitäts-Städte-Ranking** (Explore): Sortier-Achsen „beste Städte für …"
      über dieselbe `activityScore`-Logik + Tests (v1.43.0).
- [x] **Beste-Reisezeit** (Climate): 12-Monats-Reisekomfort-Streifen aus
      Klimanormalen (`evalMonths`/`bestMonths`, gespiegelt von der Web-BestTimeView)
      + Tests (v1.42.0).

- [x] **Fluss & Hochwasser** (neuer Screen): GloFAS-Abfluss über den Backend-Passthrough
      `/om/flood` — Fluss-Snap auf das Hauptgerinne, Klimatologie (Perzentil, Monats-
      normale, Hochwasser-Wiederkehrniveaus 2/5/20 Jahre), Ensemble-Spread über den
      30-Tage-Risikohorizont und die meteorologischen Treiber (Regen, Bodenfeuchte,
      Schneedecke). Reine `analyseFlood`-Domain, gespiegelt von `web/src/lib/flood-server.ts`,
      mit denselben Invarianten getestet; Hydrologie-Texte aus den Web-Übersetzungen in
      allen 34 Sprachen (v1.45.0).

## Phase 12 — Play-Store-ASO
- [x] 34-Sprachen-Store-Listing (Titel/Kurz/Voll/Changelog) generiert aus einer
      Quelle (`store/`) → `fastlane/metadata/android/`, Zeichenlimits erzwungen;
      ASO-Strategie (25 Kriterien), Grafik-/Data-Safety-/Rating-Specs, HTML-Report.

## Phase 8 — Robustheit
- [x] **Netzwerk-Schicht** (v1.46.0): identische parallele GETs teilen sich einen
      Round-Trip (In-Flight-Coalescing, kein Response-Cache — der würde
      Pull-to-Refresh aushebeln); Retry mit exponentiellem Backoff + Jitter nur
      für Fehler ohne belastbare Antwort (Timeouts, Verbindungsfehler, 5xx),
      nicht für 4xx oder Abbruch durch den Aufrufer. Stub-Adapter-Tests zählen
      die tatsächlichen Requests.
- [x] **Offline-Resilienz** (v1.47.0/v1.48.0): `JsonCache` haelt die letzte gute
      Antwort jeder Upstream-Anfrage; Klima, Langfrist, Luftfahrt, Pro und Verlauf
      greifen darauf zurueck statt eine Fehlerseite zu zeigen, und sagen es mit einem
      Banner samt Speicherzeitpunkt. Alterung pro Ansicht, nicht global.
- [x] **Provider-Wiederholungen** (v1.48.0): Riverpod 3 wiederholt JEDEN mit einer
      Exception gescheiterten Provider zehnmal (~40 s); zusammen mit den drei
      Versuchen des Netzclients bis zu dreissig Rundreisen auf einem Geraet ohne
      Signal. Netzfehler werden auf Provider-Ebene nicht mehr wiederholt (`appRetry`).
- [x] **Defensive Parser** (v1.49.0): ein Satz gemeinsamer Leser
      (`core/utils/json.dart`) fuer alle sechs Parser — nicht lesbar heisst fehlend,
      ausser wo das einen Messwert erfinden wuerde (`jrequire`). Ein unlesbarer
      Zeitstempel kostet eine Zeile, nicht den Bildschirm.

## Phase 9a — Frame-Budget
- [x] **Asset-Parsing im Hintergrund-Isolate** (v1.46.0): world_cities (727 kB,
      ~19k Objekte), travel_data (160 kB) und country_outlines (153 kB) wurden im
      Frame geparst, der sie anzeigen wollte; jetzt via `compute` off-thread.

## Phase 9 — Moderne UI
- [x] **Designsystem** (v1.55.0–1.58.8, 33 Iterationen): `core/design/` mit
      `ViewScaffold`/`ViewHeader`, `SheetScaffold`, `SectionHeading`/`CardHeading`,
      `IconTile`/`IconAction`, `MetricTile`/`MetricGrid`, `Pill`, `Notice`,
      `SegmentedRow`, `SelectChip`, `ExploreMore` und den `Sp`/`Rd`/`Mo`-Tokens — vorher
      trug die App dreissig Eckenradien und neun Kartenpolster. 13 geschobene Ansichten
      am einen Rahmen, alle sieben Bodenblätter am einen Blattrahmen, 19 Wächterregeln
      in `ui_consistency_guard_test.dart`. Details in `docs/DESIGN-SYSTEM.md`.
- [x] **A11y**: jedes Tippziel ein Button mit Rolle und Namen (min. 40 px, Symbolziele
      44 px), 10 px als Schriftboden, `Semantics(header:)` auf jeder Überschrift,
      Kontrast gegen WCAG AA gemessen (`contrast_test`), Systemschrift bis 200 % gepumpt
      (`text_scaling_test`), Arabisch spiegelbildlich geprüft (`rtl_test`).
- [x] **Haptik**: `HapticFeedback.selectionClick()` auf Karten- und Chip-Auswahl.
- [x] **Skeletons statt Spinner** (v1.51.0), als Regel festgenagelt: ein
      Ganzflaechen-Warten ist ein Skelett; die zwei Ausnahmen (Karte, Konversation)
      stehen benannt im Waechter.

## Phase 10 — Tests & Doku
- [x] **Zustands-Tests der Bildschirme** (v1.50.0): acht bis dahin voellig ungetestete
      Ansichten, je laedt/gescheitert/hat-Daten. Dabei gefunden und behoben: die
      Stundentabelle (v1.50.0) und Unwetter (v1.51.0) drehten bei einem Netzfehler
      ewig — beide lasen nur den Datenfall.
- [x] **Bildschirm-Waechter** (v1.51.0, `screen_error_branch_guard_test.dart`): jede
      Ansicht hat einen Fehlerzustand, jedes `.when(` alle drei Zweige, jedes
      `asData?.value` einen `hasError`-Blick. Quelltext-Scan, gilt also auch fuer
      Ansichten, die es noch nicht gibt.
- [x] **Ausblick-Ansicht testbar** (v1.52.0): Heatmap-`repeat()` und der `ref`-Zugriff
      aus dem Post-Frame-Callback repariert, die zwei ausgelassenen Tests nachgezogen.
- [x] **Ticker-Waechter** (v1.53.0, `animation_controller_lifecycle_test.dart`): kein
      `late`-Initialisierer auf einem `AnimationController` mehr in `lib/`. Ein solches
      Feld wird beim ERSTEN LESEN gebaut — bei bedingter Animation ist das `dispose()`,
      und ein Controller aus `dispose()` schlaegt `TickerMode` auf einem bereits
      abgemeldeten Element nach. Der Scan fand die zweite erreichbare Stelle
      (Karten-Overlay bei ruhigem Wetter) nach der ersten (Ausblick-Heatmap, v1.52.0),
      dazu fuenf nur zufaellig sichere. Das Karten-Overlay haelt jetzt auch an, wenn die
      App nicht auf dem Bildschirm ist — gleiche Antwort wie die Heatmap.
- [x] **Audit-Durchgang** (v1.58.1–1.58.8): acht Iterationen gegen die eigene Arbeit, mit
      32 neuen Tests — unter anderem `l10n_key_resolves_test` (es gab ein `t('k')`, das
      auf den Schlüssel selbst zurückfiel), `contrast_test`, `rtl_test`,
      `text_scaling_test`, `sheet_scaffold_test`, `compass_rose_test` und
      `compass_render_test`. Suite: 900 Tests.
- [x] **Zustands-Tests der Reiter** (v1.58.9, `tab_screen_states_test.dart`): die fünf
      Reiter waren ausgelassen, und der Grund dafür war der Grund, warum sie einen
      brauchten — sie sind das, womit die App aufmacht, also sieht ein Durchgang von Hand
      sie immer im Arbeitszustand. Explore hatte gar keinen Test, Home, Copilot und
      Länderliste je einen Glücksfall-Test. Der Karten-Reiter nimmt bewusst nicht teil:
      `FlutterMap` braucht eine echte Kachel-Pipeline und einen Plattformkanal, ein
      Attrappen-Test würde die Attrappe prüfen. Dabei gefunden und behoben: zwei
      Überläufe auf einem 390-px-Telefon (siehe unten) und eine Messung, die meine
      Annahme widerlegte — Riverpod 3 hält NICHT den Ladezustand, während `appRetry`
      wiederholt, der Leser sieht die Fehlerseite und die Versuche laufen dahinter.
- [ ] Coverage der übrigen Logik (der Karten-Reiter bleibt aus dem oben genannten Grund
      offen) und laufende Doku-Updates.

---
Fortschritt wird pro Iteration im Commit-Log (`feat(mobile)`/`fix(mobile)`) mit `iter N` geführt.
