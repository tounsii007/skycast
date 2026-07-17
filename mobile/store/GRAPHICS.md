# Weathervio — Store-Grafik-Spezifikation (Play & App Store)

Alle Play-Assets in einem Blick, mit fertiger Text-Copy für Overlays. Grafiken
sind Binär-Assets und werden in der Play Console / App Store Connect hochgeladen;
diese Datei ist die verbindliche Vorlage dafür.

## Icon
- **Play:** 512×512 px, 32-bit PNG (mit Alpha), Maskierbar (Adaptive). Vorhanden:
  `android/app/src/main/res/mipmap-*/ic_launcher`.
- **Checkliste:** hoher Kontrast bei 48 px, keine Feintexte, sicheres Zentrum
  (Adaptive-Maske beschneidet ~18 % am Rand), Marke auf einen Blick erkennbar.

## Feature-Grafik (Play) — Pflicht
- **1024×500 px**, PNG/JPEG, kein Alpha. Wird oben im Listing & in Aktionen genutzt.
- **Empfohlener Aufbau:** links Claim, rechts App-in-Hand mit Radar-Karte.
- **Claim-Copy (lokalisierbar):**
  - EN: „The forecast that thinks ahead"
  - DE: „Die Vorhersage, die mitdenkt"
- **Do:** Markenverlauf (brandGradient), ein Kern-Screenshot, viel Weißraum.
  **Don't:** Store-Badges, Preise, „Nr. 1"-Behauptungen, kleiner Fließtext.

## Screenshots — 8-Shot-Storyboard (Phone, min. 2, empfohlen 8)
Format: 1080×1920 px (9:16) oder 1080×2400; PNG. Jeder Shot mit kurzer Caption
oben (großer, kontrastreicher Text auf Markenverlauf), darunter der echte Screen.

| # | Screen | Caption EN | Caption DE |
|---|--------|-----------|-----------|
| 1 | Home-Dashboard | Your day, at a glance | Dein Tag auf einen Blick |
| 2 | Live-Radar-Karte | Live rain radar, worldwide | Live-Regenradar, weltweit |
| 3 | Stündlich + 15 Tage | Hourly & 15-day precision | Stunden- & 15-Tage-Präzision |
| 4 | Minuten-Nowcast | Rain starts in 12 min | Regen in 12 Minuten |
| 5 | KI-Copilot | Ask the AI anything | Frag die KI alles |
| 6 | Luftqualität/Pollen | Air quality & pollen | Luftqualität & Pollen |
| 7 | Unwetterwarnungen | Severe-weather alerts | Unwetterwarnungen |
| 8 | Vergleich/Explore | Find the best weather | Finde das beste Wetter |

Optional: 7-Zoll- & 10-Zoll-Tablet-Sets (dieselben Captions, breiteres Layout).

## Promo-Video (optional, Play)
- YouTube-Link, 30 s. Skript: Problem (Regen überrascht) → Radar-Schwenk →
  Nowcast-Countdown → KI-Antwort → CTA („Weathervio — kostenlos").

## App Store (iOS) — Kurzreferenz
- Icon 1024×1024 (kein Alpha). Screenshots 6,7" (1290×2796) & 6,5".
- Untertitel (30 Z.), Keywords-Feld (100 Z., kommagetrennt — nutze `keywords[]`),
  Promotional Text (170 Z.).
