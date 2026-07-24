# Prompt für ChatGPT — Vollständige Ansichts-/Seiten-/Hub-Analyse von „Weathervio"

> **So benutzt du diese Datei:** Kopiere ALLES ab „=== PROMPT-START ===" bis zum Ende in ein neues ChatGPT-Gespräch. Der obere Teil sagt ChatGPT, was es tun soll; darunter steht das vollständige Inventar jeder Ansicht, Seite und jedes Hubs mit URL, Zweck, allen UI-Elementen, Datenquelle und SEO-Verhalten.

---

## === PROMPT-START ===

Du bist ein Senior-SEO- und Produkt-Analyst. Unten steht ein **vollständiges Inventar** meiner Wetter-Web-App **„Weathervio"** (Next.js App Router, ISR, 34 Sprachen). Für jede Ansicht/Seite/Hub sind angegeben: **URL**, **Zweck**, **alle UI-Elemente in Reihenfolge**, **Datenquelle** und **SEO-Verhalten** (Canonical/hreflang/JSON-LD/noindex-Gating).

**Deine Aufgabe:** Analysiere das Inventar und liefere:
1. **SEO-Bewertung** je Ansichts-Familie (Stärken/Schwächen, Duplicate-/Thin-Content-Risiken, interne Verlinkung, JSON-LD-Vollständigkeit).
2. **Content-/Feature-Lücken** — was fehlt gegenüber führenden Wetter-Seiten (z. B. wetter.com, weather.com, timeanddate, AccuWeather)?
3. **Priorisierte Roadmap** (Impact × Aufwand) für neue Ansichten oder Erweiterungen.
4. **Kannibalisierungs-/Kanonik-Risiken** zwischen ähnlichen Seiten (z. B. climate vs. best-time vs. history vs. records).
5. **UX-Beobachtungen** pro Ansicht auf Basis der aufgelisteten Elemente.

Stelle Rückfragen, falls dir Kontext für eine fundierte Analyse fehlt.

---

### Globale Architektur (gilt für fast alle Routen)

- **Sprachen/Kanonik:** Die **unpräfixierte URL** (z. B. `/hourly-weather`) ist die **englische x-default**. Für 33 weitere Sprachen existiert i. d. R. ein Zwilling unter `/<lang>/…` (34 Sprachen gesamt). Detailseiten teilen die Implementierung zwischen EN- und Lokal-Route über gemeinsame `lib/seo/*`-Module.
- **Zwei Kanonisierungs-Familien:**
  - **App-Views** (interaktive, geolocation-gated Boards): EN = self-canonical/x-default. Der `/<lang>/`-Zwilling ist **nur dann** self-canonical + indexierbar, wenn Intro UND FAQ nativ übersetzt sind (`isViewTranslated`), sonst kanonisiert er zurück auf die EN-URL. Weil die Boards Client-Komponenten sind (SSR = nur Skeleton), tragen **Server-Komponenten** den crawlbaren Inhalt: `ViewIntro`, `ViewFaq`, `ViewJsonLd` (WebApplication + BreadcrumbList + FAQPage), `ViewExplore` (interne Links) und oft `ViewExampleForecast` — eine echte SSR-Datentabelle einer Ankerstadt, die clientseitig ausgeblendet wird, sobald der echte Standort auflöst (für Nutzer unsichtbar, für Crawler die indexierbare Fläche).
  - **Detail-/Content-Seiten** (Stadt-, Land-, Event-, Klima-Seiten): eigener `<title>`/H1, eigenes JSON-LD (`WebPage`/`Place`/`Airport`/`Event`/`Dataset`), oft mit **Thin-Content-Gate**.
- **Thin-Content-Gate (zentral `cityDataRobots`):** Detailseiten setzen `robots: {index:false, follow:true}` UND lassen den hreflang-Cluster weg, wenn (a) die tragende Datensubstanz fehlt (Live-Forecast bzw. ERA5-Klimanormalen) oder (b) die Stadt unter der Bevölkerungsschwelle liegt (Sekundärstädte-Floor **50.000 EW**; Länder/kuratierte Ziele sind ausgenommen).
- **Datenquellen:**
  - **Open-Meteo forecast** (`getForecastCached`, MET-Norway-Fallback bei 429) — Live-Wetter, Prognosen.
  - **Open-Meteo air-quality / CAMS-Europe** — AQI, Schadstoffe, Pollen (Pollen nur Europa).
  - **Open-Meteo marine-api** — Meerestemperatur, Wellen, Tide (Strand).
  - **Open-Meteo ERA5 archive** (`archive-api`) — Klimanormalen, Rekorde, Trends (Klima, Historie-Detail, Beste-Reisezeit, Event-Klimatologie). **Braucht kostenpflichtigen Key; ohne ihn 429 → betroffene Seiten fallen auf `noindex`.**
  - **Open-Meteo ensemble** — Langfrist-Konfidenzkegel.
  - **RainViewer** — Minuten-Radar-Kacheln (Karte, Nowcast).
  - **Backend-DB (Postgres-Gazetteer, Millionen Orte)** — Orts-Auflösung, Nearby, Ranglisten, Suche.
  - **LLM** (`/api/copilot`, streaming, Regel-Engine-Fallback) — nur Copilot + Langfrist-Narrative.
  - **Amtliche Warnungen** — NWS / MeteoAlarm / DWD / JMA (Unwetter).
- **Wiederkehrende Bausteine:** `Breadcrumb`, `FaqList`/`FAQPage`-JSON-LD, `FreshnessNote` (Aktualitätshinweis + E-E-A-T), Ad-Slots (`AdBanner`/`AdRectangle`/`AdMobileBanner`/`AdInArticle`/`AdSidebar` — nie über Hero/Live-Daten), animierte SVG-Heroes (`BeachScene`/`SkiScene`/`EventScene`/`AirportPlanes`), Score-Gauges (`RingGauge`/`ComfortGauge`), Charts (`AnimatedBars`/`HeatStrip`/`BarSeries`/`Sparkline`).

---

# 1 · KERN-WETTERSEITEN

### 1.1 Startseite — `/`  (Zwilling `/<lang>`)
- **Zweck:** Geolocation-gesteuertes Live-Wetter-Dashboard des Nutzerstandorts + crawlbare Explore-Sektion.
- **Elemente:** SSR-H1+Intro (sr-only, lokalisiert) · **Hauptspalte:** aktuelles Hero (Temp, animiertes Icon, gefühlt), Tages-Insights, kompakter Stunden-Strip, 15-Tage-Liste, Metrik-Kacheln (Luftqualität/UV/Wind/Feuchte/Druck/Sicht), 48-h-Temperatur-Ribbon + 24-h-Regen, 15-Tage-Statistik-Chart · **Sidebar:** Warnungen, Warn-Opt-in, Copilot-Empfehlungen (Outdoor-Score, Was-anziehen, Aktivitäten, Gesundheit, Allergie), Sonnenauf/-untergang, Reise-Ranking · **unter dem Grid:** Umgebung 0–25 km, Nearby 25–70 km, Weltmetropolen · **HomeExplore (immer SSR):** „Popular cities"-Link-Grid + 17 Hub-Karten.
- **Datenquelle:** Client-Open-Meteo-Fetches (nach Geolocation); Explore = DB.
- **SEO:** Title „Weathervio — Live Weather, Radar & 15-Day Forecast Worldwide". JSON-LD: WebPage + WebApplication + ItemList. Indexierbar.

### 1.2 Stadt-Wetterseite — `/weather/<land>/<stadt>`  (z. B. `/weather/germany/berlin`; Zwilling `/<lang>/weather/…`)
- **Prognose-Varianten (eigene URLs):** `…/tomorrow`, `…/weekend`, `…/14-days`, `…/hourly`. Zweite Ebene ohne Stadt = **Region-Hub** `/weather/<land>/<region>`.
- **Zweck:** Vollständige Stadt-Vorhersage — aktuell, stündlich, 15/16-Tage + reiche Dashboard-Karten + SEO-Prosa.
- **Elemente (Basisseite):** Breadcrumb · Hero-H1 (speakable) + Live-Summary · Klima-Intro (evergreen) · Quick-Facts-`<dl>` · Provenienz-Absatz (E-E-A-T) · Wetter-Insights (Multi-Modell ICON/GFS/ECMWF) · Modell-Konsens-Card · Varianten-Cross-Links · aktuelle Bedingungen + 8 farbcodierte Metrik-Kacheln · Live-Dashboard-Karten (AQ/UV/Wind/Feuchte/Druck/Sicht, **RainViewer-Nowcast**, 48-h-Temp+Regen, Sonne+Warnungen, Copilot-Empfehlungen, Statistik-Chart) · Prognose-Feedback · Stunden-Kurve · Luft&Pollen-Teaser · **16-Tage-Prognose** (expandierbare Tage) · „Best weather today" (Welt/Europa/Nearby) · „More for city"-Links · Nearby-Chips · Welt-Strip · FAQ.
- **Varianten-Bodies:** `tomorrow` (Fokuskarte + Stat-Kacheln + Tageszeiten), `weekend` (Sa-vs-So), `14-days` (Trend + Extreme + Charts + Tageslicht-Drift), `hourly` (48-h-Heatmap + Kurve + scrollbare Stundentabelle).
- **Datenquelle:** Open-Meteo forecast + air-quality + Briefs-Batch; DB für Nearby/World. Bei Ausfall: selbstheilender Client-Fallback (`/api/forecast`).
- **SEO:** H1 = speakable; JSON-LD: BreadcrumbList + Place + WebPage(speakable) + FAQPage (Region zusätzlich ItemList). Self-Canonical je Variante. Thin-Gating via Bevölkerung + `hasForecastData`. OG-Karte pro Stadt.

### 1.3 Luftqualität — Hub `/air-quality`, Stadt `/air-quality/<land>/<stadt>`
- **Zweck:** US-AQI + Europäischer AQI (CAMS) + Schadstoffe + 24-h-Trend pro Stadt; Hub = Head-Term-Landingpage.
- **Elemente (Stadt):** Breadcrumb · H1 + Summary · **AQI-Ringgauge (0–300)** + Band/Advice + EAQI-Kachel + Skalen-Marker + 24-h-Trend-Balken + Schadstoff-Kacheln (PM2.5/PM10/O₃/NO₂/SO₂/CO/Dust mit LevelBar + 24-h-Peak) + Dominant-Pollutant-Callout · „More for city"-Links · Länder-Städteliste + Welt-Strip · FAQ · Quellen (US-EPA + CAMS).
- **Elemente (Hub):** Breadcrumb · PageHeading · Local-City-CTA · Intro-Prosa · HubGuide · FAQ · Explore-Links.
- **Datenquelle:** Open-Meteo/CAMS (`getAirExtCached`), DB-Städtelisten.
- **SEO:** JSON-LD: Breadcrumb + Place + WebPage + **Dataset** (EAQI/Schadstoffe, 24 h) + FAQPage. noindex-Gating via `hasAirQualityData`.

### 1.4 Pollen — Hub `/pollen`, Stadt `/pollen/<land>/<stadt>`
- **Zweck:** Mehrtägige Pollen-/Allergen-Vorhersage (CAMS-Europe, nur Europa).
- **Elemente (Stadt):** Breadcrumb · H1 + Advice · Heute-Übersicht (dominanter Allergen + Gesamtrisiko + Kompositionsbalken) · **4-Tage-Outlook** · stündliche Pollen-Kurve · **6 Allergen-Kacheln** (Gras/Birke/Beifuß/Ambrosia/Olive/Erle mit grains/m³ + LevelBar) · „More for city"-Links · Länder-Städteliste + Europa-Strip · FAQ · CAMS-Attribution.
- **Datenquelle:** Open-Meteo/CAMS-Europe (`getAirExtCached`).
- **SEO:** JSON-LD: Breadcrumb + Place + WebPage + **Dataset** (6 Pollen-Variablen, +4 Tage) + FAQPage. noindex außerhalb der CAMS-Europe-Domäne.

---

# 2 · APP- & PROFI-ANSICHTEN (interaktiv, meist geolocation-gated)

### 2.1 Stündlich — `/hourly-weather`
- **Zweck:** Stunde-für-Stunde 48 h mit interaktivem Strip, voller Tabelle, Export (CSV/JSON/XML/PDF).
- **Elemente:** ViewJsonLd · Breadcrumb · H1 „Hourly Forecast" + Desc · Intro (3 Themenkarten) · FreshnessNote · **SSR-Beispieltabelle (24 h London)** · Gate: **HourlyStrip** (24 Stundenchips + Detail-Panel), **HourlyTable** (48 h, progressive Spalten, „Show more", Export-Menü) · FAQ · Explore.
- **Datenquelle:** Open-Meteo forecast. **SEO:** WebApplication + Breadcrumb + FAQPage; EN self-canonical.

### 2.2 Wetterkarte — `/weather-map`  (Deep-Links `?style=&overlay=&cities=`)
- **Zweck:** Interaktive WebGL-Weltkarte mit animiertem Radar + Wind/Temp/Wolken-Overlays.
- **Elemente:** H1 (sr-only) · **WeatherMap** (MapLibre-Canvas): Basemap-Achse × Overlay-Achse (none/precip/clouds/temp/wind), Radar-Player (Play/Pause, 1×/2×/4×, Loop, „Live", Crossfade, Zeitachse), Feld-Overlay (IDW + Isothermen), Städte-Pills, Länder-/Städtelabels, „you are here", Klick-Briefing, Zoom, Legende · **SSR-Fallback:** ViewExampleForecast + **MajorCitiesTable** (no-JS-Städtetabelle) · FAQ · Explore.
- **Datenquelle:** RainViewer (Radar via `/api/tiles`), Open-Meteo (Grid/Briefings), Backend `/api/map/places`. **SEO:** WebApplication + Breadcrumb + FAQPage; Karte client-only → SSR-Tabelle trägt Content.

### 2.3 16-Tage-Outlook / Länderkarte — `/weather-map-forecast`, `/weather-map-forecast/<land>` (+ `/<land>/<tag>`)
- **Zweck:** Landesweiter 16-Tage-Ausblick als teilbare Heatmap.
- **Elemente:** Hub redirectet auf erkanntes Land+heute · Land-Seite: eigener H1 „{Land} — 16-Day Weather Outlook", Intro · **OutlookView**: CountryPicker, Summary, Layer-Umschalter (temp/precip/clouds/wind), DaySelector (3 Tage), große Länder-Heatmap (IDW + Städte-Pills), Tageskarten-Strip · FAQ · **OutlookCountryLinks** (Crawl-Pfad zu anderen Ländern).
- **Datenquelle:** Open-Meteo (Grid + Daily, 3 Tage), TopoJSON-Silhouetten. **SEO:** jede `/<cc>`-Seite = eigener H1 + Canonical + länderspezifischer Title (Long-Tail); `<tag>` kanonisiert auf `<cc>`.

### 2.4 Karten-Layer (SEO-Landingpages) — `/weather-maps/rain|wind|clouds|temperature|lightning`
- **Zweck:** Statische, voll-lokalisierte Landingpage je Schicht, die auf `/weather-map?overlay=…` tieft-verlinkt.
- **Elemente (komplett SSR):** Breadcrumb · Icon + H1 + Blurb · **CTA „Open live"** · 3 Feature-Karten · „So liest man's" · Datenquellen · FAQ (4) · „Other maps"-Links.
- **Datenquelle:** rein statischer Content (Live erst hinter CTA). **SEO:** Breadcrumb + WebPage + FAQPage; übersetzte `/<lang>/` self-canonical, sonst → EN. hreflang nur bei `hasMapsLocale`.

### 2.5 Copilot — `/weather-copilot`  (`?q=` auto-abgefragt)
- **Zweck:** KI-Wetterassistent — Klartext-Fragen + Tages-Empfehlungen.
- **Elemente:** ViewJsonLd · Breadcrumb · H1 · Intro · **SSR-Beispieltabelle** · FreshnessNote · **CopilotChat** (Board mit Nachrichten-Log, RichText-Bubbles, Thinking-Dots, Kopieren/Retry, Vorschlags-Chips ~70 Prompts, Cooldown-Banner bei Rate-Limit, Composer) + **CopilotRecommendations** (Outdoor-Gauge, stündlicher Eignungs-Strip, Kleidung/Aktivität/Gesundheit/Allergie) · Ads · FAQ · Explore.
- **Datenquelle:** **LLM** `/api/copilot` (streaming, Regel-Engine-Fallback) + Forecast/AQ-Grounding. **SEO:** WebApplication + Breadcrumb + FAQPage; Chat nicht indexierbar → SSR trägt Content.

### 2.6 Reisewetter — `/travel-weather`
- **Zweck:** Findet, wo das Wetter **gerade** am besten ist (Städte/Strände/Ski) + Ziel-Vergleich.
- **Elemente:** ViewJsonLd · Breadcrumb · H1 · Intro · **ExploreSection** (Tabs cities/beaches/ski, Ranking-Grid mit Rang/Flagge/Temp/Score-Chip/Blurb) · **TravelExplorer** · FAQ · Explore.
- **Datenquelle:** Backend `/api/explore` (live gerankt). **SEO:** WebApplication + Breadcrumb + FAQPage.

### 2.7 Unwetter / Warnungen — `/severe-weather`
- **Zweck:** Amtliche Warnungen + modellbasiertes Sturm-/Wind-/Hitzerisiko.
- **Elemente:** ViewJsonLd · Breadcrumb · H1 · Intro · **SSR-Hazard-Beispieltabelle** · **SevereView**: ConvectiveOutlook (Gauge 0–100 + SPC-Leiter + CAPE/Shear), PrecipNowcast, StormMotion-Dial, HazardMatrix (6 Gauges: Wind/Hagel/Flut/Blitz/Hitze/Kälte), SeverityTimeline, **Warnings** (amtlich), Disclaimer · FAQ · Explore.
- **Datenquelle:** Open-Meteo (CAPE/Shear) + amtliche Feeds (NWS/MeteoAlarm/DWD/JMA). **SEO:** WebApplication + Breadcrumb + FAQPage (inkl. Warnstufen).

### 2.8 Luftfahrt — `/aviation-weather`; Flughafen — `/airport-weather/<IATA>`
- **Zweck:** Flugwetter — Flugkategorie (VFR/MVFR/IFR/LIFR), Ceiling, Sicht, Wind/Crosswind, QNH.
- **Elemente (`/aviation-weather`):** Intro · **FlugwetterView**: CategoryBanner (VFR-Badge + Schwellen-Balken), RunwayWind-Analyzer (SVG, Crosswind), WindsAloft-Stack (Höhenwind + Vereisung), 4 Perf-Tiles (Density Altitude/Freezing Level/QNH/Gust), CategoryTimeline (24 h), CloudDecks · FAQ (METAR/TAF-Erklärung).
- **Elemente (`/airport-weather/<IATA>`, SSR):** AirportPlanes-Hero + H1 „{Name} Airport ({IATA}) Weather" · großes Kategorie-Badge + Fakten-`<dl>` · Nearby Airports · Onward-City-Link · FAQ.
- **Datenquelle:** Open-Meteo (Druckflächen). **SEO:** Flughafen-Seite = JSON-LD Airport + Breadcrumb + WebPage + FAQPage; noindex ohne Forecast-Daten.

### 2.9 Profi — `/professional-weather`
- **Zweck:** Profi-Board, 16 Spezialmetriken über 5 Themen (Energie/Gefahren/Garten/Himmel/Marine).
- **Elemente:** Inline-FAQ-JSON-LD · Breadcrumb · H1 · **ProIntro** (5 Gruppen-Karten, crawlbar) · **ProBoard** (gated): 48-h-Heatmap; Energie (Solar/Wind/Wind-Rose/Degree-Days); Gefahren (Aviation-Badge/Storm-CAPE/Fire-Weather/Fog); Garten (Bodenfeuchte + Gieß-/Frost-/Mäh-Verdicts, ET0/GDD, VPD); Himmel (UV/Burn-Time, Regenfenster); Marine (Wellen, nur Küste) · **ProFaq** · Explore.
- **Datenquelle:** Open-Meteo (`getProfessional`, 16 abgeleitete Metriken) + Last-known-good. **SEO:** SoftwareApplication + Breadcrumb + FAQPage.

### 2.10 Langfrist — `/long-range-forecast`
- **Zweck:** 16/35-Tage-Ensemble-Ausblick mit Konfidenz-Trichter.
- **Elemente:** ViewJsonLd · Breadcrumb · H1 · Intro · **SSR-14-Tage-Beispieltabelle** · FreshnessNote · **LongrangeView**: SkillBanner + Konfidenz-Gauge, 16-Tage-Spine, **ConfidenceCone** (P10/P50/P90), Ensemble-Regenwahrscheinlichkeit, **Narrative** (KI-Trendtext via `/api/copilot`, „Refine with AI"), Disclaimer · FAQ · Explore.
- **Datenquelle:** **Open-Meteo Ensemble** + LLM-Narrative. **SEO:** WebApplication + Breadcrumb + FAQPage.

### 2.11 Outdoor — `/outdoor-weather/<land>/<stadt>`
- **Zweck:** Outdoor-Aktivitäts-Scores (Wandern/Laufen/Radfahren/Camping/Grillen) + bester Wochentag.
- **Elemente (SSR):** AirportPlanes… nein → Breadcrumb · H1 „Outdoor Weather Score for {city}" + Summary · **OutdoorBoard** (Aktivitäts-Score-Kacheln, Band, bester Tag, 7-Tage-Verlauf) · „More for city"-Links · Score-Erklärung · FAQ.
- **Datenquelle:** Open-Meteo forecast (Scores berechnet). **SEO:** Breadcrumb + Place + WebPage + FAQPage; `cityDataRobots`-Gate.

---

# 3 · KLIMA-, HISTORIE- & REISE-VERTICALS

### 3.1 Klima — Hub `/climate`, Stadt `/climate/<stadt>`
- **Zweck:** Klimanormalen, Rekorde, Erwärmungstrend (ERA5).
- **Elemente (Hub, interaktiv):** ViewIntro/HubGuide · **ClimateView**: Freshness-Pille + Referenzjahr-Segmented, **AnomalyHero** (Jahresanomalie + diverging Monatsbalken), Normals (Temp-HeatStrip + Niederschlag-BarSeries), Trend (°C/Dekade + Sparkline + OLS), DegreeDays (HDD/CDD/GDD), ThresholdDays (Frost/Sommer/Hot/Tropennächte), Records (6 Tiles + Top-N).
- **Elemente (Stadt, SSR):** H1 „Climate of {city}, {country}" + Prosa · Ø-Monatstemperatur-Bars · Records (4 Tiles + Datum) · „typisches Jahr" (Schwellen-Tage) · Erwärmungstrend · Methodik · „More for city".
- **Datenquelle:** **ERA5 archive** (3 Pulls: Normalen 1991–2020, Rekorde 10 J., Trend seit ~1960). **SEO:** Breadcrumb + Place + WebPage + **Dataset (P10Y)** + FAQPage. **noindex hängt an ERA5** + 50k-Floor.

### 3.2 Wetter-Historie — Hub `/weather-history`, Stadt `/weather-history/<land>/<stadt>`
- **Zweck:** 14/21/30-Tage-Rückblick.
- **Elemente (Hub):** **HistoryView**: 14/21/30-Segmented, 6 Overview-Tiles (Ø-Temp, Temp-/Wind-Trend, Regen, Sonne), **TempRangeChart** (Min→Max-Balken), WindRose, Precipitation-BarSeries, Highlights, Daily-Breakdown-HeatStrip.
- **Elemente (Stadt, SSR):** H1 „{city} Weather History — Past 3 Weeks" + Summary · Ø-Tageshöchst-Bars (21 T.) · „Notable days" (4 Tiles) · „More for city".
- **Datenquelle:** Open-Meteo **forecast `past_days`** (NICHT ERA5). **SEO:** Breadcrumb + Place + WebPage + **Dataset (P{n}D)** + FAQPage. noindex via `hasHistoryData` + 50k-Floor.

### 3.3 Wetter-Rekorde — `/weather-records/<land>`
- **Zweck:** Live-Ranking der aktuell heißesten/kältesten/windigsten/nassesten Städte eines Landes (Momentaufnahme, KEINE All-Time-Rekorde).
- **Elemente:** H1 „Weather Extremes in {country} Right Now" + Summary · 4 Extrem-Tiles (Hottest/Coldest/Windiest/Wettest) · **„Cities by temperature"** (Top-20 `<ol>` mit Medaillen + Live-Links) · „All-time records by city"-Chips → `/climate/<stadt>` · FAQ.
- **Datenquelle:** Live-Forecast-Briefs (`getBriefsSparse`, Redis-cached). **SEO:** Breadcrumb + ItemList + Country + WebPage + **Dataset** + FAQPage. noindex bei `<5` Städten (Open-Meteo-429).

### 3.4 Beste Reisezeit — Hub `/best-time-to-visit`, Detail `/best-time-to-visit/<land-oder-stadt>`
- **Zweck:** Monat-für-Monat-Reisezeit-Empfehlung (Komfort-Bänder aus ERA5).
- **Elemente (Hub):** Gradient-Hero + H1 · **96-Ziele-Grid** (Flagge + Kontinent-Akzent) · Methodik + 3 Faktor-Kacheln · FAQ.
- **Elemente (Detail):** H1 „Best Time to Visit {name}" + Summary · **Best-Window-Hero** (Ideal-Monate + ComfortGauge) · „Next two weeks" (Live-15-Tage) · **„Month by month"** (12-Zeilen mit Score-Balken) · Ø-Temp-Bars + Ø-Niederschlag-Bars · „Season by season" (4 Saison-Kacheln, hemisphären-korrekt) · „Climate detail" → `/climate/<stadt>` · populäre Ziele + Nearby · FAQ · reziproke Beach-/Ski-Chips.
- **Datenquelle:** **ERA5 archive** (Normalen) + forecast (Live-15-Tage). **SEO:** Breadcrumb + Place + WebPage(speakable) + FAQPage (KEIN Dataset — Reise-Intent). **noindex hängt an ERA5** + 50k-Floor.

### 3.5 Strand-Wetter — Hub `/beach-weather`, Detail `/beach-weather/<strand>`
- **Zweck:** Live-Strandbericht (Comfort-Score, Meeresdaten, Sonne/UV).
- **Elemente (Hub):** **animierte BeachScene** + H1 · nach Ländern gruppiertes Strand-Grid · FAQ.
- **Elemente (Detail):** **BeachScene-Hero (Tag/Nacht)** + RingGauge-Score + H1 + Kennzahlen · Blurb + Season-Text · **8 Stat-Tiles** (Meerestemp, gefühlt, UV, Wellen [Höhe·Periode], Wind, Feuchte, Sonnenauf/-untergang) · **SeaTideChart** (Meerestemp + Gezeiten) · Sonnen-Bogen (SPF-Hinweis) · 5-Tage-Outlook · Score-Breakdown · reziproker Best-time-Chip · FAQ.
- **Datenquelle:** forecast + **marine-api** (Meerestemp/Wellen/Tide). **SEO:** Breadcrumb + geoPlaceLd `["Beach","TouristAttraction"]` + WebPage + FAQPage. noindex via `hasForecastData` (kein ERA5).

### 3.6 Ski / Schnee — Hub `/ski-weather`, Detail `/ski-weather/<resort>`
- **Zweck:** Live-Schneebericht (Ski-Score, Schneehöhe/Neuschnee, Lawinen-Einschätzung, Höhenprofil).
- **Elemente (Hub):** **animierte SkiScene** + H1 · nach Ländern gruppiertes Resort-Grid · FAQ.
- **Elemente (Detail):** **SkiScene-Hero (Tag/Nacht)** + RingGauge + H1 + Kennzahlen · Blurb + Season-Text · Off-Season-Banner · **6 Stat-Tiles** (Schneehöhe, Neuschnee 7 T., Tag/Nacht-Temp, Schneegrenze/Freezing-Level, Wind, Zustand) · **Avalanche-Panel** (5-Stufen, Disclaimer) · Höhenprofil (Base/Mid/Summit) · „Fresh snow"-Bars (7 T. + Powder-Alert) · 7-Tage-Outlook · Score-Breakdown · reziproker Best-time-Chip · FAQ.
- **Datenquelle:** Open-Meteo forecast (`snow_depth`, `freezing_level`, `snowfall`). **SEO:** Breadcrumb + geoPlaceLd `["SkiResort","SportsActivityLocation","TouristAttraction"]` + WebPage + FAQPage. noindex via `hasSnowData`.

---

# 4 · HUBS, VERZEICHNISSE, EVENTS, RECHT

### 4.1 Event-Wetter — Hub `/event-weather`, Detail `/event-weather/<slug>` (z. B. `/event-weather/oktoberfest`, `/event-weather/wimbledon`)
- **Zweck:** „Welches Wetter zum Event X" — Klimatologie der Event-Monate + Live-Forecast im 16-Tage-Fenster. ~724 Events × 34 Sprachen.
- **Elemente (Hub):** Breadcrumb · H1 + Intro · Filter-Tabs (All/Sport/Music/Festivals + Zähler) · Kontinent-Sprungnav · nach Kontinent gruppierte **Event-Karten** (Akzent, Theme-Icon, Name+Jahr, Datum, Stadt/Land, Countdown/„Happening now") — „soonest first" sortiert.
- **Elemente (Detail):** Breadcrumb · **animierte EventScene** · H1 (Name+Jahr) + Status-Badge + einzigartiger Blurb + genre-Zeile + Kontext · **Datenbasis-Notiz** („Live-Forecast vs. typisches Klima") · Live-Sektion (nur im Fenster: Aktuellwetter oder Host-Städte-Grid) · „Was zu erwarten ist" (Edition-Mittel + Verdict + bester Tag) · „typisches Wetter" (EventDaysGrid Tag-für-Tag, ggf. Motorsport-Sessions Fr/Sa/So — oder Monatsnormalen) · Packliste + Wochenend-Vergleich · FAQ. **Oktoberfest** = eigene datenreichere View (Fakten, Countdown, Bayern-Links).
- **Termin-Engine:** rollt Editionen automatisch; abgeschlossene One-Time-Events → **301** (nie stale/tote Links).
- **Datenquelle:** kuratierte `EVENTS` + Schedule-Engine; ERA5-Klimatologie + Live-Forecast/Briefs. **SEO:** Breadcrumb + **Event (Festival/SportsEvent)** + Place + WebPage + **Dataset** (Per-Tag-Serie) + FAQPage. **Thin-Gate an Klimadaten (ERA5!)** → aktuell ohne Key `noindex`.

### 4.2 Beste-Wetter — Hub `/best-weather` (Redirect), Land `/best-weather/<land>`, Aktivitäten `/best-weather-for-hiking|cycling|running|camping|grilling`
- **Zweck:** Live-Rangliste nach Wetter-Komfortscore (pro Land bzw. global pro Aktivität).
- **Elemente (Land):** Breadcrumb · H1 · **Gewinner-Karte #1** (animiertes Icon, Trophy, RingGauge) · sortierte Rangliste ab #2 (Medaillen, Score-Balken) · FAQ.
- **Elemente (Aktivität):** aktivitäts-eigener Glyph+Akzent + H1 · Gewinner-Karte + Rangliste · **ActivityGuide** (distinkter Erklärtext) · Interlink zu den 4 anderen Aktivitäten · FAQ.
- **Datenquelle:** DB-Städte + `getBriefsSparse` (Redis-shared). `/best-weather` selbst = **noindex** Redirect-Shell. **SEO:** Breadcrumb + ItemList + WebPage + FAQPage; noindex bei leerer Rangliste.

### 4.3 Länder — Hub `/weather-countries`, Land `/country/<slug>`
- **Elemente (Hub, client):** H1 + Intro · Suchfeld · Kontinent-Filter · Sort (A–Z/wärmste) · **~200-Länder-Raster** (Flagge + Name + Live-Min/Max + Icon) · FAQ · Cross-Link zu Städte-Verzeichnis.
- **Elemente (Land):** H1 + Desc · „Explore" (→ best-weather/records) · **Städte-Raster** (Live-Min/Max) · Regionen-Chips (→ Region-Hubs) · Flughäfen (EN-only) · FAQ.
- **Datenquelle:** statische Länderliste + Live-Batch; DB `topCitiesOf`/`regionsOf`/`airportsOf`. **SEO:** Land = Breadcrumb + **Country** + ItemList + WebPage + FAQPage. Crawl-Brücke Root→Hub→Land→Stadt.

### 4.4 Städte-Verzeichnis — `/weather-cities`
- **Zweck:** City-first-Verzeichnis, Haupt-Crawl-Brücke zu Stadtseiten.
- **Elemente:** H1 + Intro · Suchfeld · (Suchmodus: City-Chip-Liste) · (Browse: Kontinent-Filter, „Cities near you", Favoriten, Recently viewed, Popular cities, **„Browse by country"** mit A–Z-Sprungleiste + Länderkarten + „Alle Städte"-CTA) · Statistiken · FAQ.
- **Datenquelle:** DB (`buildCitiesGroups`/`buildPopularCities`). **SEO:** JSON-LD `citiesHubLd`; SSR = deterministische EN-Ordnung (Crawl-Brücke).

### 4.5 Vergleich — Hub `/weather-compare`, Detail `/weather-compare/<stadt-a>-vs-<stadt-b>`
- **Elemente (Hub):** H1 + Intro · **„Compare my city"-CTA** · 6 Dimensions-Kacheln · populäre Vergleiche (rivals/holiday/capitals) · FAQ.
- **Elemente (Detail):** H1 + Summary/Verdict + Share · **zwei Kopf-Karten** (CityPicker, RingGauge, Gewinner-Krone, Swap) · **Vergleichstabelle** (8 Metriken, Head-to-Head-Balken) · Vorschläge (mehr Städte im Land / europäische / WM-2026) · FAQ.
- **Datenquelle:** `getBriefsDirect([a,b])`. **SEO:** nur EINE alphabetische Richtung indexiert; Reverse/länder-scoped → noindex + Canonical. Breadcrumb + WebPage + FAQPage. noindex ohne Briefs.

### 4.6 Wetter-News — `/weather-news/<thema>` (`weather`, `heatwave-europe`, `storm-germany`)
- **Elemente:** Breadcrumb · NewsHeader (Topic + Lead) · **NewsRanking** (Top-30, nach Hitze/Wind, → Stadt-Links) oder Explore-Fallback · Interlink der Themen.
- **Datenquelle:** kuratierte Städte via `getBriefsDirect`. **SEO:** **NewsArticle**-JSON-LD. `weather` immer noindex; Daten-Themen noindex bei `<5` Städten.

### 4.7 FAQ — `/faq/<land>/<stadt>`
- **Zweck:** Auto-generierte Stadt-Wetter-FAQ aus Live-Forecast.
- **Elemente:** Breadcrumb · H1 · **FaqAccordion** (generierte Q&A) · „More for city" · FreshnessNote.
- **Datenquelle:** DB + forecast. **SEO:** Breadcrumb + Place + WebPage + FAQPage; `cityDataRobots`-Gate.

### 4.8 Suche — `/search`
- **Zweck:** Ziel der Sitelinks-Searchbox; `?q=` → **308-Redirect** auf Stadtseite; sonst Suchbox + populäre Städte.
- **SEO:** **noindex, follow** (Utility), self-canonical. Kein JSON-LD.

### 4.9 Recht/Utility — `/about`, `/contact`, `/imprint`, `/privacy`
- **`/about`:** E-E-A-T-Anker (Methodik/Quellen/Scoring/Kadenz). JSON-LD **AboutPage**.
- **`/contact`:** für Ad-Network nötig. JSON-LD **ContactPage** (contactPoint).
- **`/imprint`:** Impressum §5 TMG. **`/privacy`:** DSGVO. Beide WebPage.
- Sichtbarer Text lokalisiert; hreflang via `selfHreflang`.

---

### Sitemap (Übersicht)
Flacher Index `sitemap.xml` → Chunks `/sitemaps/<category>-<n>.xml`. Kategorien: `core` (statische Views inkl. about/countries/cities/compare), `countries`, `best-weather` (Länder-Rankings + records + 5 Aktivitäten), `variants` (`/faq/…`, Prognose-Varianten), `news`, `events` (Hub + alle Slugs), `compare-picks` (gebounded), `cities` (DB-gestreamt). Jede URL trägt ihren hreflang-Cluster.

**Bekannter offener Punkt (wichtig für die Analyse):** ERA5-abhängige Seiten (Klima, Historie-Detail-Klimatologie, Beste-Reisezeit, Event-Klimatologie) hängen an einem kostenpflichtigen Open-Meteo-Key. Ohne ihn liefert das ERA5-Archiv 429 → diese Seiten fallen auf `noindex`, obwohl sie in der Sitemap stehen.

## === PROMPT-ENDE ===
