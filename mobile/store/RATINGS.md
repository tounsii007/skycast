# Weathervio — Bewertungs- & Rezensionsstrategie (ASO-Rankingfaktor)

Sterne-Schnitt und Bewertungsvolumen gehören zu den stärksten Play-Ranking- und
Conversion-Faktoren. Ziel: hochwertige Bewertungen zum **richtigen Moment**
einholen, ohne zu nerven und ohne Play-Richtlinien zu verletzen.

## Umsetzung in der App
Native **In-App-Review** (Google Play In-App Review API / `in_app_review`),
ausgelöst nach einem *positiven Moment*, nicht beim Kaltstart:

- Auslöser (UND-verknüpft): ≥ 3 App-Sessions **und** ≥ 2 Tage seit Installation
  **und** eine gelungene Kern-Aktion (Vorhersage geladen, KI-Antwort erhalten).
- Frequenz-Cap: höchstens **einmal alle ~120 Tage**; nie zweimal pro Version.
- Kein Prompt direkt nach einem Fehler/leeren Zustand.
- Zustand persistiert in `shared_preferences` (`review_*`-Keys).

Der System-Dialog von Play entscheidet selbst, ob er erscheint (Quota) — die App
darf ihn **nicht** an eine Belohnung koppeln und die Bewertung nicht vorfiltern
(Play-Richtlinie: kein „Gating" nach Zufriedenheit).

## Rezensions-Antworten (Betreiber)
- Auf 1–3-Sterne-Rezensionen zeitnah, sachlich und lösungsorientiert antworten
  (oft revidieren Nutzer die Wertung nach oben).
- Wiederkehrende Kritik → Backlog; im Changelog sichtbar „behoben" vermerken
  (schließt die Feedback-Schleife und hebt den Schnitt).

## Was NICHT tun
- Keine Anreize/Belohnungen für Bewertungen. Keine Bewertungs-Bitte per Push.
- Kein Zufriedenheits-Gate vor dem Play-Dialog. Keine gekauften Bewertungen.
