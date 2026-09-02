# Weathervio Mobile — Paritäts- & Modernisierungs-Roadmap

Ausgangspunkt: Mobile war bei **v1.14.2+62** (29.06.2026) eingefroren; Web ist seitdem
funktional weitergezogen. Diese Roadmap holt die funktionalen Lücken nach und härtet/
modernisiert die App in vielen kleinen, jeweils grün getesteten & gepushten Iterationen.

Gate pro Iteration: `flutter analyze` sauber + `flutter test` grün + Version-Bump + Commit/Push.

## Phase 1 — Neue Fähigkeiten (rote Lücken)
- [ ] 1. Nowcast-Blend (reine Logik, portiert von web `nowcast-blend.ts`) + Tests
- [ ] 2. `minutely_15` in Forecast-Request + `applyNowcast` auf Stunden-Precip
- [ ] 3. Nowcast-Domain-Modell (`NowcastPoint`) + Extraktion
- [ ] 4. Minuten-Nowcast-Karte („Regen beginnt in … / endet in …")
- [ ] 5. Nowcast-Karte in Home + Severe integrieren
- [ ] 6. Genauigkeits-Feedback: Modell + lokaler Store
- [ ] 7. Genauigkeits-Feedback: Backend-Submit
- [ ] 8. Genauigkeits-Feedback: Widget-UI
- [ ] 9. Feedback-Widget in Home integrieren
- [ ] 10–14. Compare-Ansicht (Diff-Logik + Tests, Screen, Städtewahl, Metrik-Diffs, Nav)

## Phase 2 — Severe-Anreicherung
- [ ] Convective-Outlook-Gauge (CAPE/Shear), Hazard-Matrix (6 Gauges),
      Storm-Motion-Vektor, Severity-Timeline + Tests

## Phase 3 — Karte
- [x] **Isothermen (Contour)** — Konturlinien gleicher Temperatur (4°-Bänder,
      beschriftet) über dem Temperaturfeld; `buildIsotherms`-Domain + Tests (v1.40.0).
- [ ] Wind-Partikel (blockiert: `CurrentBrief` trägt keine Windrichtung — bräuchte
      eine DTO-Erweiterung), Klick-Popup, Radar-Player-Speeds/Loop, Style-Picker-Thumbnails

## Phase 4 — Home-Dashboard
- [ ] 48h-Temp-Ribbon (Tagesabschnitts-Min/Max), Outdoor-Score /100-Gauge,
      animierte Sonnen-/Mond-Bogen-Karte + Countdown

## Phase 5 — Longrange
- [ ] Confidence-Cone (P10/P50/P90), AI-verfeinertes Narrativ

## Phase 6 — Weitere Ansichten
- [ ] Stündlich-Detailtabelle + Export/Teilen, Copilot-Temperaturkurve,
      Pro-Garten-Entscheidungshilfe + thematische Sektionen + 48h-Heatmap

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
- [ ] Motion/Micro-Interactions, Haptik, konsistente Design-Tokens, A11y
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
- [ ] Coverage der uebrigen neuen Logik, Doku-Updates

---
Fortschritt wird pro Iteration im Commit-Log (`feat(mobile)`/`fix(mobile)`) mit `iter N` geführt.
