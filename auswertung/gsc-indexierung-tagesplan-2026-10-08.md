# GSC-Indexierungsantraege — Tagesplan 08.10.2026

Alles unten ist **live gemessen**, nicht aus dem Code geschlossen. Der Stand, gegen den gemessen
wurde: Produktion liefert **v1.39.60** (`<meta content="1.39.60">` auf der Startseite), `main`
steht auf v1.39.62.

## 1. Was dieser Deploy ueberhaupt scharf gemacht hat

Vorher lief v1.38.64, jetzt v1.39.60 — die Spanne umfasst **96 Commits**. Die groessten
Datenzuwaechse darin:

| Datei | Zeilen + |
|---|---|
| `br-city-facts.ts` | 3.678 |
| `es-city-facts.ts` | 1.725 |
| `it-city-facts.ts` | 1.561 |
| `el-city-facts.ts` | 1.309 |
| `ja-city-facts.ts` | 733 |
| `capital-city-facts.ts` | 690 (bei 364 geaenderten) |
| `lusofonia-city-facts.ts` | 430 |

**159 der 242 Hauptstaedte wurden in diesem Deploy neu geschrieben.** Das ist die interessante
Schicht, weil `capitalCityCopy()` nicht die `/weather/`-Seite bedient, sondern die
**Nebenansichten** (`UvIndex`, `AirQuality`, `RainNowcast`, `HeatStress`, `FarmingWeather`,
`FireWeather`, `SolarWeather`, `Pollen`, `RiverFlood`, `WindEnergy`, `MountainWeather`,
`LongRangeCityView`, `SoaringWeather`, `OutdoorWeatherView`).

## 2. NICHT live — heute nicht beantragen

Sieben Commits stehen in `main` und sind **nicht** ausgeliefert. Ein Antrag auf diese Seiten
liesse Google eine Fassung holen, die die Aenderung nicht enthaelt:

- die dreizehn spanischen Gemeinschaftshubs
- die vier Klima-Unterseiten mit spanischem Text (415 Gemeinden, 1.660 Seiten)
- `seo-fr`: Code postal im Titel
- Solarwetter-Umbenennung
- griechische Strandseiten (63 Orte)
- acht Orte der Verwaltungssitz-Ausnahme + Landpagina
- Projektionsbudget 25 s -> 15 s

## 3. Warum die Nebenansichten und nicht die Ortsseiten

Gemessen an der heutigen Sitemap (Index + alle 7 `cities`- und 20 weitere Chunks). Die Sitemap
bewirbt: `weather` (24.863 Ortsseiten), `flood-risk` 4.303, `best-time-to-visit` 4.118,
`climate` 3.917, `climate-risk` 3.915, `airport-weather` 3.792, `beach-weather` 2.588,
`weather-compare` 2.001, `mountains` 1.643, `event-weather` 761, `pollen` 723, `ski-weather` 586,
`surf-spots` 345, `weather-records` 242.

Sie bewirbt **nicht**: `air-quality`, `uv-index`, `rain-nowcast`, `heat-stress`,
`farming-weather`, `fire-weather`, `solar-weather` — je **genau eine** URL (die Hub-Seite) in
allen 20 Nicht-cities-Chunks, **null** Treffer in `cities-0`. Das ist `SUPPRESSED_CATEGORIES`
(`lib/seo/search-surface.ts`): aus der Sitemap genommen, **indexierbar geblieben**. Fuer diese
Familien ist ein manueller Antrag das einzige Mittel.

## 4. Die Messung

98 URLs (14 groesste neue Hauptstaedte x 7 Familien), dazu 15 gezielte Paare. Fuenf Tore je URL:
HTTP 200 · kein `noindex` · Canonical zeigt auf sich selbst · nicht in der Sitemap · **der
`setting`-Text des Deploys steht woertlich in der Antwort**.

**98 von 98 haben alle fuenf Tore bestanden.** Keine 429, kein noindex, kein fremder Canonical,
kein fehlender Text. Mediane Antwortzeit 0,5 s, Seitengroesse 284-291 kB, 6 `<h2>`.

Zwei Befunde, die den Plan geaendert haben — beide waeren ohne Messung falsche Empfehlungen
geworden:

- **`wind-energy`, `mountain-weather`, `long-range-forecast`, `outdoor-weather`,
  `soaring-weather` tragen `noindex`.** Sie stehen in `retired-views.ts`, mit der Begruendung im
  Kopf: 12.061 URLs / 0 Klicks / 1 Impression (wind-energy), 12.061 / 1 Klick / 276 Impressionen
  (mountain-weather). Baku („wind is the defining feature here") waere die naheliegendste
  Zuordnung gewesen und ist die wertloseste.
- **`/surf-weather/morocco/casablanca`**: 200, indexierbar, Canonical auf sich — aber **ohne** den
  neuen Text. Grund: `SurfWeather.tsx` ruft `capitalCityCopy()` nicht auf, die
  `CapitalCityView`-Union hat kein `surf`. Kein Defekt, aber die Familie faellt als Kandidat weg.

## 5. Die zehn Antraege fuer heute

Rang = Position in der `cities`-Sitemap, die `ORDER BY population DESC` kommt — ein **gemessener**
Nachfrage-Stellvertreter. Je Ort genau **eine** Familie (sieben fast gleiche Seiten je Ort
kannibalisieren einander), gewaehlt nach dem `signature`-Satz des Orts selbst.

| # | Rang | URL | Begruendung aus der eigenen Signatur |
|---|---|---|---|
| 1 | 1 | `/air-quality/china/beijing` | „the dry cold air from the north-west carries dust with it" |
| 2 | 11 | `/rain-nowcast/brazil/sao-paulo` | „a cold front from the south can drop the temperature within hours" |
| 3 | 12 | `/uv-index/mexico/mexico-city` | „the altitude cancels the latitude" — Hoehen-UV |
| 4 | 34 | `/air-quality/peru/lima` | „a persistent low cloud deck … almost no rain" — schlechter Luftaustausch |
| 5 | 35 | `/uv-index/colombia/bogota` | „close to the equator, yet the afternoons stay cool" — UV ohne Hitze |
| 6 | 37 | `/rain-nowcast/hong-kong/hong-kong` | „the upper slopes are measurably cooler and wetter than the waterfront" |
| 7 | 44 | `/rain-nowcast/brazil/rio-de-janeiro` | „one district can be under a downpour while another stays dry" |
| 8 | 80 | `/heat-stress/saudi-arabia/riyadh` | „very dry air, fierce afternoons in the hot season" |
| 9 | 96 | `/uv-index/morocco/casablanca` | „the cold current holds the summer afternoons far below" — hohe UV ohne Hitze |
| 10 | 121 | `/air-quality/venezuela/caracas` | „the altitude keeps the afternoons mild while the coast below stays hot" |

```
https://weathervio.com/air-quality/china/beijing
https://weathervio.com/rain-nowcast/brazil/sao-paulo
https://weathervio.com/uv-index/mexico/mexico-city
https://weathervio.com/air-quality/peru/lima
https://weathervio.com/uv-index/colombia/bogota
https://weathervio.com/rain-nowcast/hong-kong/hong-kong
https://weathervio.com/rain-nowcast/brazil/rio-de-janeiro
https://weathervio.com/heat-stress/saudi-arabia/riyadh
https://weathervio.com/uv-index/morocco/casablanca
https://weathervio.com/air-quality/venezuela/caracas
```

## 6. Reserve (gemessen, fuer morgen oder den 11. Slot)

| Rang | URL | |
|---|---|---|
| 258 | `/air-quality/hungary/budapest` | Beckenlage, Winterinversion |
| 290 | `/rain-nowcast/philippines/manila` | Monsun, Taifunbahn |
| 298 | `/rain-nowcast/cambodia/phnom-penh` | Monsun |
| 309 | `/farming-weather/zimbabwe/harare` | Regenfeldbau |
| 316 | `/uv-index/sweden/stockholm` | hohe Breite, lange Sommertage |
| 167 | `/heat-stress/azerbaijan/baku` | Juli/August; **nicht** wind-energy (noindex) |

Das Kontingent ist **~11 Slots je Property, rollierend** — jeder Slot wird 24 h + 1 Minute nach
seiner eigenen Nutzung frei, nicht um Mitternacht. Darum zehn planen und einen als Reserve halten.

## 7. Wofuer die Slots NICHT ausgegeben werden sollten

Die grossen Textschichten dieses Deploys — BR 1.579 Staedte, JA, ES, IT, EL, Lusofonia — sitzen
auf `/weather/`-Ortsseiten, und die **stehen in der Sitemap** (24.863 URLs). Dort ist der richtige
Hebel ein erneutes Einreichen der Sitemap, nicht ein manueller Slot. Manuelle Antraege sind genau
dort wertvoll, wo die Sitemap die Seite nicht kennt — und das sind die sieben Familien oben.

Rohdaten: `gsc-indexierung-antraege-2026-10-08.csv` (98 Zeilen, alle Tore je URL).
