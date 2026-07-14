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
- [ ] Isothermen (Contour), Wind-Partikel, Klick-Popup, Radar-Player-Speeds/Loop,
      Style-Picker-Thumbnails

## Phase 4 — Home-Dashboard
- [ ] 48h-Temp-Ribbon (Tagesabschnitts-Min/Max), Outdoor-Score /100-Gauge,
      animierte Sonnen-/Mond-Bogen-Karte + Countdown

## Phase 5 — Longrange
- [ ] Confidence-Cone (P10/P50/P90), AI-verfeinertes Narrativ

## Phase 6 — Weitere Ansichten
- [ ] Stündlich-Detailtabelle + Export/Teilen, Copilot-Temperaturkurve,
      Pro-Garten-Entscheidungshilfe + thematische Sektionen + 48h-Heatmap

## Phase 7 — Sprachen
- [ ] ja / zh / ko / vi ergänzen (Mobile 30 → 34)

## Phase 8 — Robustheit
- [ ] Fehler/Retry/Offline-Resilienz, Ratenlimits, defensive Parser, mehr Tests

## Phase 9 — Moderne UI
- [ ] Motion/Micro-Interactions, Haptik, Skeletons, konsistente Design-Tokens, A11y

## Phase 10 — Tests & Doku
- [ ] Coverage der neuen Logik, Smoke-Tests aller Screens, Doku-Updates

---
Fortschritt wird pro Iteration im Commit-Log (`feat(mobile)`/`fix(mobile)`) mit `iter N` geführt.
