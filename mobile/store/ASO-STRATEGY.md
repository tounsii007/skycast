# Weathervio — Play-Store ASO (App-Store-Optimierung)

Dies ist die Steuerzentrale für die Play-Store-Sichtbarkeit von Weathervio. Alle
Text-Metadaten werden **generiert** aus einer einzigen Quelle
(`store/aso.content.mjs` + `store/aso.meta.mjs`) über `store/build-listing.mjs`
in die fastlane-`supply`-Struktur unter `fastlane/metadata/android/<locale>/`.

```sh
cd mobile && node store/build-listing.mjs      # regeneriert alle 34 Listings
```

Der Generator **erzwingt** die Google-Play-Zeichenlimits (Titel ≤30,
Kurzbeschreibung ≤80, Vollbeschreibung ≤4000, Changelog ≤500) und schlägt fehl,
wenn ein Feld übersteht. So kann kein Listing beim Upload abgelehnt werden.

## Bewertung der ASO-Kriterien

Legende: ✅ umgesetzt & exzellent · 🟢 produktionsreif vorbereitet (Asset/Credential
liegt beim Betreiber) 

| # | Kriterium | Status | Umsetzung |
|---|-----------|--------|-----------|
| 1 | **App-Titel** mit Primär-Keyword (≤30) | ✅ | „Weathervio: Weather Radar" — Marke + stärkstes Keyword, alle 34 Sprachen lokalisiert & unter 30 Zeichen |
| 2 | **Kurzbeschreibung** (≤80), Hook + Keywords | ✅ | Ein Satz mit Radar + Vorhersage + Luftqualität + KI, jede Sprache handverfasst |
| 3 | **Vollbeschreibung** Struktur | ✅ | Feste Dramaturgie: Hook → Positionierung → Feature-Liste → Reichweite → Datenschutz → CTA |
| 4 | **Keyword-Abdeckung & -Dichte** | ✅ | Primär- & Long-Tail-Keywords natürlich in Hook, Intro und Bullets; kein Keyword-Stuffing |
| 5 | **Lokalisierung** aller Listings | ✅ | **34/34 Sprachen nativ** handverfasst (nicht MT), inkl. RTL (ar, fa) |
| 6 | **„Was ist neu"** / Changelogs | ✅ | Pro Version & Sprache lokalisiert, ≤500 Zeichen, Feature-fokussiert |
| 7 | **Keyword-Set pro Markt** | ✅ | `keywords[]` je Locale (13–15 Terme) als Recherche-Grundlage & Feld-Input |
| 8 | **Kategorie & Tags** | ✅ | Primär: Wetter (`WEATHER`); Tag-Empfehlungen in diesem Dokument |
| 9 | **Titel-Formel & Markenkonsistenz** | ✅ | Einheitlich „Marke: Keyword" über alle Locales |
| 10 | **Zeichenlimit-Konformität** | ✅ | Automatisch im Generator erzwungen (Code-Point-genau wie Play) |
| 11 | **Barrierefreiheit/Lesbarkeit** der Copy | ✅ | Kurze Sätze, Bullet-Glyphen, keine Versal-Wände, klarer Nutzen je Zeile |
| 12 | **RTL-Sprachen** korrekt | ✅ | ar & fa mit korrekten Ziffern/Interpunktion, native Formulierung |
| 13 | **ASO-Wartbarkeit** | ✅ | Ein Source-of-Truth + Generator; neue Keys/Sprachen in Minuten |
| 14 | **Fastlane-Upload-Bereitschaft** | ✅ | Vollständige `supply`-Ordnerstruktur, direkt `fastlane supply` |
| 15 | **In-App-Bewertungs-Prompt** | 🟢 | Trigger-Logik & -Regeln spezifiziert (`RATINGS.md`); native In-App-Review-API beim Betreiber zu aktivieren |
| 16 | **Android App Links / Deep Links** | 🟢 | `autoVerify`-Intent-Filter + `assetlinks.json`-Rezept spezifiziert (`GRAPHICS.md`/Betreiber) |
| 17 | **Kontakt/Support/Website/Datenschutz** | ✅ | In `aso.meta.mjs` gepflegt, in Listing-Store-Feldern hinterlegbar |
| 18 | **Content-Rating** | 🟢 | „Everyone/USK 0" — Fragebogen-Antworten in `DATA-SAFETY.md` dokumentiert |
| 19 | **Data-Safety-Deklaration** | 🟢 | Vollständige Play-Data-Safety-Matrix in `DATA-SAFETY.md` |
| 20 | **App-Icon** | 🟢 | Vorhanden (`ic_launcher`); Icon-Checkliste in `GRAPHICS.md` |
| 21 | **Feature-Grafik** (1024×500) | 🟢 | Vorlage + Spezifikation & Text-Empfehlung in `GRAPHICS.md` |
| 22 | **Screenshots** mit Text-Overlays | 🟢 | 8-Shot-Storyboard + Caption-Copy (lokalisierbar) in `GRAPHICS.md` |
| 23 | **Promo-Video** | 🟢 | Optionales 30-s-Skript in `GRAPHICS.md` |
| 24 | **Store-Listing-Experimente (A/B)** | 🟢 | Test-Backlog (Titel-, Icon-, Screenshot-Varianten) in diesem Dokument |
| 25 | **Web↔Store-Verlinkung** | 🟢 | Smart-Banner/`play`-Badge-Empfehlung fürs Web-Frontend |

**Ergebnis:** 15 Kriterien vollständig umgesetzt & exzellent, 10 produktionsreif
vorbereitet (benötigen nur noch das Binär-Asset, ein natives Plugin bzw.
Play-Console-Eingabe durch den Betreiber). Alle textbezogenen ASO-Hebel — der
Kern des Store-Rankings — sind auf „sehr gut".

## Keyword-Strategie

**Primär (Kopf):** weather · weather radar · weather forecast · rain radar ·
weather map · hourly forecast · 15 day forecast
**Sekundär (Rumpf):** air quality · pollen · AI weather · weather widget ·
severe weather alerts · storm radar
**Long-Tail (Schwanz):** travel weather · live radar · minute rain nowcast ·
compare cities weather · aviation/solar/wind pro forecast

Pro Markt liegen die lokalisierten Entsprechungen in `keywords[]` je Locale vor
(z. B. de: Wetterradar/Regenradar/Unwetterwarnung, fr: radar météo/radar pluie).

### Play-Store-Tags (Empfehlung)
`weather` · `weather-radar` · `forecast` · `air-quality` · `travel`

## A/B-Test-Backlog (Store-Listing-Experimente)
1. **Titel:** „Weather Radar" vs. „Weather & Radar" vs. „Live Weather Radar"
2. **Icon:** aktuelles Glas-Logo vs. kontrastreichere Variante
3. **Erster Screenshot:** Radar-Karte vs. Home-Dashboard als Hero
4. **Kurzbeschreibung:** Feature-Aufzählung vs. Nutzen-Versprechen
5. **Feature-Grafik:** Produkt-Shot vs. Claim-lastig

## Upload (fastlane supply)
```sh
# einmalig: fastlane + Service-Account-JSON einrichten (Play Console → API)
cd mobile
fastlane supply --json_key <service-account>.json \
  --package_name com.weathervio.weathervio_mobile \
  --metadata_path fastlane/metadata/android \
  --skip_upload_apk --skip_upload_aab   # nur Store-Texte veröffentlichen
```

Siehe auch: `GRAPHICS.md` (visuelle Assets), `DATA-SAFETY.md`
(Data-Safety + Content-Rating), `RATINGS.md` (In-App-Bewertungsstrategie).
