# Changelog

All notable changes to the Weathervio web app (`web/`).

Generated from git history by `scripts/generate-changelog.mjs` — do not edit
by hand; re-run `npm run changelog` after landing commits. The version in each
heading is the `(vX.Y.Z)` marker every commit subject carries (see
`src/lib/version.ts` for the bump convention). Sections appear in commit order
(newest first); the monorepo hosts more than one version series, so a foreign
series occasionally interleaves where a shared file was touched.

## v1.9.30 — 2026-07-19

- Fixed: **seo:** Duplicate/Thin-Content-Härtung — Ski-Blurbs, cities-ItemList, noindex-Gates (07652be)

## v1.9.29 — 2026-07-19

- Performance: **seo:** einzigartige JSON-LD-Descriptions pro Strand (1ec5b94)

## 2026-07-19 (pre-versioning) — 2026-07-19

- Maintenance: **version:** 1.9.27 -\> 1.9.28 (einzigartiger Blurb-Intro pro Strand, 34 Sprachen) (c174ebc)
- Added: **beach:** Blurb-Lead i18n 5/5 — asiatische + RTL Sprachen (34/34 komplett) (52e4a5c)
- Added: **beach:** Blurb-Lead i18n 4/5 — nordische + übrige europäische (8b0ade3)
- Added: **beach:** Blurb-Lead i18n 3/5 — slawische + baltische Sprachen (5e8616f)
- Added: **beach:** Blurb-Lead i18n 2/5 — romanische Sprachen + NL (232e583)
- Added: **beach:** Blurb-Lead pro Strand — Mechanik + EN/DE (Iter 1/5) (6153c10)
- Added: **events:** sichtbarer Blurb + event-spezifisches Kontextfeld im Body (Infra) (af64099)
- Maintenance: **version:** 1.9.26 -\> 1.9.27 (Strand-Coverage 685→2025, 176 Länder) (b92873d)
- Maintenance: **version:** 1.10.0 -\> 1.9.26 (Patch-Reihe fortsetzen statt Minor-Sprung) (d550173)
- Maintenance: **version:** Bump auf 1.10.0 nach großem Event-Weather-Ausbau (d60f5ff)
- Added: **events:** Musikfestivals Hamburg II — Klassik/Sommer/Volksfest/Metal (5) (b5fbb92)
- Added: **events:** Musikfestivals Hamburg I — Showcase/Hafen/Jazz (5 Events) (4203e42)
- Added: **events:** Musikfestivals Berlin II — Jazz/Klassik/Straße/Mittsommer (5) (6b119cb)
- Added: **events:** Musikfestivals Berlin I — Elektronik/Pop/Experimental (5 Events) (da04b0e)
- Added: **events:** Musikfestivals NRW III — Klassik/Jazz/City (5 Events) (53da155)
- Added: **events:** Musikfestivals NRW II — Indie/Rock/Regional (5 Events) (41fc47b)
- Added: **events:** Musikfestivals NRW I — EDM/Pop/Rock (5 Events) (1b450bf)
- Added: **events:** Musikfestivals Hessen II — Klassik/Neue Musik/Heritage/Indie (5) (f3c325d)
- Added: **events:** Musikfestivals Hessen I — Open-Airs/Stadtfeste (5 Events) (c39d852)
- Added: **events:** Musikfestivals Bahrain II — Sommer/Nationalfeiertag (2 Events) (bda8421)
- Added: **events:** Musikfestivals Bahrain I — Kultur/Klassik (2 Events) (b1370d5)
- Added: **events:** Musikfestivals Qatar II — Jazz/Stadtfestival (2 Events) (1bb8768)
- Added: **events:** Musikfestivals Qatar I — Nationalfeiertag/Dhow (2 Events) (ef20bcd)
- Added: **events:** Musikfestivals Jordanien II — Fête de la Musique/Sommer (2 Events) (2dea6cc)
- Added: **events:** Musikfestivals Jordanien I — Wüste/Amman/Jazz (3 Events) (bc26829)
- Added: **events:** Musikfestivals Saudi-Arabien II — Heritage/regional (4 Events) (73d0508)
- Added: **events:** Musikfestivals Saudi-Arabien I — moderne Festivals (5 Events) (791d112)
- Added: **events:** Musikfestivals Algerien II — Amazigh/Andalous/Sahara (4 Events) (8a24929)
- Added: **events:** Musikfestivals Algerien I — Raï/Malouf/Diwan/Andalous/Klassik (5) (ac620b6)
- Added: **events:** Musikfestivals Norwegen II — Jazz/Klassik/Sami/Berge (5 Events) (2cc9357)
- Added: **events:** Musikfestivals Norwegen I — Rock/Pop/Beach/Blues (5 Events) (f0e8f0a)
- Added: **events:** Musikfestivals Finnland II — Jazz/Oper/Folk/Indie (5 Events) (03f3941)
- Added: **events:** Musikfestivals Finnland I — Rock/Pop/Metal/EDM (5 Events) (d65bf3f)
- Added: **events:** Musikfestivals Schweden II — Indie/Folk/Klassik/Showcase (5 Events) (c04bc8c)
- Added: **events:** Musikfestivals Schweden I — Stadt/Sommer (5 Events) (0a5adae)
- Added: **events:** Musikfestivals Türkei III — Heritage/regionale Klassik (5 Events) (a00dac0)
- Added: **events:** Musikfestivals Türkei II — Jazz/Klassik (5 Events) (db710ee)
- Added: **events:** Musikfestivals Türkei I — Rock/Pop/Elektronik (5 Events) (c821c55)
- Added: **events:** Musikfestivals Dubai II — Beach/Hip-Hop/Stadtfest (3 Events) (df0f022)
- Added: **events:** Musikfestivals Dubai I — Pop/Elektronik/Kultur (4 Events) (67a6277)
- Added: **events:** Musikfestivals Tunesien II — regionale Sommerfestivals (3 Events) (d6f66c5)
- Added: **events:** Musikfestivals Tunesien I — Klassik/Malouf/Jazz/Elektronik (5 Events) (501de1e)
- Added: **events:** Musikfestivals Niederlande III — regional/genre (5 Events) (c03cfa6)
- Added: **events:** Musikfestivals Niederlande II — Jazz/Pop/Rock/Kultur (5 Events) (2467de6)
- Added: **events:** Musikfestivals Niederlande I — Elektronik/Dance (5 Events) (9360e13)
- Added: **events:** Musikfestivals Vietnam II — traditionell/kulturell (3 Events) (117f6ef)
- Added: **events:** Musikfestivals Vietnam I — modern/electronic (5 Events) (567c5c8)
- Added: **events:** Musikfestivals Indien II — Klassik/Sufi/Folk (5 Events) (854959b)
- Added: **events:** Musikfestivals Indien I — Rock/Indie/EDM (5 Events) (65678dc)
- Added: **events:** Musikfestivals China II — Jazz/Indie/Pop/Volksmusik (5 Events) (9663224)
- Added: **events:** Musikfestivals China I — Rock/Indie/Grassland/EDM (5 Events) (96013a3)
- Added: **events:** Musikfestivals Japan III — Idol/Klassik/Jazz (5 Events) (5614fd0)
- Added: **events:** Musikfestivals Japan II — Jahreswechsel/Jazz/Traditionell (5 Events) (fe6a96e)
- Added: **events:** Musikfestivals Japan I — Rock/Pop/Electronic (5 Events) (2993424)
- Added: **events:** Musikfestivals Liechtenstein II — national/klassisch (2 Events) (e438655)
- Added: **events:** Musikfestivals Liechtenstein I — moderne Festivals (3 Events) (3035fdb)
- Added: **events:** Musikfestivals Luxemburg II — Blues/Klassik/World (5 Events) (dd9db65)
- Added: **events:** Musikfestivals Luxemburg I — Open-Air/Rock/Pop (5 Events) (3ea037f)
- Added: **events:** Musikfestivals Schweiz III — Jazz/Klassik/Elektronik (5 Events) (e1cd108)
- Added: **events:** Musikfestivals Schweiz II — Open-Airs (5 Events) (c1b96db)
- Added: **events:** Musikfestivals Argentinien III — Modern/Tango/Jazz (5 Events) (7127051)
- Added: **events:** Musikfestivals Argentinien II — Folklore (5 Events) (5625486)
- Added: **events:** Musikfestivals Brasilien III — Electronic/Jazz/Klassik/Sertanejo (5) (36dcd45)
- Added: **events:** Musikfestivals Brasilien II — große Pop/Rock-Festivals (5 Events) (68449b5)
- Added: **events:** Musikfestivals Bolivien II — regional/modern (5 Events) (1855d6b)
- Added: **events:** Musikfestivals Bolivien I — große Andentraditionen (5 Events) (f56033c)
- Added: **events:** Musikfestivals Kuba V — Havanna Rap/Klassik/Chor (5 Events) (fe1042e)
- Added: **events:** Musikfestivals Kuba IV — Genre-Festivals (Danzón/Changüí/Punto/Trova) (5) (942a5b8)
- Added: **events:** Musikfestivals Peru II — Andine/Amazonische Traditionen (5 Events) (faa5b92)
- Added: **events:** Musikfestivals Peru I — moderne Festivals (Lima) + Criolla (5 Events) (cfebc9e)

## 2026-07-18 (pre-versioning) — 2026-07-18

- Added: **events:** Musikfestivals Kuba III — Karneval/Parrandas + Son/Klassik (5 Events) (a24ba57)
- Added: **events:** Musikfestivals Kuba II — Trova/Bolero/Traditionell (5 Events) (f628409)
- Added: **beach:** Vertiefung J — berühmte Reiseziele erweitert (d639b54)
- Added: **events:** Musikfestivals Kuba I — Jazz & moderne Festivals (5 Events) (5bf1f1f)
- Added: **events:** Musikfestivals Chile III — Folk/Regional + Jazz/Klassik (5 Events) (7376a10)
- Added: **events:** Musikfestivals Chile II — moderne Festivals (5 Events) (e0b34fb)
- Added: **events:** Musikfestivals Ecuador II — Andine Musik-/Tanztraditionen (5 Events) (d1e7692)
- Added: **events:** Musikfestivals Ecuador I — urbane Festivals (Quito) (5 Events) (44c4dfe)
- Added: **events:** Musikfestivals Venezuela II — Afro-venezolanische Trommel-/Folk-Traditionen (4) (fd5edc1)
- Added: **events:** Musikfestivals Venezuela I — Festivals & Musik-Messen (4 Events) (b78cc3e)
- Added: **beach:** Neue Küstengebiete I — Naher Osten, Asien-Pazifik & Rest (a6263dd)
- Added: **events:** Musikfestivals Mexiko III — Boutique/Küste/Regional (5 Events) (7550763)
- Added: **events:** Musikfestivals Mexiko II — Monterrey & Guadalajara (5 Events) (4dcfe2e)
- Added: **events:** Musikfestivals Mexiko I — Mexiko-Stadt (5 Events) (ada0179)
- Added: **beach:** Neue Küstengebiete H — Afrika & Südamerika-Atlantik (ff29abb)
- Added: **events:** Musikfestivals London III — Proms/Kuratiert/Electronic (5 Events) (74312ec)
- Added: **beach:** Neue Küstengebiete G — Atlantik/Karibik/Nordatlantik-Inseln (e050437)
- Added: **events:** Musikfestivals London II — Eintages-Park-Festivals (5 Events) (5fa1457)
- Added: **events:** Musikfestivals London I — Große Park-Festivals (5 Events) (a7ac0fd)
- Added: **events:** Musikfestivals Portugal IV — Algarve & Atlantik-Inseln (5 Events) (dcba6fe)
- Added: **events:** Musikfestivals Portugal III — Electronic/Afrobeats/Jazz (5 Events) (1e2b6eb)
- Added: **events:** Musikfestivals Portugal II — Rock/Indie/Pop (5 Events) (91bf695)
- Added: **events:** Musikfestivals Italien IV — Jazz/Folk/Sanremo (5 Events) (1ba272a)
- Added: **events:** Musikfestivals Italien III — Oper & Klassik (5 Events) (0459175)
- Added: **events:** Musikfestivals Italien II — Rock/Pop/EDM (5 Events) (1e93be9)
- Added: **events:** Musikfestivals Spanien V — Inseln/Andalusien/Madrid (5 Events) (d275163)
- Added: **events:** Musikfestivals Spanien IV — Metal + Flamenco/Sommerreihen (6 Events) (9984720)
- Added: **events:** Musikfestivals Spanien III — Indie/Rock/Pop (7 Events) (1444a1e)
- Added: **events:** Musikfestivals Spanien II — EDM/Electronic (5 Events) (e6e030d)
- Added: **events:** Musikfestivals Deutschland V — Klassik/Jazz/Oper (7 Events) (4cf77f2)
- Added: **events:** Musikfestivals Deutschland IV — Pop/Indie/Hip-Hop (6 Events) (6050413)
- Added: **events:** Musikfestivals Deutschland III — Gothic & Electronic (7 Events) (916c7b1)
- Added: **events:** Musikfestivals Deutschland II — Metal & Rock (6 Events) (42aca76)
- Added: **beach:** Coverage-Garantie Iter F — Amerika-Festland → ALLE 146 Länder ≥10 (b140dd5)
- Added: **beach:** Coverage-Garantie Iter E — Pazifik/Ozeanien & Malediven auf ≥10 (b18f267)
- Added: **events:** Musikfestivals Nordafrika III — Wüsten-/Ruinenfeste (4 Events) (77cd1b8)
- Added: **events:** Musikfestivals Nordafrika II — Algerien/Ägypten/Tunesien (5 Events) (9628f79)
- Added: **beach:** Coverage-Garantie Iter D — Naher Osten & Asien auf ≥10 (e7f0bc3)
- Added: **events:** Musikfestivals Nordafrika I — Marokko (6 Events) (13c7e30)
- Added: **beach:** Coverage-Garantie Iter C — Afrika & Indischer Ozean auf ≥10 (b92ed9f)
- Added: **events:** Musikfestivals Afrika & Naher Osten (Iteration 4 außereuropäisch) — 10 Events (711ac2a)
- Added: **events:** Musikfestivals Asien & Ozeanien (Iteration 3 außereuropäisch) — 14 Events (2dfaeec)
- Added: **events:** Musikfestivals Südamerika (Iteration 2 außereuropäisch) — 9 Events (c9372bb)
- Added: **beach:** Coverage-Garantie Iter B — Europa auf ≥10 Strände (70a4cc5)
- Added: **events:** Musikfestivals Nordamerika (Iteration 1 außereuropäisch) — 12 Events (fc38397)
- Added: **beach:** Coverage-Garantie Iter A — Karibik/Atlantik-Inseln auf ≥10 Strände (6e40a99)
- Added: **events:** Musikfestivals Frankreich + Alpenraum (Iteration 6) — 16 Events (978ea26)
- Added: **events:** Musikfestivals Mittel- & Osteuropa (Iteration 5) — 14 Events (ccdfa07)
- Added: **events:** Musikfestivals Südeuropa (Iteration 4) — 12 Events (256a1f6)
- Added: **events:** Musikfestivals Nordeuropa + Baltikum (Iteration 3) — 15 Events (a776ecf)
- Added: **events:** Musikfestivals UK/Irland + Benelux (Iteration 2) — 16 Events (1181959)
- Added: **events:** Musikfestivals Deutschland (Iteration 1) + optionales theme-Feld (5aea1f8)
- Fixed: **i18n:** muttersprachliche Review-Korrekturen an neuen Event-Keys (f4a585f)
- Added: **events:** Wetter-Verdikt-Chip je Event („Warm · Meist trocken") — 35 Sprachen (0d34467)
- Added: **events:** Social-Share-Bild für den Event-Hub (a28bc88)
- Added: **events:** themenbezogenes Social-Share-Bild (OG) je Event (8c1e990)
- Added: **events:** F1-Session-Labels (Training/Qualifying/Rennen) im Tagesraster — 35 Sprachen (5eb625f)
- Added: **events:** datengetriebene Regen-FAQ je Event — 35 Sprachen (a5cf59f)
- Added: **events:** Kirschblüten-Hero-Szene realistischer (volle Bäume + Spaziergänger) (3f2a274)
- Added: **events:** letzte Hero-Szenen belebt (default/fire/lantern mit Publikum) (f54b066)
- Added: **events:** Wasser- & Ballon-Hero-Szenen realistischer (1968afd)
- Added: **events:** neues "stadium"-Theme für Fußball- & Turnier-Events (6c21115)
- Added: **events:** Tennis- & Winter-Hero-Szenen realistischer (1e9ff37)
- Added: **events:** kategorie-spezifische Wetter-Einleitung je Event — 35 Sprachen (a440afd)
- Added: **events:** Festival-Hero-Szenen realistischer (Publikum, Bühne, Skyline) (dbddc8a)
- Added: **events:** Kategorie-Filter im Hub (Alle/Sport/Musik/Feste) — 35 Sprachen (e1b9f86)
- Added: **events:** Event-Hub visuell aufgewertet — Theme-Icon + Akzent je Karte (07ae55f)
- Added: **events:** professionellere Event-Darstellung (Summary, Bester-Tag, Packliste, Dataset-LD) (b1b532a)
- Added: **events:** Tennis-Grand-Slams/Masters + Radsport-Monumente (24 Events) (3fe58b6)
- Added: **events:** 24 Welt-Marathons + realistischere Lauf-Szene (d8cae54)
- Added: **events:** kompletter F1-Kalender 2026 — 21 neue Grand-Prix-Seiten (b8f5b28)
- Added: **events:** animiertes Hero-Bild je Event (wie Oktoberfest) (dec9036)
- Added: **events:** Tag-für-Tag-Wetterserie für ALLE Events (wie Oktoberfest) (c24ef67)
- Added: **events:** Ghriba-Wallfahrt + Djerba-Ulysses-Festival (Iteration 20) (ac7c6ba)
- Added: **events:** Tunesien-Wüstenfeste + Nationalfeiertage — 6 Events (Iteration 19) (b44b9b7)
- Added: **events:** Tunesien-Sommerfestivals — 5 Events (Iteration 18) (89c14cb)
- Added: **events:** Asien-Batch — 8 Events (Iteration 17) (39ff234)
- Added: **events:** Brasilien-Batch — 7 Events (Iteration 16) (8938da6)
- Added: **events:** USA-Batch — 10 Events (Iteration 14) (9c4a5dc)
- Added: **events:** Afrika-Batch — 7 Events (Iteration 13) (277e45c)
- Added: **events:** Europa-Batch — 11 Events (Iteration 11) (7a6bea9)
- Added: **events:** Hub nach Region gruppiert — skalierbare Architektur (Iteration 10) (87ac0f6)
- Added: **events:** lokale saisonale Feste (Iteration 9) (0d0704b)
- Added: **events:** Euro 2028, WM 2030, Commonwealth Games 2026 (Iteration 8) (a55e778)
- Added: **events:** Silvester weiterer Städte (Iteration 7) (0a7471b)
- Added: **events:** Weihnachtsmärkte weiterer Städte + Advent-Regel (Iteration 6) (0e2fb00)
- Added: **events:** Event-Hub /event-weather + Cross-Links (Iteration 5) (13e7642)
- Added: **events:** Tour de France, F1 Silverstone/Monza, LA-2028-Olympia (Iteration 4) (23d6650)
- Added: **events:** Marathons Berlin/London/Paris/New York (Iteration 3) (b33bec6)
- Added: **events:** Batch A — Karneval, Wimbledon, Silvester, Christkindlesmarkt (Iteration 2) (6e550b1)
- Added: **events:** Freshness-Engine für Event-Wetter (Iteration 1) (235c5d9)
- Changed: **urls:** alte URL-Redirects entfernt (App unveröffentlicht) + 6 stale interne Alt-Links gefixt (5589cd2)
- Changed: **compare:** cmp.metaTitle/metaDesc nativ in 32 Sprachen (Compare-Hub-Meta) (23c370c)
- Fixed: **tests:** 5 vorbestehende Test-Fehler behoben (RE-Kontinent, forecast-nowcast, warnings-coords, climate-L2-Cache-Isolation) (d0d0d93)
- Changed: **urls:** 11 weitere App-View/Hub-URLs auf beschreibende weather-Pfade (IT-U4/U5) (624a9e1)
- Changed: **urls:** 8 App-View-URLs auf beschreibende Pfade (map→weather-map, outlook→16-day-forecast, longrange→long-range-forecast, travel→travel-weather, copilot→weather-copilot, pro→professional-weather, aviation→aviation-weather, history→weather-history) + 301-Redirects (f84afa3)
- Changed: **url:** /severe -\> /severe-weather (Pilot) mit 301-Redirect (URL-Umzug) (a1982c9)
- Changed: **titles:** beschreibendere SEO-Titel/H1 in 34 Sprachen (page.\*Title/Desc) (271bc30)
- Changed: ux/seo(nav): beschreibendere Menütexte in 34 Sprachen (nav.\* Labels) (f032a03)
- Changed: outlook.country\* Templates nativ in 32 Sprachen (per-Land-Outlook lokalisiert) (ea099ac)
- Changed: **app-views:** /outlook mehrsprachig (Hub + per-Land) + Tests; localizedViewMetadata titleFor/descFor (43f48a1)
- Changed: **app-views:** /pro mehrsprachig + Tests (localizedViewMetadata verallgemeinert) (b280afc)
- Changed: **app-views:** Mehrsprachigkeit-Rollout auf longrange/severe/aviation/travel/copilot/map (cb0128d)
- Changed: **app-views:** Mehrsprachigkeit-Pilot /hourly (lokalisierte SSR + reziprokes hreflang) (88fd19a)
- Changed: **beach/ski:** faqQ4 nativ in 32 Sprachen (beach/ski-locales regeneriert) (dfd33a6)
- Changed: **beach/ski:** 4. wertvolle FAQ (Timing/Bedingungen+Sicherheit) EN+DE (7ef5233)
- Changed: seo(map)+i18n: map 'echtes Radar?'-E-E-A-T-FAQ + DE-Fix; AQI-Hub 32-Sprachen-Lokalisierung (dad714c)
- Changed: **hubs:** countries/cities Kannibalisierung entschärft (d469d0b)
- Changed: **views:** Air-Quality-Hub, history-Intent, METAR/TAF-Definitionen, best-time Ad-Dichte (3ea8aea)
- Changed: native 32-Sprachen-Übersetzung der neuen Keys (Maps-Lese-Guide/FAQ, Footer-Layer, Pollen-Hub) (1410dd0)

## 2026-07-17 (pre-versioning) — 2026-07-17

- Changed: **views:** weather-records All-Time-Routing, severe Warnstufen-FAQ, Footer alle 5 Maps-Layer, climate-Tiefe (53f6c84)
- Changed: **views:** Maps-Tiefe+FAQ-Dedup, AQI/Pollen-Dataset-LD, Pollen-Hub, Home-OG-ImageObject, Outlook-Pro-Land-Metadata (5168657)
- Fixed: **shell:** App-Marke im Mobil-Header + Stadtname nicht mehr abgeschnitten + BrandMark ans Favicon (8319c06)
- Fixed: **icons:** App-/PWA-Icon (pwa-icon.svg) ans Tab-Favicon angeglichen (23dec2e)
- Added: **dashboard:** 'Bestes Wetter heute' zeigt jetzt fixe 7 Eintraege (19b61c0)
- Fixed: **dashboard:** 'Staedte in der Naehe' nicht mehr fast leer bei gleichmaessigem Wetter (7bf17be)
- Changed: **P1-fix:** air-quality/pollen Metadata-Probe zurueckgenommen (Divergenz-Risiko) (e52de69)
- Changed: **proxy+P4:** un-praefixierte Canonical/App-View-URLs fuer en/Googlebot mit 200 statt 307 (e2a177c)
- Changed: **P1:** Fallbacks vor Thin-Indexierung schuetzen (noindex bei Datenausfall) (61dfa49)
- Changed: **compare-hub:** fehlenden hreflang-Cluster ergaenzt (im Deep-Audit gefunden) (c8f29d9)
- Changed: **app-views:** sichtbare, lokalisierte Breadcrumbs auf allen App-Views (7d38c04)
- Fixed: **i18n:** Region-Hub-Breadcrumb/H1 nutzte englischen Laendernamen (11b50a3)
- Fixed: **i18n:** sichtbarer About-Text sagte in ALLEN Sprachen '30 languages' statt 34 (742b938)
- Tests: **i18n:** End-to-End-Aufloesung im FAQ-Coverage-Test (f8cd9d9)
- Changed: **i18n:** FAQ-Hubs + AQI/Pollen-Quellen nativ in alle 32 Restsprachen (12a431a)
- Changed: **polish:** Sprachzahl-Konstante, /pro-ViewExplore, history datasetLd, robots, legal (Rec 10) (72e4d65)
- Changed: **per-view:** AQI/Pollen H2+Quellen, Home softwareAppLd, News Links+OG (It5) (88b9463)
- Changed: **deep-tier:** weather-records Links+FAQ, outdoor OG-Eyebrow, /faq FreshnessNote (Rec 6) (4f3d667)
- Changed: **hubs:** FAQPage auf alle Index-Hubs (Rec 7) (eadf7a0)
- Changed: **app-views:** Freshness-Signale (Rec 8) (afbf950)
- Changed: **app-views:** x-default+en hreflang cluster für alle App-Views (Rec 5) (b34c79c)
- Fixed: **seo:** give /hourly its own H1 via PageHeading — not a duplicate in the shared ViewIntro (8dada31)
- Fixed: **seo:** generalize the upstream retry to snow + history fetchers too (58d7c0d)

## v1.9.25 — 2026-07-17

- Performance: **seo:** extend the shared-Redis climate L2 to getClimateBriefDirect too (5040520)

## v1.9.24 — 2026-07-17

- Performance: **api:** coordinate-keyed shared-Redis cache for client weather /api routes (v1.9.24 · P3) (6098c14)

## v1.9.23 — 2026-07-17

- Performance: **seo:** shared-Redis caching for climate briefs, country grids + static place lists (29918d6)

## v1.9.22 — 2026-07-17

- Performance: **seo:** cache country/activity ranking briefs in shared Redis (cc4f307)

## v1.9.21 — 2026-07-17

- Fixed: **seo:** country rankings show ALL cities, not just 2 — use gap-tolerant getBriefsSparse (03b6a20)

## v1.9.20 — 2026-07-17

- Fixed: **seo:** resolve the 4 P0 bugs from the deep SEO evaluation + refresh the report (71fb2cc)

## v1.9.19 — 2026-07-17

- Fixed: **seo:** history + best-time pages resolve Intl-vs-Java slug mismatches too (562814e)

## v1.9.18 — 2026-07-17

- Fixed: **seo:** country hub + breadcrumb no longer 404 on Intl-vs-Java slug mismatch (030f620)

## v1.9.17 — 2026-07-17

- Fixed: **seo:** never render a bare-title weather page — self-heal + robust resolution (d824740)

## v1.9.15 — 2026-07-17

- Fixed: **seo:** resolve curated travel destinations so AQI/pollen/weather pages never 404 (e578f77)

## v1.9.14 — 2026-07-16

- Fixed: **pollen:** retry the air-quality fetch + Java-cache it so pollen pages stop rendering empty (0f6f1a7)

## v1.9.13 — 2026-07-16

- Performance: **cache:** 3 latency-audit levers — Redis shared ISR cache, cache-warming cron, forecast-passthrough cache (689f88e)

## v1.9.12 — 2026-07-16

- Fixed: **city:** retry the MET Norway fallback so city weather pages never render empty (bd7efaf)

## v1.9.11 — 2026-07-16

- Fixed: **country:** raise the upstream query cap so ALL city temps load (not just ~35) (d06d3cc)

## v1.9.10 — 2026-07-16

- Fixed: **flags:** retry flag loads up to 4× + serve them cache-first in the SW (250390f)

## v1.9.9 — 2026-07-16

- Performance: **flags:** cache the bundled country-flag SVGs "forever" (immutable) (925714c)

## v1.9.8 — 2026-07-16

- Fixed: **countries:** stop the /countries grid baking empty + make the country query ~1400× faster (55fb63c)
- Added: **i18n:** groundwork for new locales — English fallback for inline strings (ce299dd)

## v1.9.7 — 2026-07-16

- Performance: **climate:** cache the ERA5 archive at the Java layer + parallelize the trend pull (4e44360)
- Added: **search:** micro-states complete — AD/MC/LI/SM/VA/Kosovo (ca2b4cc)

## v1.9.6 — 2026-07-16

- Fixed: **theme:** make the wind compass + dial instruments theme-aware for the light design (2e374ff)

## v1.9.5 — 2026-07-16

- Added: **forecast:** pin backend hourly/daily labels to the place's IANA zone (DST-correct) (f5e4629)

## v1.9.4 — 2026-07-16

- Added: **theme:** theme-aware accent palette so status/metric colours stay readable in light mode (a0572db)

## 2026-07-16 (pre-versioning) — 2026-07-16

- Fixed: **time:** use the place's authoritative IANA timezone for the live clock (DST-correct) (f2d77d3)
- Fixed: **theme:** make text readable in BOTH themes (dark: coupling, light-mode scrim + tokens) (508373e)
- Fixed: **best-time:** resilient climatology — no blank page when ERA5 is throttled (a3780c0)
- Performance: **seo:** stop materializing the ~4M compare-pair set on every /compare render + parallelize oktoberfest N+1 (a4cb508)
- Fixed: **seo:** bound pickForKey walk — infinite loop that 504'd the whole site (fc12421)

## 2026-07-15 (pre-versioning) — 2026-07-15

- Performance: **best-time:** memoize hot per-render place reads to cut dynamic warm latency (9092d43)
- Maintenance: **ops:** cache-warming script + save the production latency audit (d52f38a)
- Performance: **weather:** fetch forecast in parallel with the place-pool DB queries (0864330)
- Performance: **best-time:** stream heavy climatology behind Suspense for fast TTFB (7b14f63)
- Performance: **ssr:** bound upstream weather fetches — timeout + concurrency + circuit breaker (83a52ab)
- Added: **seo/data:** Java api as the sole mandatory data tier — remove node-postgres from web (223c61f)
- Added: **mobile/i18n:** fill 122 app-chrome keys × 27 locales + lt register, fa digits (36ce365)
- Fixed: **web/i18n:** translate copilot swim replies (27 langs) + native single-string fixes (7d608ec)
- Maintenance: **release:** bump versions for the app-state Java migration (Iter D) (c91d815)
- Added: **seo-store:** Java persistence for the GSC/AdSense history store (Iter D) (e80363d)
- Added: **appstate:** route Next.js app-state + map through Java (Java-primary, pg fallback) (7cb7a64)
- Maintenance: **release:** bump versions for the SEO→Java data-tier migration (63eb4a0)
- Tests: **seo:** complete sitemap-source db/seo mock (compare-pairs deps) (172a071)
- Changed: **seo:** revert force-dynamic build workaround — pages back to SSG/ISR (0f7518c)
- Added: **seo:** remove the ~2.3 GB in-memory world-places set — fully Java-primary (93a3c6e)
- Changed: **seo:** migrate cities/countries/search off in-memory + restore ISR config (940142f)
- Changed: **seo:** migrate sitemap-source + resolve-city-server off in-memory locations (28a45ce)
- Changed: **seo:** migrate the core weather pages off in-memory locations (b9f4f34)
- Changed: **seo:** migrate airport/event-weather/news/compare pages off in-memory (99137dc)
- Changed: **seo:** migrate city-leaf pages (aq/pollen/faq/outdoor/history/climate) off in-memory (281725f)
- Changed: **seo:** migrate country-hub pages off in-memory locations (202eae1)
- Changed: **seo:** BestTimeView → async Java-primary resolution (5743ea5)
- Changed: **seo:** CitySuggestions → async db/seo + add looseCitySlug facade fn (115227c)
- Added: **ext:** Java /ext/data passthrough for IP-geo + national warning feeds (65e959a)
- Changed: **seo:** RegionHub + NearbyCityLink → async Java-primary db/seo (e9f3a21)
- Changed: **seo:** migrate explore + city/country SEO components off the in-memory set (df3714e)
- Changed: **seo:** repoint pure-only callers to dataset-free place-format (9a0f713)
- Added: **seo:** complete Java-primary db/seo facade + dataset-free place-format (5a0c381)
- Added: **seo:** Java-primary data tier — /api/v1/places + external-API routing (6c76660)

## v1.9.3 — 2026-07-15

- Fixed: **hourly:** show the visitor's own city, not the London example, once located (145ee22)

## v1.9.2 — 2026-07-15

- Fixed: **seo:** pollen coverage by coordinate + sitemap runtime robustness (2ca04f1)

## 2026-07-14 (pre-versioning) — 2026-07-14

- Fixed: **build:** getBriefsDirect/getBriefsSparse im Constrained-Build gaten (f4e2d47)
- Fixed: **build:** OG-/Icon-Bild-Routen force-dynamic (satori-Build-Hang) (6c0321f)
- Fixed: **build:** explore-Ranking im Constrained-Build via mockRank (kein Live-Fetch) (3c316d7)
- Performance: **seo:** topCitiesOf-Länderindex + Build-/Typ-/Timeout-Fixes (0aa3192)
- Docs: **web/seo:** visuelle Gesamtbewertung nach 10 SEO-Iterationen (b84c29f)
- Fixed: **web/sec:** push/send Bearer-Vergleich in konstanter Zeit (69ea59f)
- Fixed: **sec/db:** kein Default-DB-Passwort in Prod + TLS-Cert-Pruefung an (489937e)

## v1.7.42 — 2026-07-14

- Added: **web/seo:** SERP-Hygiene, LD-Audit, Provenienz, CWV-Segmentierung, data-nosnippet — 48 Tests (37e82e1)

## v1.7.41 — 2026-07-14

- Added: **web/seo:** wahrheitsgemaesses Sitemap-lastmod + kontextabhaengige Discovery-Links, 15 Tests (fb38d75)

## v1.7.40 — 2026-07-14

- Added: **web/ssr:** SSR-Fallbacks fuer App-Views + barrierefreie Chart/Karten-Tabellen, 10 Tests (7647029)

## v1.7.39 — 2026-07-14

- Added: **web/seo:** hreflang-/Canonical-Graph-Validator, 17 Tests (48678e8)

## v1.7.38 — 2026-07-14

- Added: **web/seo:** Index-Lifecycle-Zustandsmodell mit Hysterese, 16 Tests (d298738)

## v1.7.37 — 2026-07-14

- Added: **web/seo:** dynamischer Index Value Score + Tiers A/B/C/D, 11 Tests (97fa52d)

## v1.7.36 — 2026-07-14

- Added: **web/consensus:** Modellvergleich + transparente Prognosekonfidenz, 13 neue Tests (2bbeba9)

## v1.7.35 — 2026-07-14

- Added: **web/insights:** datengetriebene Wetter-Insight-Engine + SSR-Sektion, 14 Tests (0a6e11c)

## v1.7.34 — 2026-07-14

- Added: **web/seo:** Query-Intent-Ownership-Registry — Anti-Kannibalisierung, 17 Tests (5d4c635)

## v1.7.33 — 2026-07-14

- Tests: **web/db:** Push-Subscription-Store fail-soft — 8 Tests (cc176e4)

## v1.7.32 — 2026-07-14

- Tests: **web/db:** Map-Places-Selektion — 5 Tests (a68c27c)

## v1.7.31 — 2026-07-14

- Tests: **web/db:** place-feedback Store — 5 Tests (9d32f8a)

## v1.7.30 — 2026-07-14

- Tests: **web:** api-stats Akkumulation + Flush-Recovery — 7 Tests (c093b68)

## v1.7.29 — 2026-07-14

- Tests: **web/seo:** Hub-Locale-Praedikate — 16 Tests (6ec31e5)

## v1.7.28 — 2026-07-14

- Tests: **web:** flugwetter-fields Query + Level-Abdeckung — 4 Tests (eafe1bb)

## v1.7.27 — 2026-07-13

- Tests: **web:** longrange-fields Query-Builder — 4 Tests (847e764)

## v1.7.26 — 2026-07-13

- Fixed: **web:** severe-fields Test-Token-Regex erlaubt Drucklevel-Felder (21fda40)

## v1.7.25 — 2026-07-13

- Tests: **web:** severe-fields Query-Builder — 2 Tests (9a57c9c)

## v1.7.24 — 2026-07-13

- Tests: **web:** climate-fields Query-Builder — 4 Tests (dce924b)

## v1.7.23 — 2026-07-13

- Tests: **web/warnings:** Warn-Dispatch Routing + Fallback + Merge — 10 Tests (d519bac)

## v1.7.22 — 2026-07-13

- Tests: **web/seo:** /best-time-to-visit-Hub Metadata + JSON-LD — 3 Tests (d4299cc)

## v1.7.21 — 2026-07-13

- Tests: **web/seo:** /ski-Hub Metadata + JSON-LD — 3 Tests (440b973)

## v1.7.20 — 2026-07-13

- Tests: **web/seo:** /beach-Hub Metadata + JSON-LD — 7 Tests (23e85c2)

## v1.7.19 — 2026-07-13

- Tests: **web/seo:** faqx Platzhalter-Substitution — 5 Tests (1a4a5e3)

## v1.7.18 — 2026-07-13

- Tests: **web/seo:** AQI/Pollen-Page-Labels — 5 Tests (002c4d5)

## v1.7.17 — 2026-07-13

- Tests: **web/seo:** viewMetadata-Builder — 3 Tests (721fb19)

## v1.7.16 — 2026-07-13

- Tests: **web/db:** DB-Env-Parser — 8 Tests (b4f0495)

## v1.7.15 — 2026-07-13

- Tests: **web/seo:** continentAccent Präzedenz-Mapping — 4 Tests (40a4a72)

## v1.7.14 — 2026-07-13

- Changed: test+fix(web/warnings): finalize mutierte Eingabe — 11 Tests (8a239fc)

## v1.7.13 — 2026-07-13

- Changed: test+fix(web/seo): countryName warf bei malformed Code — 8 Tests (de05bba)

## v1.7.12 — 2026-07-13

- Tests: **web/warnings:** Warn-Feed HTTP-Cache — 10 Tests (8656571)

## v1.7.11 — 2026-07-13

- Tests: **web/seo:** City-FAQ-Generator — 10 Tests (594fa7b)

## v1.7.10 — 2026-07-13

- Tests: **web/seo:** noindex-Gate seoRobots festgenagelt — 6 Tests (940966e)

## v1.7.9 — 2026-07-13

- Tests: **web:** Web-Push base64url-Dekodierung — 7 Tests (832723a)

## v1.7.8 — 2026-07-13

- Tests: **web:** oktoberfest-server Aggregation + never-throws — 12 Tests (cae7a2f)

## v1.7.7 — 2026-07-13

- Tests: **web:** climate-server Cache + Retry-Backoff — 11 Tests (85c4d5e)

## v1.7.6 — 2026-07-13

- Tests: **web:** pagePlaceStore external store — 6 Tests (484e22a)

## v1.7.5 — 2026-07-13

- Maintenance: **web:** Version-Bump auf v1.7.5 (Map-Client-Tests) (a302b97)
- Tests: **web:** Map-Client-Fetcher — 8 Tests (fetch gemockt) (612976a)

## v1.7.4 — 2026-07-13

- Tests: **web:** Integrität der generierten City-Pools — 10 Tests (2bcf6ad)

## v1.7.3 — 2026-07-13

- Tests: **web:** Pro-Forecast-Feldlisten + Query-Fragment — 5 Tests (81d6b5b)

## v1.7.2 — 2026-07-13

- Tests: **web/e2e:** Playwright-Smoke für SSR-Explore-Sektionen (5d183d6)

## v1.7.1 — 2026-07-13

- Changed: test+harden(web/ads): adblock — 11 Tests, {brand}-Leck vorgebeugt (fb8dd22)

## v1.7.0 — 2026-07-13

- Tests: **web/seo:** Sitemap-Chunk-Mathematik + hreflang-Routing — 14 Tests (d183355)

## v1.6.99 — 2026-07-13

- Tests: **web/db:** Postgres-Resolver-Logik gemockt — 18 Tests (db5cf8e)

## v1.6.98 — 2026-07-13

- Changed: test+fix(web/seo): curatedSlug-Transliteration + nearbyDestinations-Clamp (e82a581)

## v1.6.97 — 2026-07-13

- Tests: **web/seo:** Oktoberfest-Datumslogik — Regressionsnetz, 6 Tests (0e33986)

## v1.6.96 — 2026-07-13

- Tests: **web/ads:** Consent-Mode-v2-Bridge — GDPR-Invarianten (jsdom), 8 Tests (85f0fa0)

## v1.6.95 — 2026-07-13

- Changed: test+fix(web/seo): pollenRank(NaN) zeigte Maximalrisiko statt "keine Daten" (0b3652a)

## v1.6.94 — 2026-07-13

- Tests: **web/ads:** fail-closed Ad-Gate abgesichert — Env-Matrix, 7 Tests (3c34980)

## v1.6.93 — 2026-07-13

- Tests: **web/seo:** a11y-Regressionsnetz (axe) für Explore-Sektionen (dbd1603)

## v1.6.92 — 2026-07-13

- Changed: test+fix(web): spreadPool erzeugte Duplikate bei n\>len — Fuzz-Test fand es (19b52d8)

## v1.6.91 — 2026-07-13

- Changed: test+fix(web): Nearby isDistrict flaggte Datum-Städte falsch (596bc15)

## v1.6.90 — 2026-07-13

- Changed: test+harden(web): Auth-Gate stats-auth — 9 Tests, 1 Schwäche + Härtung (e8281f9)

## v1.6.89 — 2026-07-13

- Changed: test+harden(web/seo): Verifizierungs-Token trimmen + testbar (08fdd1d)

## v1.6.88 — 2026-07-13

- Changed: test+fix(web/seo): OG-Eyebrow für Airport/FAQ tatsächlich anzeigen (755122e)

## v1.6.87 — 2026-07-13

- Changed: test+refactor(web/seo): Link-Inventar in testbares Modul + 12 Tests (b08c439)

## 2026-07-13 (pre-versioning) — 2026-07-13

- Tests: **web/seo:** IndexNow-Test-Fetch-Mocks sauber typisiert (kein any) (ef492d4)

## v1.6.86 — 2026-07-13

- Changed: test+fix(web/seo): IndexNow-Tests decken 2 Schwächen auf — behoben (83b91b7)

## v1.6.85 — 2026-07-13

- Docs: **seo:** Report final — alle 6 Gruppen sehr gut, Empfehlungen abgehakt (8de259a)
- Added: **web/seo:** Helpful-Content-Guard + Staged-Release-Runbook (bb49606)

## v1.6.84 — 2026-07-13

- Performance: **web:** Resource-Hints für Ad-/Analytics-Origins (6a551d0)

## v1.6.83 — 2026-07-13

- Added: **web/seo:** Off-Page-Enabler — GSC/Bing-Verifizierung + IndexNow (ce9ad38)

## v1.6.82 — 2026-07-13

- Added: **web/seo:** Trust/Legal aufgewertet — interne Links + ContactPage-LD (913698e)

## v1.6.81 — 2026-07-13

- Docs: **seo:** visuelle Bewertung nach Iteration 1-3 gesamtaktualisiert (933fdfc)
- Added: **web/seo:** OG-Karten für Airport- & FAQ-Seiten (886ea58)

## v1.6.80 — 2026-07-13

- Docs: **seo:** Bewertung aktualisiert — Homepage & App-Views auf sehr gut (f2558ed)
- Added: **web/seo:** App-Views crawlbar vertieft — ViewExplore-Linksektion (778e140)

## v1.6.79 — 2026-07-13

- Added: **web/seo:** Homepage crawlbar — SSR-Explore-Sektion + Meta/JSON-LD (4146f0d)

## v1.6.78 — 2026-07-12

- Fixed: **web/seo:** Muttersprachler-Review der nicht-lateinischen App-View-Locales (e3ef402)

## v1.6.77 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Persisch – ALLE 34 Locales komplett (e41aac2)

## v1.6.76 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Arabisch (054cecb)

## v1.6.75 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Koreanisch (ee00b87)

## v1.6.74 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Chinesisch (e93d193)

## v1.6.73 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Japanisch (bd3662f)

## v1.6.72 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Vietnamesisch (c5de07d)

## v1.6.71 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Türkisch (872f58b)

## v1.6.70 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Isländisch (9ce6749)

## v1.6.69 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Katalanisch (e29f9ac)

## v1.6.68 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Litauisch (18e88c0)

## v1.6.67 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Lettisch (da69850)

## v1.6.66 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Estnisch (9811430)

## v1.6.65 — 2026-07-12

- Maintenance: **web:** .next-Cache vor jedem dev/build automatisch löschen (c12afee)

## v1.6.64 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Slowenisch (55036cf)

## v1.6.63 — 2026-07-12

- Added: **web/seo:** Oktoberfest – Orte-Liste (Bayern-Städte, Seen, Nachbarregionen) (2874e66)

## v1.6.62 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Kroatisch (f0cd959)

## v1.6.61 — 2026-07-12

- Added: **web/seo:** Oktoberfest-Tageskarten moderner (getönter Icon-Chip, Hover, größere Temp) (2df46a8)

## v1.6.60 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Bulgarisch (f74f4d6)

## v1.6.59 — 2026-07-12

- Fixed: **web/seo:** Oktoberfest-Hero – Brezn neben Bier, Fahne aufs Zelt, Höhe gedeckelt (697e99f)

## v1.6.58 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Ungarisch (4976b97)

## v1.6.57 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Finnisch (76f17d2)

## v1.6.56 — 2026-07-12

- Added: **web/i18n:** ICU-Plurals in t()-Schicht + Oktoberfest-Countdown darauf umgestellt (f6fc402)

## v1.6.55 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Norwegisch (2e22e2f)

## v1.6.54 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Dänisch (d43dbaf)

## v1.6.53 — 2026-07-12

- Added: **web/seo:** Oktoberfest – aufklappbares Tages-Detail (Böen/Sonne + Stunden bei Live) (cce6838)

## v1.6.52 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Tschechisch (e6d116d)

## v1.6.51 — 2026-07-12

- Added: **web/seo:** Oktoberfest – datengetriebene Packliste (efe61ee)

## v1.6.50 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Slowakisch (2482e50)

## v1.6.49 — 2026-07-12

- Added: **web/seo:** Oktoberfest – fest-spezifisches OG-Bild (bayrische Social-Card) (1a632b6)

## v1.6.48 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Griechisch (f95a1a9)

## v1.6.47 — 2026-07-12

- Added: **web/seo:** Oktoberfest – "Gut zu wissen"-Karte (Anstich, Zeltzeiten, Maß, Eintritt) (b7df18b)

## v1.6.46 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Schwedisch (9729f8e)

## v1.6.45 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Rumänisch (487e836)

## v1.6.44 — 2026-07-12

- Added: **web/seo:** Oktoberfest – "Bester Tag"-Empfehlung im Tages-Raster (122c22b)

## v1.6.43 — 2026-07-12

- Added: **web/seo:** Oktoberfest – Wochenende-vs-Werktag-Wettervergleich (592eb9a)

## v1.6.42 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Ukrainisch (0f84d78)

## v1.6.41 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Russisch (e28aad3)

## v1.6.40 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Finnougrisch/Baltisch/Griechisch/Türkisch (b795c4d)

## v1.6.39 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Polnisch (05c6c01)

## v1.6.38 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Germanisch/Nordisch (8284568)

## v1.6.37 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Niederländisch (53b0c1a)

## v1.6.36 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review CJK + Vietnamesisch (3e4a88a)

## v1.6.35 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Romanisch (Numerus-Bruch + rum. „de") (62e7443)

## v1.6.34 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Portugiesisch (cdb77d8)

## v1.6.33 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Slawisch (Zahl-Nomen-Kongruenz bei {area}=42) (980fbe6)

## v1.6.32 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Italienisch (9b09c71)

## v1.6.31 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Arabisch (Zahl-Nomen-Kongruenz / Tamyiz) (137ce0e)

## v1.6.30 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Spanisch (454edd4)

## v1.6.29 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Lokalisierungs-Infra + Französisch (01b1604)

## v1.6.28 — 2026-07-12

- Added: **web/seo:** BreadcrumbList-LD auch für /pro (Konsistenz mit App-Views) (94580f8)

## v1.6.27 — 2026-07-12

- Added: **web/seo:** BreadcrumbList-LD für alle App-Views (c91001f)

## v1.6.26 — 2026-07-12

- Added: **web/seo:** OG-Bilder für Aktivitäts- + Karten-Layer-Seiten (47cbea2)

## v1.6.25 — 2026-07-12

- Added: **web/seo:** /hourly in die Sitemap aufgenommen (0dfa3bd)

## v1.6.24 — 2026-07-12

- Added: **web/seo:** /map /hourly /outlook /copilot gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG) (cc4a44e)

## v1.6.23 — 2026-07-12

- Added: **web/seo:** /climate /history /longrange /severe /travel gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG) (cbbe6df)

## v1.6.22 — 2026-07-12

- Added: **web/seo:** App-View-SEO-Infra + /aviation gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG-Card) (0ecf500)

## v1.6.21 — 2026-07-12

- Added: **web/seo:** Oktoberfest – wärmster & nassester Tag im Raster hervorgehoben (41a1cea)

## v1.6.20 — 2026-07-12

- Added: **web/seo:** Oktoberfest – animierte Temperatur- & Regen-Trendgrafik über alle Fest-Tage (fb2c900)

## v1.6.19 — 2026-07-12

- Added: **web/seo:** /pro SEO-Härtung – SSR-FAQ + FAQPage/WebApplication-LD, OG-Card, crawlbarer Intro (057f752)

## v1.6.18 — 2026-07-12

- Added: **web/seo:** Oktoberfest – dedizierte, datenreiche Ansicht mit Tageswetter aller Wiesn-Tage (4708530)

## v1.6.16 — 2026-07-12

- Added: **web/seo:** 14-Tage-Variante zeigt exakt 14 Tage (Konsistenz) (7c22fe3)

## v1.6.15 — 2026-07-12

- Added: **web/seo:** Varianten-Inhalte – Morgen Wind/Gefühlt, Wochenend-Vergleich, Stunden-Tabelle (d2dda5a)

## v1.6.14 — 2026-07-12

- Added: **web/seo:** 14-Tage – einzigartiges, datengetriebenes Trend-Narrativ (75af393)

## v1.6.13 — 2026-07-12

- Added: **web/seo:** Varianten – hreflang-Fix + Geo-LD + variantenspezifische OG-Cards (79440cb)

## v1.6.12 — 2026-07-11

- Fixed: **web/config:** fehlendes experimental:{ wiederhergestellt + Turbopack/kein CPU-Cap (978107e)

## v1.6.11 — 2026-07-11

- Added: **web/seo:** variantenspezifische FAQ + FAQPage-JSON-LD je Zeitfenster (2e41f9d)

## v1.6.10 — 2026-07-11

- Added: **web/seo:** Stündlich-Ansicht – "nächste Regenpause"-Hinweis (8b9d093)

## v1.6.9 — 2026-07-11

- Added: **web/seo:** 14-Tage-Ansicht – Wind-Drift + Sonnenauf/-untergang-Drift (4cc2d2e)

## v1.6.8 — 2026-07-11

- Fixed: **web/seo:** Varianten-Diagramme über Client-Wrapper (500 behoben) + CPU-Cap lokal aufheben (97c7826)

## v1.6.7 — 2026-07-11

- Added: **web/seo:** praktische Diagramme je Prognose-Variante (ec879f4)

## v1.6.6 — 2026-07-11

- Added: **web/seo:** Prognose-Varianten entkoppeln – dedizierter Body je Fenster (31be751)

## v1.6.5 — 2026-07-11

- Added: **web/copilot:** Temperatur-Kurve mit Titel (Legende) + Hover-Tooltip (a4ae372)
- Added: **search:** German city districts searchable (GeoNames PPLX) (dbbf1e9)

## v1.6.4 — 2026-07-11

- Added: **web/dashboard:** 48h-Temperaturkarte mit Tagesabschnitts-Min/Max + Titel (f70d405)

## v1.6.3 — 2026-07-11

- Fixed: **web/ui:** Scroll-Kategorien mit weicher Rand-Ausblendung statt hartem Abschnitt (fa84157)

## v1.6.2 — 2026-07-11

- Added: **web/travel:** Reisekategorien in einer scrollbaren Zeile, kein Mehr/Weniger (1b6b980)

## v1.6.1 — 2026-07-11

- Added: **web/pro:** 48h-Temperaturkarte mit Tagesabschnitts-Min/Max + Titel (d6aca3c)

## v1.6.0 — 2026-07-11

- Added: **web/pro:** Profi-FAQ nativ in allen 35 Sprachen + Paritaetstest (ea16090)

## v1.5.99 — 2026-07-11

- Added: **web/pro:** Profi-FAQ – 11 weitere Sprachen (e4869e6)

## v1.5.98 — 2026-07-11

- Added: **web/pro:** fachliche FAQ unten im Profi-Board (Fundament + 8 Sprachen) (3bf9350)

## v1.5.97 — 2026-07-11

- Added: **web/pro:** zwei Rechteck-Anzeigen fuellen die freien Grid-Zellen (cfc2229)

## v1.5.96 — 2026-07-11

- Added: **web/pro:** Profi-Board in thematische Sektionen gliedern (2cb5f73)

## v1.5.95 — 2026-07-11

- Added: **web/pro:** Garten-Karte Feinschliff – Chips umbrechen, Frost kompakt (12dbcc2)

## v1.5.94 — 2026-07-11

- Added: **web/pro:** Garten-Karte im Profi-Board + i18n (35 Locales) (13f6e48)

## v1.5.93 — 2026-07-11

- Added: **web/pro:** Garten-Entscheidungshilfe – Datenschicht (Boden + Verdicts) (520c840)

## v1.5.92 — 2026-07-11

- Added: **web/ads:** Native In-Article-Anzeige auf bisher werbefreien SEO-Seiten (1bbaffc)

## v1.5.91 — 2026-07-11

- Added: **web/sitemap:** Guard warnt bei Chunks nahe Googles 50-MB/50k-Limit (1fcba25)

## v1.5.90 — 2026-07-11

- Added: **web/sitemap:** Travel-Verticals mit hreflang-Alternates + SEO-Index-Analyse (d34e8b0)

## v1.5.89 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 631 → 685 Orte, 146 Länder (b93331b)

## v1.5.88 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 563 → 631 Orte, 135 Länder (af668a0)

## v1.5.87 — 2026-07-11

- Added: **web/beach:** Strand-Liste weiter vertieft — 418 → 563 Orte, 127 Länder (b5e47a4)

## v1.5.86 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 248 → 418 Orte, 104 Länder (8f39425)

## v1.5.85 — 2026-07-11

- Changed: **web/ui:** Export-Button des Stunden-Tabellen-Menüs lokalisiert (65e4199)

## v1.5.84 — 2026-07-11

- Changed: a11y+i18n(web/seo): SVG-Diagramm-aria-labels lokalisiert (3bca18f)

## v1.5.83 — 2026-07-11

- Changed: **web/seo:** Not-Found-Seitentitel der Vertical-Views lokalisiert (6469b78)

## v1.5.82 — 2026-07-11

- Added: **web/best-time:** Hub client-lokalisiert + modernisiert (2a58a94)

## v1.5.81 — 2026-07-11

- Changed: i18n+ui(web/seo): CityWeather-Varianten-Karte — „rain"/„wind" → sprachneutrale Icons (73455b0)

## v1.5.80 — 2026-07-11

- Added: **web/beach:** Beach-Hub an das robuste /ski-Muster angeglichen (ceb714c)

## v1.5.79 — 2026-07-11

- Added: **web/ski:** animierter Alpen-Hero für den Ski-Hub (e643f08)

## v1.5.78 — 2026-07-11

- Added: **web/ski:** Ski-Hub visuell modernisiert — Kontinent-Akzente, Badges, Grid (1d48af1)

## v1.5.77 — 2026-07-11

- Added: **web/ski:** Ski-Hub client-lokalisiert — Überschriften, Länder- & Stationsnamen (61a8dc1)

## v1.5.76 — 2026-07-11

- Added: **web/beach:** Hub lokalisiert + weltweite Strand-Liste erweitert (42ce248)

## v1.5.75 — 2026-07-11

- Fixed: **web/beach:** SeaTide-Tooltip normalisiert -0.0 m → 0.0 m (c881737)

## v1.5.74 — 2026-07-11

- Added: **web/cities:** Städte-Verzeichnis — visuelles Redesign nach UX-Feedback (9fa3204)

## v1.5.73 — 2026-07-10

- Changed: **web/hub:** fr dir.faqTitle „FAQ" → „Questions fréquentes" (f59f957)

## v1.5.72 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Griech./Türk./Ung./RTL/CJK (4d8282a)

## v1.5.71 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Slawische/Baltische Welle (efbd051)

## v1.5.70 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Germanische/Nordische Welle (31c442c)

## v1.5.69 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Romanische Welle (67e3cc3)

## v1.5.68 — 2026-07-10

- Added: **web/seo:** Städte-Verzeichnis /cities — indexierbarer City-Hub (f1741f2)

## v1.5.67 — 2026-07-10

- Added: **web/seo:** /compare-Hub — reicher, indexierbarer Vergleichs-Hub (c36840c)

## v1.5.66 — 2026-07-10

- Added: **web/pwa:** Raster-PNG-Icons 192/512 fürs Manifest (5c1bad9)

## v1.5.65 — 2026-07-10

- Added: **web/a11y+seo:** geteilte \<Breadcrumb\>-Komponente mit ol/li-Semantik (9153f48)

## v1.5.64 — 2026-07-10

- Added: **web/seo:** Footer verlinkt die 3 Index-Hubs + ski-Title entredundanziert (64918a7)

## v1.5.63 — 2026-07-10

- Added: **web/seo:** Leaf-Seiten verlinken die neuen Hubs im Breadcrumb (53ccbe0)

## v1.5.62 — 2026-07-10

- Added: **web/seo:** Index-Hubs /ski + /best-time-to-visit in 34 Sprachen (434a87d)

## v1.5.61 — 2026-07-10

- Added: **web/seo:** Strand-Index-Hub /beach — crawlbares Verzeichnis in 34 Sprachen (32a0884)

## v1.5.60 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten auf lokalisierten aqi/pollen/country/best-weather (4770b5b)

## v1.5.59 — 2026-07-10

- Added: **web/seo:** Klima-Intro-Prosa-Pool von 4 auf 36 Varianten erweitert (9b0770c)

## v1.5.58 — 2026-07-10

- Fixed: **web/seo:** Forecast-Varianten nur ab 50k Einwohner indexieren (Audit-HIGH) (db37fcd)

## v1.5.57 — 2026-07-10

- Fixed: **web/seo:** weather-records ItemList nutzt City-Slug statt Rohnamen (e9a8e3f)

## v1.5.56 — 2026-07-10

- Fixed: **web/pwa:** theme-color je Farbschema (hell/dunkel) statt nur dunkel (f501764)

## v1.5.55 — 2026-07-10

- Added: **web/seo:** Speakable + primaryImageOfPage auf beach/ski/best-time (3adf5c1)

## v1.5.54 — 2026-07-10

- Fixed: **web/seo:** zu lange Title-Tags gekürzt (airport, weather-records) (0b4f52f)

## v1.5.53 — 2026-07-10

- Added: **web/seo:** ItemList mit numberOfItems + itemListOrder auf Ranking-Seiten (82b3e1e)

## v1.5.52 — 2026-07-10

- Added: **web/seo:** Dataset-Schema für Klima-Normalen + Wetter-Rekorde (433be9a)

## v1.5.51 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten für aqi/pollen/country/best-weather/records/event/compare (475af6e)

## v1.5.50 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten für beach/ski/best-time (2a4bd99)

## v1.5.49 — 2026-07-10

- Fixed: **web/a11y+seo:** Breadcrumb-aria-label auf lokalisierten Seiten übersetzt (872b25e)

## v1.5.48 — 2026-07-10

- Fixed: **web/seo:** Beste-Reisezeit-Link auf allen Sprachen der Städteseite (3b3fe9b)

## v1.5.47 — 2026-07-10

- Added: **web/seo:** Organization-Graph — contactPoint, Logo-Maße, konfigurierbares sameAs (1b9224a)

## v1.5.46 — 2026-07-10

- Fixed: **web/seo:** Startseite bekommt hreflang-Cluster + crawlbares H1 (afdf435)

## v1.5.45 — 2026-07-10

- Fixed: **web/seo:** hreflang-Cluster für beach/ski/best-time/activity korrekt (Audit-Bug #2) (67b2266)

## v1.5.44 — 2026-07-10

- Added: **web/seo:** Wetterkarten-Seiten (/maps/\*) in allen 34 Sprachen nativ lokalisiert (ddf6864)

## v1.5.43 — 2026-07-10

- Added: **web:** Sonnen-Karte — echte Sonne, modellierte Wolken, Countdown bis Sonnenuntergang (a47be10)

## v1.5.42 — 2026-07-10

- Fixed: **web:** Metrik-Karten schneiden Einheiten nicht mehr ab (Wind/Druck/Sicht) (7306240)

## v1.5.41 — 2026-07-10

- Fixed: **web:** 15-Tage-Vorhersage schneidet nichts mehr ab bei allen Fenstergrößen (db259b5)

## v1.5.40 — 2026-07-10

- Added: **web/seo:** Beliebte-Reiseziele-Übersetzung (34 Spr.) + Footer-Rotation erweitert (aea0405)

## v1.5.39 — 2026-07-10

- Added: **web/seo:** Best-Time — 'Beliebte Reiseziele weltweit' (shuffelnd) + Mid-Ads (aec8bb3)

## v1.5.38 — 2026-07-10

- Added: **web/seo:** Best-Time Verdict-Karte veredelt (v1.5.38, Iter. 2) (7ce92b2)

## v1.5.37 — 2026-07-10

- Added: **web/seo:** Best-Time Komfort-Wert als animierter Ring-Dial (v1.5.37, Iter. 1) (3605a0b)

## v1.5.36 — 2026-07-10

- Fixed: **web/seo:** Best-Time-Vorschläge = bedeutende Städte des Landes statt Weiler (4fccb43)

## v1.5.35 — 2026-07-10

- Added: **web/seo:** NearbyCityLink in allen 34 Sprachen (4f2b84d)

## v1.5.34 — 2026-07-10

- Fixed: **web/seo:** Beach + Ski — Ortsname/Land + NearbyCityLink lokalisiert (26e93c0)

## v1.5.33 — 2026-07-10

- Fixed: **web/seo:** Best-Time — Ortsname + NearbyCityLink lokalisiert (3bd9dd1)

## v1.5.32 — 2026-07-10

- Fixed: **web/seo:** Best-Time Regen-Chart in eigene volle Zeile + Ad im alten Platz (d421ec6)

## v1.5.31 — 2026-07-10

- Fixed: **web/i18n:** weitere fa/ar Ziffern-Leaks in SEO-Labels normalisiert (ac6a013)

## v1.5.30 — 2026-07-10

- Fixed: **web/i18n:** persische Ziffern in fa auf westlich normalisiert (a4acd0f)

## v1.5.29 — 2026-07-10

- Maintenance: **web/i18n:** automatisiertes Übersetzungs-Review-Tool + App-weiter Scan (74cbc5f)

## v1.5.28 — 2026-07-10

- Added: **web/seo:** Ski komplett in allen 34 Sprachen (Baltic ergänzt) (223c7a3)

## v1.5.27 — 2026-07-10

- Added: **web/seo:** Ski in 27 Sprachen + Übersetzungs-Review-Tool (de65ced)

## v1.5.26 — 2026-07-10

- Added: **web/seo:** Strand in 32 Sprachen + Ski lokalisierbar + Deutsch (9eb8d32)

## v1.5.25 — 2026-07-10

- Added: **web/seo:** Strandwetter-Seite lokalisierbar + Deutsch (1c902a3)

## v1.5.24 — 2026-07-10

- Added: **web/seo:** Best-Time in 32 weiteren Sprachen (alle SEO-Sprachen nativ) (df0f9ec)

## v1.5.23 — 2026-07-10

- Added: **web/seo:** Best-Time lokalisierbar + Deutsch (c3e270e)

## v1.5.22 — 2026-07-10

- Added: **web/seo:** Best-Time — Namensgleichheit in Route + Tooltips + Städtevorschläge (b2d0120)

## v1.5.21 — 2026-07-10

- Added: **web/seo:** Tooltips + Nachbar-Ziele auf Beach/Ski (107f450)

## v1.5.20 — 2026-07-10

- Added: **web/seo:** Ski — Lawinenwarnstufe + Höhen-/Bergprofil (92fdbbf)

## v1.5.19 — 2026-07-10

- Added: **web/seo:** stündliche Meerestemperatur- & Gezeiten-Kurve am Strand (c9b0efc)

## v1.5.18 — 2026-07-09

- Added: **web/seo:** Best-Time für Urlaubsinseln/-regionen (Bali, Mallorca, …) (7d178b8)

## v1.5.17 — 2026-07-09

- Added: **web/seo:** Ski-Seite modernisiert — Alpen-Szene + mehr Daten (072a83b)

## v1.5.16 — 2026-07-09

- Added: **web/seo:** Strandwetter-Seite mit animierter Strand-Szene + tiefe Daten (2547fb6)

## v1.5.15 — 2026-07-09

- Added: **web/seo:** Beste-Reisezeit-Seite mit echten Daten + tiefer Analyse (8400e42)

## v1.5.14 — 2026-07-09

- Added: **web/seo:** Aktivitäts-Icons & Identität für Best-Weather-Rankings (03b73a3)

## v1.5.13 — 2026-07-09

- Tests: **web:** Flag-Renderer + Flaggen-Bündel abdecken (a35a25e)

## v1.5.12 — 2026-07-09

- Docs: **web:** Changelog neu generiert (7622eeb)
- Fixed: **web:** Länderflaggen lokal bündeln → alle Flaggen sofort beim Öffnen, kein Kürzel-Fallback (fd6f8df)

## v1.5.11 — 2026-07-09

- Docs: **web:** Changelog neu generiert (79aff1d)
- Added: **web/seo:** FAQ professionell & distinkt — Messwert-, Guidance- & Erklär-Antwort, 34 Sprachen (c6ae864)

## v1.5.10 — 2026-07-09

- Added: **web/seo:** AQI-Trend mit Hover-Tooltip + professioneller Wert-Marker auf der Skala (b8d1399)

## v1.5.9 — 2026-07-09

- Docs: **web:** Changelog neu generiert (08bbb94)
- Added: **web/seo:** „Weltweit"-Liste rotiert bei jedem Refresh + touristische Inseln/Ziele (7115bc5)

## v1.5.8 — 2026-07-09

- Docs: **web:** Changelog neu generiert (95bfae6)
- Added: **web/seo:** Pollen-Weltliste = 12 diverse EU-Urlaubsziele (je 1 Land) — hochwertiger (fccb64a)

## v1.5.7 — 2026-07-09

- Added: **web/seo:** Pollen-Seite — klickbare Städtelisten (Land + weltweit) mit Pollen-Bewertung (f2fd278)

## v1.5.6 — 2026-07-09

- Added: **web/seo:** AQI-Seite — klickbare Städtelisten (Land + weltweit) mit AQI-Bewertung (c874a29)

## v1.5.5 — 2026-07-09

- Docs: **web:** Changelog neu generiert (e5c3224)
- Fixed: **web/seo:** AQI/Pollen lösen jeden Ort auf wie die Wetterseite — kein 404-Mismatch (9c60885)

## v1.5.4 — 2026-07-09

- Added: **web/seo:** Pollen-Seite modernisiert — 4-Tage-Ausblick + Stundenverlauf (0024405)

## v1.5.3 — 2026-07-09

- Added: **web/seo:** Luftqualitäts-Seite modernisiert — EU-AQI, 24-h-Trend, Schadstoff-Spitzen (81a663f)
- Added: **accuracy:** integrate radar nowcast into /api/forecast near-term precip (Topic A iter 2) — web v1.5.3 (dee11f3)

## v1.5.2 — 2026-07-09

- Docs: **web:** Changelog neu generiert (825cff0)
- Fixed: **web/seo:** lokalisierte Landing-Seiten für air-quality/pollen/best-weather → kein 404 im Menü (d82ca35)
- Added: **accuracy:** nowcast-blend algorithm (Topic A iter 1) — web v1.5.2 (b187cfd)

## v1.5.1 — 2026-07-09

- Docs: **web:** Changelog neu generiert (9cf44cc)
- Added: **web/seo:** rotierende „Weltweit"-Städteliste auf allen Städteseiten + Varianten (5cb6efb)
- Added: **accuracy:** multi-model blend on /api/brief (Topic B iter 1) — web v1.5.1 (746a969)

## v1.5.0 — 2026-07-09

- Docs: **web:** Changelog neu generiert (784fc4c)
- Added: **web/seo:** Städteseiten-Prosa nativ reviewt (33 Sprachen) + CJK-Satzzeichen (81db56c)
- Added: **accuracy:** web model-agreement confidence parity (iter 6) — web v1.5.0 (c25e471)

## v1.4.99 — 2026-07-09

- Docs: **web:** Changelog neu generiert (b062f5a)
- Added: **web/seo:** vollständiges ImageObject (lokalisierte caption + Maße) & lokalisiertes og:image:alt (c4271ef)

## v1.4.98 — 2026-07-09

- Added: **web/dashboard:** WorldMetros rendert SSR-crawlbare Städte-Links (678811c)

## v1.4.97 — 2026-07-09

- Added: **web/seo:** Städteseiten-Prosa in 33 Sprachen lokalisiert (Klima/Facts/Provenienz) (d44add8)

## v1.4.96 — 2026-07-09

- Added: **web/seo:** lokalisierbarer Städteseiten-Text (Klima-Intro, Facts, Provenienz) + de (4bff220)

## v1.4.95 — 2026-07-09

- Docs: **web:** Changelog neu generiert (150b5dc)
- Added: **web/dashboard:** echte crawlbare Links für Umgebungs-/Nachbar-/Welt-Chips (b107321)

## v1.4.94 — 2026-07-09

- Performance: **web/compare:** Locale-Redirect ohne 307-Hop + parallele Reverse-Geocodes (7f0a7eb)

## v1.4.93 — 2026-07-09

- Added: **web/map:** sanfte Einblend-Animationen für Klick-Popup & Legende (eb06423)

## v1.4.92 — 2026-07-09

- Added: **web/map:** Apple-Maps-Stilauswahl — Vorschaukarten mit Titel + Beschreibung (05f9939)

## v1.4.91 — 2026-07-09

- Added: **web/map:** reichhaltiges Klick-Popup mit Live-Werten (3ee3876)

## v1.4.90 — 2026-07-09

- Added: **web/map:** optionale Isothermen (5°-Konturlinien) über dem Temperaturfeld (c23b428)

## v1.4.89 — 2026-07-09

- Added: **web/map:** Premium-Temperaturansicht — neue Ventusky-Palette, Relief sichtbar, große Legende, ruhigere UI (edada2f)

## v1.4.88 — 2026-07-09

- Fixed: **web/map:** Style-Picker liegt jetzt UNTER der Karte, rutscht beim Scrollen nie darüber (70bdba4)

## 2026-07-09 (pre-versioning) — 2026-07-09

- Maintenance: **web:** Version 1.4.87 — eindeutige Version nach Parallel-Merge (39b2007)
- Maintenance: **web:** Version auf 1.4.74 (nachgezogen zum Map-Overlay-Fix) (295c31f)

## v1.4.86 — 2026-07-09

- Fixed: **web/map:** Wind-Partikel streaken nicht mehr beim +/- Zoomen (49133ed)
- Changed: **web:** KI-Copilot nativ für ja/zh/ko/vi statt Englisch-Fallback (8d8ed78)

## v1.4.85 — 2026-07-09

- Changed: **web:** Unwetter-Warntypen & -stufen nativ für ja/zh/ko/vi (7ca34d9)

## v1.4.84 — 2026-07-09

- Changed: **web:** ja/zh/ko/vi in Inline-Lokalisierungstabellen ergänzt (15414e5)

## v1.4.83 — 2026-07-09

- Changed: **web:** Reise-„Beste-Wetter-Reiseziele"-Band nativ in allen Sprachen (f7d1f43)

## v1.4.82 — 2026-07-09

- Changed: **web/map:** englischer MapLibre-Gesten-Hinweis lokalisiert (b323f68)

## v1.4.81 — 2026-07-09

- Changed: **web:** vi „Umgebung"-Label eindeutiger (6d41e21)

## v1.4.80 — 2026-07-09

- Fixed: **web/map:** Style-Picker bleibt bei JEDER Größe unten — kein Drift mehr (25ec058)

## v1.4.79 — 2026-07-09

- Added: **web:** „Stadt hinzufügen"-Button aus der Sidebar entfernt (9732f50)

## v1.4.78 — 2026-07-09

- Added: **web/map:** Ortsnamen/Text auf jedem Style klar lesbar (47c2c3d)

## v1.4.77 — 2026-07-09

- Fixed: **web/map:** Style-Picker bleibt beim Scrollen unten an der Karte (1120ada)

## v1.4.76 — 2026-07-09

- Added: **web/map:** Wind-Partikel mit Kontrast-Halo — pop auf jedem Untergrund (b701796)

## v1.4.75 — 2026-07-09

- Added: **web/map:** Wind-Strömung auf JEDEM Basemap-Style klar sichtbar (1ef2428)

## v1.4.74 — 2026-07-09

- Fixed: **web/map:** Feld-Overlays (Wolken/Temp/Wind) erholen sich selbst (025fb30)

## v1.4.73 — 2026-07-09

- Fixed: **web/map:** „Kartendaten konnten nicht geladen werden" nicht mehr fälschlich (f2f5002)

## v1.4.72 — 2026-07-09

- Added: **web:** Temperatur-Tooltip auf allen Orts-Chips (3855deb)

## v1.4.71 — 2026-07-09

- Added: **web:** „Umgebung"-Liste als erste Nearby-Liste im Dashboard (82ccc75)

## v1.4.70 — 2026-07-09

- Changed: **web:** Vietnamesisch — erschöpfender Item-für-Item-Review (865e242)

## v1.4.69 — 2026-07-09

- Changed: **web:** Koreanisch — erschöpfender Item-für-Item-Review (3471c5b)

## v1.4.68 — 2026-07-09

- Changed: **web:** Chinesisch — erschöpfender Item-für-Item-Review (3478934)

## v1.4.67 — 2026-07-09

- Changed: **web:** Japanisch — erschöpfender Item-für-Item-Review (e498455)

## v1.4.66 — 2026-07-09

- Changed: **web:** vietnamesische Vorhersage-Chip-Labels ergänzt (f32bdd2)

## v1.4.65 — 2026-07-09

- Changed: **web:** ja/zh/ko/vi muttersprachlich reviewt — raus aus Beta (01034ef)

## v1.4.64 — 2026-07-09

- Fixed: **web:** Sprachmenü läuft auf Handys nicht mehr über den Bildschirmrand (8245f91)

## 2026-07-08 (pre-versioning) — 2026-07-08

- Changed: Revert "chore(web/dev): Dev-Server auf webpack statt Turbopack (--webpack)" (8a89654)
- Maintenance: **web/dev:** Dev-Server auf webpack statt Turbopack (--webpack) (0301ff0)

## v1.4.63 — 2026-07-08

- Fixed: **web:** „Kreisfreie Stadt \<Stadt\>" nicht mehr als Kontext (München/Köln/Bonn …) (5843367)

## v1.4.62 — 2026-07-08

- Fixed: **web:** Stadtstaaten sauber anzeigen — kein „Berlin, Berlin, Stadt / State of Berlin" (cc7fe81)

## v1.4.61 — 2026-07-08

- Added: **web:** vollständiger Ortsname im Hero + Region für alle deutschen Orte (08c5195)

## v1.4.60 — 2026-07-08

- Fixed: **web:** deutsche Bundesländer-Namen (Hessen) + abgeschnittene Header-Tooltips (a4f0d45)

## v1.4.59 — 2026-07-08

- Fixed: **web/hero:** °C/°F sitzt konsistent an der Temperaturzahl (89bb520)

## v1.4.58 — 2026-07-08

- Added: **web/brand:** neues Weathervio-App-Icon (Sonne · Wolke · Erdkugel) (77e9452)

## v1.4.57 — 2026-07-08

- Fixed: **web/load:** kein EN- und kein „California"-Flash beim Laden (d2329ba)

## v1.4.56 — 2026-07-08

- Added: **web/hourly:** Export als JSON, XML und PDF zusätzlich zu CSV + Tests (65aa83d)

## v1.4.55 — 2026-07-08

- Added: **web:** globale Beste-Städte-Liste, Sprachauswahl 3-spaltig, Standort-Button (02f1f0c)

## v1.4.54 — 2026-07-08

- Fixed: **web/precip:** Regenwahrscheinlichkeit nie „0%" während es regnet (22bae13)

## v1.4.53 — 2026-07-08

- Changed: **web/nav:** FR-Label-Kollision fixen, PROFI thematisch ordnen, „Stündlich" kürzen (2e4be59)

## v1.4.52 — 2026-07-08

- Added: **web/hourly:** Tabelle startet mit 24 h + „Weiter anzeigen"-Toggle (dc71342)

## v1.4.51 — 2026-07-08

- Added: **web/overview:** eigene Stunden-Ansicht, Metropolen-Rotation, Score /100, History-Datumsachse (2854cca)

## v1.4.50 — 2026-07-08

- Changed: **web/brand:** restliche „SkyCast"-Reste auf Weathervio + neue BrandMark im Logo (45bc36d)

## v1.4.49 — 2026-07-08

- Added: **web/ads:** Ads auf Flughafen-, Karten- & Aktivitäts-Seiten ergänzt (f8bc74a)

## v1.4.48 — 2026-07-08

- Fixed: **web/seo:** Sitemap-Index an konventioneller URL /sitemap.xml (flach, Google-konform) (0b74a90)

## v1.4.47 — 2026-07-08

- Added: **web/seo:** Compare nur in EINER Richtung indexieren + Ziel-vs-Ziel-Vergleiche (cbe2c45)

## v1.4.46 — 2026-07-08

- Fixed: **web/seo:** keine Duplikate in Sitemaps — Orte & Vergleiche entdoppelt (763280c)

## v1.4.45 — 2026-07-07

- Added: **web/seo:** kuratierte Vergleichs-Sitemap (compare-picks) — Urlaubsziele & Inseln (be8af45)

## 2026-07-07 (pre-versioning) — 2026-07-07

- Added: **web/seo:** SEO-Dashboard Phase 2+3 — GSC-Ingestion + AdSense-Umsatz (4219c7e)
- Added: **web/seo:** SEO-Dashboard Phase 1 — Inventar-Ansicht (token-gated) (bc80105)
- Maintenance: **web:** Responsive-Audit-Harness — Content-Seiten + Overflow-Clip-Filter (567ec36)
- Maintenance: **web:** Responsive-Audit-Tooling + Dev-Escape-Hatches (87d39d8)

## v1.4.44 — 2026-07-07

- Added: **web/seo:** benannte Kategorie-Sitemaps statt flacher Chunks (3a5f93c)

## v1.4.43 — 2026-07-07

- Fixed: **web:** 320px-Header lesbar + Travel-Reste entschärft (7e1a7e5)

## v1.4.42 — 2026-07-07

- Fixed: **a11y/responsive:** Segmented-Track scrollt bei vielen Items statt zu überlaufen (f7a8e34)

## v1.4.41 — 2026-07-07

- Fixed: **map:** Basemap-Leiste nicht mehr von mobiler Bottom-Nav verdeckt (c019669)

## 2026-07-06 (pre-versioning) — 2026-07-06

- Added: **infra:** geteilter Edge-Such-Cache + Round-Robin-fähige Upstreams für 2-Instanzen-Betrieb (6cdf78f)

## v1.4.40 — 2026-07-06

- Fixed: **weathervio:** Healthcheck DB-frei machen (Log-Spam weg) + Perf-Report (debcdde)

## v1.4.39 — 2026-07-06

- Added: **weathervio/security-S8:** Copilot Global-Caps multi-instance-fest via Redis (4c45f5e)

## v1.4.38 — 2026-07-05

- Fixed: **weathervio/security-S2:** Stats-Endpunkte token-gaten + Fehler-Leak + Koordinaten-Guard (1afb4c7)

## 2026-07-05 (pre-versioning) — 2026-07-05

- Added: **ads:** höfliche, nicht-blockierende Adblock-Notice (beide Apps) (7f375f6)
- Added: **seo-iter13:** E-E-A-T Datenquellen-/Redaktions-Transparenz je City-Seite (beide) (c6c9895)
- Added: **seo-iter8:** Quick-Facts-Block fuer KI-Suche/AEO (beide Apps) (8c4c7a2)
- Performance: **seo-iter3:** Wikimedia-Hero-Thumbnail-Cap (wg) + per-City-OG/Twitter-Images (wv) (4667eac)
- Added: **seo/iter1:** llms.txt (beide), SW-Icon-Fix (wv), WebPage/Speakable/dateModified (wg) (419da37)

## v1.4.35 — 2026-07-05

- Added: **weathervio/seo-iter11:** lokalisierte Forecast-Varianten-Nav auf allen Sprachen (c2f6d61)

## v1.4.33 — 2026-07-05

- Added: **weathervio/seo-iter4:** evergreen per-City-Klima-Narrativ gegen Templating (a667e29)

## v1.4.30 — 2026-07-05

- Added: **weathervio/alerts:** backend /alerts als zusaetzliche Warnquelle (962ddd9)

## v1.4.29 — 2026-07-05

- Added: **weathervio/explore:** backend /explore anbinden + moderne Reiseziel-Band (219cf05)

## v1.4.28 — 2026-07-05

- Fixed: **weathervio/topbar:** Ortsname bei schmaler Ansicht vollstaendig; Suche in eigene Zeile (2fd23da)

## v1.4.27 — 2026-07-05

- Added: **weathervio/seo:** EN City-Seite loest volles Postgres-Gazetteer auf (d03ac94)

## v1.4.26 — 2026-07-05

- Maintenance: **weathervio/deps:** Upgrade auf Next 16.2.10, TS 6.0.3, Tailwind 4.3.2, @types/node 26 (50192ae)

## v1.4.25 — 2026-07-05

- Fixed: **weathervio/geo:** echten Stadtnamen statt „Current location" anzeigen (cbf05cc)

## v1.4.24 — 2026-07-05

- Added: **weathervio/hourly:** Detail-Stundentabelle mit Export, Tooltips & responsiven Spalten (WV-Iter 2) (3125ea5)

## v1.4.23 — 2026-07-05

- Added: **weathervio/hourly:** CSV-Export-Fundament + reine Helfer & Tests (WV-Iter 1) (7fa8b32)

## v1.4.22 — 2026-07-03

- Added: **feedback:** Prognose-Genauigkeits-Widget — M9 Weathervio komplett (15e5244)

## v1.4.21 — 2026-07-03

- Added: **feedback:** Prognose-Genauigkeits-Feedback-Backend (Nutzer-Signal) — M9 Weathervio Kern (87bde89)

## v1.4.20 — 2026-07-03

- Added: **cwv:** first-party Core-Web-Vitals-Felddaten in Postgres — M3 Weathervio (eec9ab5)

## v1.4.19 — 2026-07-03

- Added: **seo:** gestufte Indexierungs-Steuerung per SITEMAP\_MIN\_POP — Maßnahme M2 (89ca71a)

## v1.4.18 — 2026-07-03

- Added: **db:** Sitemap-Pfadgeneratoren als Postgres-Varianten — Migration Phase 1b (3761187)

## v1.4.17 — 2026-07-03

- Added: **db:** Geo-/Hierarchie-DB-Funktionen fuer SEO-Postgres-Migration Phase 1a (2c82850)

## v1.4.16 — 2026-07-03

- Added: **nowcast:** dedizierte Minuten-Nowcast-Karte fuer Weathervio (67ef312)

## v1.4.15 — 2026-07-03

- Added: **seo:** Weltausbau-Abschluss: 3,26M Orte, Zwei-Datei-Split, stabiler Build — Iteration 32+33/34 (e5cdfde)

## v1.4.14 — 2026-07-03

- Added: **seo:** Indonesien in voller Siedlungstiefe — Weltausbau Iteration 31/34 (172d335)

## v1.4.13 — 2026-07-03

- Added: **seo:** Italien in voller Siedlungstiefe — Weltausbau Iteration 30/34 (0103f96)

## v1.4.12 — 2026-07-03

- Added: **seo:** Ostasien-Rest + Resteuropa in voller Siedlungstiefe — Weltausbau Iteration 28+29/34 (370955d)

## v1.4.11 — 2026-07-03

- Added: **seo:** Suedostasien in voller Siedlungstiefe — Weltausbau Iteration 25-27/34 (bbe88f7)

## v1.4.10 — 2026-07-03

- Added: **seo:** Pakistan + Afghanistan + Build-Gate-Fix — Weltausbau Iteration 23+24/34 (f1914ab)

## v1.4.9 — 2026-07-03

- Added: **seo:** Suedasien (NP/BD/LK/BT/MV) in voller Siedlungstiefe — Weltausbau Iteration 21+22/34 (b8f7ffc)

## v1.4.8 — 2026-07-03

- Added: **seo:** Zentralasien + Mongolei in voller Siedlungstiefe — Weltausbau Iteration 20/34 (903e9b0)

## v1.4.7 — 2026-07-03

- Added: **seo:** Iran + Kaukasus — NAHOST KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 18+19/34 (8da2dc9)

## v1.4.6 — 2026-07-03

- Added: **seo:** Levante/Irak/Zypern in voller Siedlungstiefe — Weltausbau Iteration 17/34 (417a84d)

## v1.4.5 — 2026-07-03

- Added: **seo:** Arabische Halbinsel in voller Siedlungstiefe — Weltausbau Iteration 16/34 (8d9c6d1)

## v1.4.4 — 2026-07-03

- Added: **seo:** Balkan — OSTEUROPA KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 14+15/34 (07799f1)

## v1.4.3 — 2026-07-03

- Added: **seo:** Baltikum + Belarus in voller Siedlungstiefe — Weltausbau Iteration 12+13/34 (22766a1)

## v1.4.2 — 2026-07-03

- Added: **seo:** Osteuropa II in voller Siedlungstiefe — Weltausbau Iteration 11/34 (0d108e0)
- Fixed: **accuracy:** circular mean for wind direction in the blend (iter 5) — web v1.4.2 (7660511)

## v1.4.1 — 2026-07-03

- Added: **seo:** Osteuropa I in voller Siedlungstiefe — Weltausbau Iteration 10/34 (3178219)
- Added: **accuracy:** multi-model blend on the SSR/ISR SEO forecast loader (iter 4) — web v1.4.1 (9c889c5)

## v1.4.0 — 2026-07-03

- Added: **seo:** Suedliches Afrika — AFRIKA KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 9/34 (f6d55e7)
- Added: **accuracy:** server-side multi-model blend on web /api/forecast (iter 2) — web v1.4.0 (9744c92)

## v1.3.99 — 2026-07-03

- Added: **seo:** Suedostafrika in voller Siedlungstiefe — Weltausbau Iteration 8/34 (eb2653a)

## v1.3.98 — 2026-07-03

- Added: **seo:** Ostafrika II in voller Siedlungstiefe — Weltausbau Iteration 7/34 (60892f0)

## v2.2.31 — 2026-07-03

- Changed: **pollen:** Iteration 28/32 — Mobile-Audit @390px (kein Overflow, 381px), overflow-x-clip-Absicherung + redundantes xl:grid-cols-5 entfernt (9caf52f)

## v1.3.96 — 2026-07-03

- Added: **seo:** Zentralafrika II in voller Siedlungstiefe — Weltausbau Iteration 5/34 (3910ce9)

## v1.3.95 — 2026-07-03

- Added: **seo:** Zentralafrika I in voller Siedlungstiefe — Weltausbau Iteration 4/34 (723d39f)

## v1.3.94 — 2026-07-03

- Added: **seo:** Westafrika II in voller Siedlungstiefe — Weltausbau Iteration 3/34 (325faca)

## v1.3.93 — 2026-07-03

- Added: **seo:** Westafrika I in voller Siedlungstiefe — Weltausbau Iteration 2/34 (e947499)

## v1.3.92 — 2026-07-03

- Added: **seo:** Nordafrika in voller Siedlungstiefe — Weltausbau Iteration 1/34 (aec1443)

## v1.3.91 — 2026-07-02

- Added: **seo:** Russland + Ukraine in voller Siedlungstiefe — Laenderausbau Iteration 5 (c2a5a00)

## v1.3.90 — 2026-07-02

- Added: **seo:** Afrika/MENA/Suedeuropa in voller Siedlungstiefe — Laenderausbau Iteration 4 (53c0588)

## v1.3.89 — 2026-07-02

- Added: **seo:** Suedamerika in voller Siedlungstiefe — Laenderausbau Iteration 3 (489b3a0)

## v1.3.88 — 2026-07-02

- Added: **seo:** Nord-/Mittelamerika + Karibik in voller Siedlungstiefe — Laenderausbau Iteration 2 (e2664ff)

## v1.3.87 — 2026-07-02

- Performance: **seo:** world-places als gzip+base64 verpackt — 59,9 MB -\> 20,6 MB — Laenderausbau Iteration 1 (fc3337b)

## v1.3.86 — 2026-07-02

- Added: **data:** inkrementelles Postgres-Top-up + frische US/CA-GeoNames-Dumps — Iteration 4 (e2907e6)

## v1.3.85 — 2026-07-02

- Added: **data:** US/CA in DEEP\_DISTRICTS — Stadtteile auch in den world-cities-Subsets — Iteration 3 (11e5795)

## v1.3.84 — 2026-07-02

- Added: **seo:** Kanada-Stadtteile/Stadtkreise (PPLX inkl. pop=0) im SEO-Datensatz — Iteration 2 (bffcdb6)

## v1.3.83 — 2026-07-02

- Added: **seo:** USA-Stadtteile/Stadtkreise (PPLX inkl. pop=0) im SEO-Datensatz — Iteration 1 (19c1c7a)

## v2.1.0 — 2026-07-02

- Added: **i18n:** QA-Iteration 4 — Premium/Prognose/Radar/Luft/Pollen-Seiten nativ in allen 11 Sprachen (6d4c70a)

## v1.3.81 — 2026-07-02

- Fixed: **seo:** city/compare resolution degrades gracefully without the place store (f3185aa)

## v1.3.80 — 2026-07-02

- Fixed: **seo:** sitemap family degrades gracefully without the place store (47d2756)

## v2.0.0 — 2026-07-02

- Added: **i18n:** Italienisch — vollständige, muttersprachliche Lokalisierung (c2cc4fc)

## 2026-07-02 (pre-versioning) — 2026-07-02

- Tests: **e2e:** deflake - geo-endpoint mocks, hydration-safe tab click, BER not TXL (95ffbcb)
- Tests: **search:** Italy spot checks — Trastevere/Testaccio·Rome, Navigli·Milan (v-verify) (1369c7d)
- Added: **search:** metro queue v2 — ALL 450 world metros (DB-generated) (61a9d7f)
- Added: **search:** worldwide expansion — metro queue + global GeoNames PPLX (63a613e)

## v1.3.79 — 2026-07-02

- Tests: **e2e:** route matrix, i18n/RTL, prefs persistence, SEO essentials + CI job (7fe52c1)

## v1.3.78 — 2026-07-02

- Tests: **e2e:** core journeys - search, city pages, map, travel, copilot (404c17e)

## v1.3.77 — 2026-07-02

- Tests: **e2e:** deterministic foundation + repair the silently broken suite (82f84d3)

## v1.3.76 — 2026-07-02

- Changed: **theme:** app-wide bg-white/5-10 sweep -\> veil tokens (13d439b)

## v1.3.75 — 2026-07-02

- Changed: **theme:** shell dark literals -\> veil/menu tokens (e0df4d0)

## v1.3.74 — 2026-07-02

- Added: **theme:** TopBar light/dark toggle with 30-locale labels (628ab87)

## v1.3.73 — 2026-07-02

- Added: **theme:** light palette as CSS-variable overrides + AA contrast guard (e8e7a55)

## v1.3.72 — 2026-07-02

- Added: **theme:** dark/light/system theme infrastructure (c15d4d7)

## v1.3.71 — 2026-07-02

- Docs: **adr:** ADR directory with 6 backfilled architecture decision records (4ba6544)

## v1.3.70 — 2026-07-02

- Docs: **changelog:** generated CHANGELOG.md + generator script (5e9f0ca)

## v1.3.69 — 2026-07-01

- Fixed: **rtl:** content-direction for the remaining SEO pages (a220846)

## v1.3.68 — 2026-07-01

- Fixed: **rtl:** SEO pages follow content language direction, names no longer clipped (d0c2e59)

## v1.3.67 — 2026-07-01

- Added: **i18n:** Arabic travel-card taglines for MENA destinations (421570e)

## v1.3.66 — 2026-07-01

- Fixed: **i18n:** diacritic-insensitive city lookup for all transliteration variants (8c4571e)

## v1.3.65 — 2026-07-01

- Fixed: **dashboard:** stop metric values truncating on narrow tiles (6d2fa76)

## v1.3.64 — 2026-07-01

- Fixed: **rtl:** keep measurement units on the correct side in ar/fa (a5c0449)

## v1.3.63 — 2026-07-01

- Added: **i18n:** Arabic names for curated travel destinations (Taif, Petra, …) (e3d8a1b)

## v1.3.62 — 2026-07-01

- Added: **i18n:** Arabic/Persian names for 1332 MENA cities (travel Nearby) (7ff6ac8)

## v1.3.61 — 2026-07-01

- Fixed: **place:** general reversed-Arabic guard for ALL Arabic cities (d3b15dd)

## v1.3.60 — 2026-07-01

- Added: **i18n:** localize metric status badges to all 34 languages (638480a)

## v1.3.59 — 2026-07-01

- Fixed: **place:** drop reversed-Arabic admin name from the hero subtitle (e00c61a)

## v1.3.58 — 2026-07-01

- Fixed: **a11y:** weather icon is decorative (aria-hidden) when unlabelled (8016f08)

## v1.3.57 — 2026-07-01

- Added: **i18n:** SSR-set \<html lang\>/\<dir\> on localized SEO pages (8d6018a)

## v1.3.56 — 2026-07-01

- Added: **pwa:** manifest screenshots + display\_override (Mobile/PWA → A+, v1.3.56) (7669b1d)

## v1.3.55 — 2026-07-01

- Added: **seo:** Speakable + primaryImageOfPage on weather WebPage JSON-LD (b7d8e98)

## v1.3.54 — 2026-07-01

- Added: **perf:** field Core Web Vitals reporting via useReportWebVitals (9db6a50)

## v1.3.53 — 2026-07-01

- Added: **seo:** site-wide rich-snippet robots directives + og-url type fix (53c3054)

## v1.3.52 — 2026-07-01

- Added: **seo:** dynamic per-city Open Graph/Twitter cards (Social → A+, v1.3.52) (6e820e2)

## v1.3.51 — 2026-07-01

- Changed: **seo:** native review of the 3 conditional SEO builders — 0% machine-translated (Review R15, v1.3.51) (c8e6c83)

## v1.3.50 — 2026-07-01

- Changed: **seo:** professional native review of city-weather-page core SEO for all 29 languages (Review R14, v1.3.50) (7632144)

## v1.3.49 — 2026-07-01

- Changed: **legal:** professional native review of privacy/imprint/terms for all 29 languages (Review R13, v1.3.49) (ecf0a25)

## v1.3.48 — 2026-07-01

- Changed: **seo:** professional native review of SEO hub copy for all 29 languages (Review R12, v1.3.48) (e85f494)

## v1.3.47 — 2026-07-01

- Changed: **ui:** professional native review of app UI for all 28 core languages + ar/fa (Review R11, v1.3.47) (ba5b1e3)

## v1.3.46 — 2026-07-01

- Changed: **seo:** grammatical agreement of activity names in 20 languages (Review R10, v1.3.46) (e48d175)

## v1.3.45 — 2026-06-30

- Changed: **seo:** native review of variant + activity templates, all 31 machine languages (Review R9, v1.3.45) (2b4a6d4)

## v1.3.44 — 2026-06-30

- Changed: **ui:** native review of ja/zh/ko/vi app UI + legal strings (Review R8, v1.3.44) (048a5bd)

## v1.3.43 — 2026-06-30

- Changed: **seo:** native review of ja/zh/ko/vi SEO strings — less machine-like (Review R7, v1.3.43) (ce4c37c)

## v1.3.42 — 2026-06-30

- Fixed: **map:** basemap switches no longer break radar/overlays (unique base ids, v1.3.42) (2527823)

## v1.3.41 — 2026-06-30

- Added: **routing:** Overview is the default landing for invalid paths / 404 (b60859e)

## v1.3.40 — 2026-06-30

- Added: **i18n/seo:** activity-ranking pages in ALL SEO languages (R4, v1.3.40) (f557dbc)

## v1.3.39 — 2026-06-30

- Added: **i18n/seo:** forecast-variant pages in ALL SEO languages (R3, v1.3.39) (d5e81da)

## v1.3.38 — 2026-06-30

- Added: **i18n/places:** ja/zh/ko/vi city exonyms for the SEO pages (R5, v1.3.38) (1139b1b)

## v1.3.37 — 2026-06-30

- Added: **i18n/routing:** prefix the central navigation links (R2, v1.3.37) (83d934f)

## v1.3.36 — 2026-06-30

- Added: **i18n/routing:** language prefix on every in-app view + reload on switch (b506144)

## 2026-06-30 (pre-versioning) — 2026-06-30

- Tests: **seo:** raise timeout on the \>1M-pair compare-pairs sweeps (389fcc9)
- Added: **stats:** per-endpoint API counters + per-view frontend counters (BIGINT, batched) (894f120)
- Docs: **scripts:** add GeoNames gazetteer format readme for the load scripts (dc6334c)
- Fixed: **i18n/fa:** convert remaining Eastern-Arabic numerals the bulk pass missed (9e6acb2)
- Changed: **fa/ar:** normalize Eastern-Arabic numerals to Western digits in translation strings (5e121b1)
- Performance: **lcp/inp:** LazyMotion + lightweight \`m\` — defer framer-motion off the critical path (5b4b741)
- Performance: **cold-start:** pre-warm SEO/travel indexes at server boot (instrumentation.ts) (3aa0aa6)
- Added: **i18n/ar-fa:** Western digits + localized place names for Arabic/Persian (32be1cd)
- Performance: **seo:** cap the /compare sitemap listing → 0 build timeouts (was 23 retries) (d8be5b1)
- Added: **seo→db A:** sitemap streams /weather city paths from Postgres (keyset), not the array (2465a8e)
- Performance: **seo→db iter3:** slim world-cities.ts 43MB→1.4KB; /travel Nearby reads a compact subset (0d3c9fc)
- Added: **seo→db iter2:** resolveCityServer resolves via Postgres, not world-places.ts (feccf5c)
- Added: **db/seo:** DB-backed SEO data layer (lib/db/seo.ts) + partial index — migration foundation (eacfb26)
- Performance: **db/loader:** ANALYZE-first + merge-join shadow marking (was hanging at 5M rows) (209fc07)
- Added: **db:** coverage rollup matview + verify-coverage script (by continent/country/region) (3222877)
- Fixed: **cities:** pack world-cities.ts as one TSV string + add all 55 missing countries (1482196)
- Added: **cities:** full coverage + indexing for Israel (IL) (7612465)
- Added: **cities:** full coverage + indexing for Lebanon (LB) (bf61c78)
- Added: **cities:** full coverage + indexing for the United Arab Emirates (AE) (fa7d369)
- Added: **cities:** full coverage + indexing for Qatar (QA) (849a7b3)
- Added: **cities:** full coverage + indexing for Turkey (TR) (85cfe9e)
- Added: **cities:** full coverage incl. districts + indexing for Portugal (PT) (415dd73)
- Added: **cities:** full coverage incl. districts + indexing for Luxembourg (LU) (dc08576)
- Added: **cities:** full coverage incl. districts + indexing for Nigeria (NG) (c1f9ab4)
- Added: **cities:** full coverage incl. districts + indexing for Kenya (KE) (d9b8221)
- Added: **cities:** full coverage incl. districts + indexing for Egypt (EG) (e856088)
- Added: **cities:** full coverage incl. districts + indexing for Morocco (MA) (782c3a2)
- Added: **cities:** full coverage incl. districts + indexing for Chile (CL) (5d1283c)
- Added: **cities:** full coverage incl. districts + indexing for Colombia (CO) (260d144)
- Added: **cities:** full coverage incl. districts + indexing for Brazil (BR) (763a2a0)
- Performance: **outlook:** ship a compact top-200/country subset, not the 34MB world-cities (15e04c6)
- Added: **cities:** full coverage + full indexing for Norway (NO) (73ba285)
- Added: **cities:** full coverage + full indexing for Finland (FI) (184298d)
- Added: **cities:** full coverage + full indexing for Sweden (SE) (c548ad1)
- Added: **cities:** full coverage + full indexing for Mexico (MX) (94e2b92)
- Added: **cities:** full coverage + full indexing for South Korea (KR) (61122b2)
- Added: **cities:** full coverage + full indexing for France (FR) (84dc7bf)
- Added: **cities:** full coverage + full indexing for Japan (JP) (539ec72)
- Added: **cities:** full coverage + full indexing for the United Kingdom (GB) (89d901d)
- Added: **cities:** full coverage + full indexing for Switzerland (CH) (6f57cdb)
- Added: **cities:** full coverage + full indexing for Austria (AT) (7f01695)
- Added: **cities:** full coverage + full indexing for Italy (IT) (80aa530)
- Added: **cities:** full coverage + full indexing for Belgium (BE) (5011c9e)
- Added: **cities:** full coverage + full indexing for Spain (ES) (66ee917)
- Added: **seo/index:** index the full settlement tail for Germany (DE), incl. pop=0 (c33f8b3)
- Added: **seo/index:** index the full settlement tail for Tunisia (TN), incl. pop=0 (efd1cd5)
- Added: **seo/index:** index the full settlement tail for Denmark (DK), incl. pop=0 (4088922)
- Added: **seo/index:** index the full settlement tail for the Netherlands (NL), incl. pop=0 (890942d)
- Added: **seo/index:** index the full settlement tail for the USA (US), incl. pop=0 (d5ac22a)
- Added: **seo/index:** index the full settlement tail for New Zealand (NZ), incl. pop=0 (eb3f40c)
- Added: **seo/index:** index the full settlement tail for Canada (CA), incl. pop=0 (c296d4f)
- Added: **seo/index:** index the FULL settlement tail for Australia (AU), incl. pop=0 (cb8f5b7)

## v1.3.35 — 2026-06-30

- Added: **i18n/seo:** publish ja/zh/ko/vi SEO pages (cad1d18)

## v1.3.34 — 2026-06-30

- Added: **i18n:** add Vietnamese (vi) app localization (bdce82d)

## v1.3.33 — 2026-06-30

- Added: **i18n:** add Korean (ko) app localization (ed2e173)

## v1.3.32 — 2026-06-30

- Added: **i18n:** add Simplified Chinese (zh) app localization (0936a1e)

## v1.3.31 — 2026-06-30

- Added: **i18n:** add Japanese (ja) app localization (6f92d90)

## v1.3.30 — 2026-06-30

- Added: **i18n:** add en-US (US English app locale) (ef5fec7)

## v1.3.29 — 2026-06-30

- Added: **i18n/places:** localize Dubai district names; document map label scope (e44de64)

## v1.3.28 — 2026-06-30

- Added: **i18n/seo:** localized ar/fa activity-ranking pages (bb350c4)

## v1.3.27 — 2026-06-30

- Added: **i18n/seo:** localized ar/fa forecast-variant pages (767274e)

## v1.3.26 — 2026-06-30

- Added: **i18n/region:** localize admin1/region names for ar/fa (2b7db6a)

## 2026-06-29 (pre-versioning) — 2026-06-29

- Performance: **travel:** move worldwide "Nearby" scan server-side; keep WORLD\_CITIES out of the client (d731100)
- Added: **seo/compare:** deep within-country + reference compare pairs for AU/CA/NZ/US/NL/DK/TN/DE (5108ad3)
- Added: **cities:** full small/medium/large coverage for Germany (DE) (d84001f)
- Added: **cities:** full small/medium/large coverage for Tunisia (TN) (69df4eb)
- Added: **cities:** full small/medium/large coverage for Denmark (DK) (01d4180)
- Added: **cities:** full small/medium/large coverage for Netherlands (NL) (c3eda2b)
- Added: **cities:** full small/medium/large coverage for USA (US) (b5a2f5a)
- Added: **cities:** full small/medium/large coverage for New Zealand (NZ) (5c2c4fe)
- Added: **cities:** full small/medium/large coverage for Canada (CA) (f524723)
- Added: **cities:** full small/medium/large coverage for Australia (AU) (595a8f7)
- Added: **mobile:** show & push OFFICIAL warnings, not just derived estimates (598b25a)
- Added: **push:** severe-weather alert sender (/api/push/send) — completes web-push (be2578b)
- Maintenance: **push:** add web-push send endpoint + web-push dependency (6b8bb89)
- Added: **push:** web-push severe-weather alerts — subscription plumbing (retention) (e83cacc)
- Added: **warnings:** add DWD, ECCC, BOM, JMA, MetService + WMO global aggregator (c5b093b)
- Added: **pwa:** tasteful "add to home screen" install prompt (retention) (490ce59)
- Performance: **ads:** lazy-load ad slots via IntersectionObserver (viewability/RPM + CWV) (48d5e28)
- Added: **seo:** finish data-source attribution coverage + Organization authority signals (8a0d160)
- Added: **seo:** consistent data-source + freshness attribution on all content pages (E-E-A-T) (037987c)
- Fixed: **ads:** shrink dashboard sidebar ad from 300x600 to a 300x250 rectangle (1fd94b4)
- Fixed: **seo:** keep the nearby ranking full instead of collapsing to one city (9a1ae6a)
- Added: **alerts:** size SEO panel to content + fill freed space with an ad (38760cd)
- Fixed: **alerts:** show all active warnings, not just the first 3 (1b4733f)
- Added: **country:** localize country name, find every city in search, sortable country list (88392e0)
- Added: **countries:** animated weather icons per country + city; pin Israel to the middle (3d33c6a)
- Docs: **env:** document operator/imprint env vars (email, address, operator, site URL) (1f36e18)
- Performance: **climate:** cache completed ERA5 ranges for months (records/normals/trend) (492d17c)

## 2026-06-28 (pre-versioning) — 2026-06-28

- Performance: **outlook:** instant stale-while-revalidate + bounded grid retries (be61549)
- Performance: **climate:** two-phase load — render the core brief first, fill the trend after (d636d93)
- Performance: **cache:** cache country flags for a decade (still pixel-perfect SVG) (46a7df6)
- Performance: **cache:** permanently cache country flags + durable client cache for the countries list (d14916f)
- Performance: **climate,outlook,countries:** cache external data + virtualize the heavy list (9608243)
- Added: **ads:** on the city page, fill the empty severe-weather slot with an ad when all-clear (1ca4977)
- Added: **ads:** sidebar ad fills the dashboard's spare right-column space (desktop only) (c30b052)
- Added: **compare:** broaden "more comparisons in Europe" to many capitals (572c204)
- Fixed: **compare:** resolve airport/facility + localized-name tokens (no more 404) (47f6a78)
- Added: **hero:** trend tooltip shows BOTH lines (temperature + feels-like) (b44fab5)
- Added: **compare:** label districts with their parent city (Höchst, Frankfurt am Main) (19be28e)
- Fixed: **compare:** tighten flag↔city-name spacing on large/medium screens (f29b661)
- Added: **header:** show parent city for districts/localities (e.g. Enkheim, Frankfurt am Main) (5308f13)
- Fixed: **naming:** show "Frankfurt am Main" / "Frankfurt (Oder)" everywhere, not "Frankfurt" (fa97f4e)
- Fixed: **location:** keep the selected district/PPLX name (e.g. Höchst) in the overview (d6c7af4)
- Added: **dashboard:** nearby-cities chips — dedupe, live temps, temp-divergent only (bd6482b)
- Added: **search:** disambiguate same-name places by county/city in results (0906117)
- Fixed: **climate:** past-year briefs load reliably + light-bg contrast (4e5314e)
- Changed: **i18n:** hreflang localizable cities 3000→10000 (+7k cities × 30 langs) (928762b)
- Changed: **scale:** compare pool 2400→2800 + climate/best-time 200→2000 cities (+1.04M) (3c25d40)
- Changed: **scale:** forecast-variant sitemap cap 250k→500k cities (+0.49M pages) (52e2f2f)
- Changed: **scale:** compare pool 1800→2400 + within-country 30→40 (+1.26M pages) (1f5e885)
- Maintenance: **deps:** upgrade safe minor/patch deps + patch undici vuln (72190cd)
- Fixed: **hydration:** suppress extension-injected attribute warnings on inputs + html/body (a21d718)
- Changed: fix remaining visible SkyCast wordmarks (sidebar + native names) (2b73f12)
- Changed: SkyCast → Weathervio across web, mobile + shared, with new icon set (22f44b3)

## 2026-06-27 (pre-versioning) — 2026-06-27

- Added: **nav:** top-right info menu for About + legal pages (f348d3c)
- Fixed: **legal:** cookie banner — opaque background, clearer copy & button labels (d060f17)
- Added: **ads:** 2 ads on small/medium for content-heavy views (not all) (ca4eb08)
- Fixed: **ci:** restore green test:coverage — unblock the v8 crash + stale tests (0997839)
- Fixed: **legal:** cookie banner clears the mobile bottom-nav (legal iter 8) (c3c679a)
- Added: **legal:** localize legal pages — batch 5 is/tr/ar/fa → ALL 30 locales (legal iter 7) (d7492d8)
- Added: **legal:** localize legal pages — batch 4 hr/sl/lt/lv/et/ca (legal iter 6) (4770fb5)
- Added: **legal:** localize legal pages — batch 3 hu/sv/da/fi/nb/bg (legal iter 5) (98559f5)
- Added: **legal:** localize legal pages — batch 2 ru/uk/ro/el/cs/sk (legal iter 4) (e0252e5)
- Added: **legal:** localize legal pages — batch 1 fr/es/it/pt/nl/pl (legal iter 3) (a3f396b)
- Added: **legal:** GDPR cookie-consent banner + Consent Mode v2 (legal iter 2) (34b2c5d)
- Added: **legal:** imprint, privacy & contact pages — modern + localized (legal iter 1) (82ec888)
- Added: **seo:** compare pool 1700 -\> 1800, past 4M routes (iteration 13) (14ee64e)
- Added: **seo:** forecast variants for top 250k cities (iteration 12) (a4e46ed)
- Added: **seo:** compare pool 1500 -\> 1700 (iteration 11) (7dc3af8)
- Added: **seo:** compare pool 1000 -\> 1500 (iteration 10) (b4adda6)
- Added: **seo:** deeper within-country compares + more references (iteration 9) (be3708d)
- Added: **seo:** forecast variants for top 200k cities (iteration 8) (af15e59)
- Added: **seo:** deepen per-city page coverage (iteration 7) (f6a5cf5)
- Added: **seo:** grow compare pool to 1000 (iteration 6) (8b41255)
- Added: **seo:** list forecast-variant pages in sitemap (iteration 5) (992a276)
- Added: **seo:** scale secondary page types 100k -\> 180k cities (iteration 4) (293aac3)
- Added: **seo:** grow compare pool to 700 + deeper within-country (iteration 3) (2a9b31f)
- Added: **seo:** worldwide pop\>=1 places + city districts (iteration 2) (8f65639)
- Added: **seo:** expand compare pages 18.7k -\> 134.8k (iteration 1) (28d43ff)
- Fixed: **seo:** serve sitemap index so crawlers discover all ~1M URLs (25893e9)
- Added: **web/ads:** place ads across all views (iteration 2) — premium-UX-safe (6251552)
- Added: **web/ads:** AdSense infrastructure + components (iteration 1, no placement yet) (e83c438)

## 2026-06-26 (pre-versioning) — 2026-06-26

- Changed: seo(web) 10/10 iter: WebPage LD on faq/history/outdoor/compare + LD in their fallbacks (52d86ce)
- Changed: seo(web) 10/10 iter: maps layer pages — Breadcrumb+WebPage+FAQ LD (+visible FAQ) (6305250)
- Changed: seo(web) 10/10 iter: weather-records never SEO-empty on live-data failure + Country LD (c8f04a6)
- Changed: seo(web) 10/10 iter: never render climate / best-time SEO-empty on ERA5 rate-limit (a1034f4)
- Changed: seo(web) 10/10 iter: add WebPage(dateModified) LD to weather-records hub (12edf7d)
- Changed: seo(web) 10/10 iter: maps hreflang + countries WebPage LD (f9552be)
- Changed: seo(web) 10/10 iter: add WebPage(dateModified) LD to best-weather + country hubs (d9298cc)
- Changed: seo(web) 10/10 iter: activity hubs — add hreflang + WebPage + FAQ (all 5 best-weather-for-\*) (6e3adee)
- Changed: **web:** broaden indexable comparisons to ~18.7k incl. every capital (point 2) (584da85)
- Changed: **web:** canonicalize all compare variants onto one indexed URL (internal-link alignment) (ed0d381)
- Changed: **web:** list the full indexable compare set in the sitemap (was 5 pairs) (5c7b501)
- Changed: **web:** index ~9.7k major-city / capital comparison pages (was 5) (2f53eec)
- Changed: test(web) iter7: stub server-only in vitest so locations-importing suites load (838ca7a)
- Changed: seo(web) iter6: prerender top cities for air-quality/pollen/history/outdoor/faq (9e7df7c)
- Changed: perf(web) iter5 (CWV): enforce server-only on the 50MB data boundary + pin font-display swap (090dcb8)
- Changed: seo(web) iter4: deepen beach/ski/event LD — geo Place + WebPage + 3-level breadcrumb (6d8dae0)
- Changed: seo(web) iter3: deepen airport pages — FAQPage + WebPage(dateModified) LD + visible FAQ (065b14f)
- Changed: seo(web) iter2: ItemList JSON-LD on the country + countries hubs (138ee9b)
- Changed: seo(web) iter1: self-referential hreflang (en + x-default) on all EN-only SEO pages (9e13634)
- Fixed: **web:** localize full canonical city names (Frankfurt am Main -\> Francfort in FR) (9acb11a)
- Fixed: **web:** wrap long compare city names onto two lines (aligned, no truncation) (16b1594)
- Added: **web:** explain the C/F toggle with a hover/focus tooltip (30 locales) (ef4fc1e)
- Fixed: **web:** compare hero cards no longer clip on small screens (responsive) (fe6382e)
- Added: **web:** compare page — add a "more cities in \<country\>" list with cross-list dedup (dd5fe47)
- Added: **web:** localize official severe-weather warnings (NWS/MeteoAlarm) into all 30 languages (9df6837)
- Tests: **web:** cover mid-session language switch persisting across app-shell navigation (e66559b)
- Tests: **web:** smoke DaySelector interaction + PageHeading localization (b3ededb)
- Tests: **web:** render-smoke for the MetricViz primitives (CompassDial/RingGauge/ScaleBar) (70f7c9f)
- Tests: **web:** lock cloudFromCode WMO mapping + layerSpec + basemap key/tiles helpers (031aeb8)
- Tests: **web:** lock pollen-region gate, map popFloor bands, and the Intl formatter cache (f86f467)
- Tests: **web:** lock slugify/countrySlugFromCode + the hot-temp alarm contract (69dbc53)
- Tests: **web:** lock the jsonLdScript XSS-escaping guarantee (inline ld+json boundary) (91ac2cd)
- Tests: **web:** backend UseCase + range-validation tests for history & climate routes (5287c8c)
- Tests: **web:** backend UseCase + input-validation tests for 4 untested data routes (4a9c162)
- Fixed: **web:** close copilot body-size cap bypass when content-length is missing/forged (CWE-770) (3611481)
- Fixed: **web:** coarsen reverse-geocode coords server-side (privacy defense-in-depth) (6d404ba)
- Tests: **web:** lock the cross-navigation language-persistence guarantee (round-trip) (62afa5f)
- Tests: **web:** render-smoke coverage for untested shared UI primitives (cb819f3)
- Fixed: **web:** close a path-traversal gap in the tile-proxy allowlist + test it (SSRF boundary) (760d304)
- Tests: **web:** lock \<html dir\> + saved-locale persistence (isRtlLang + round trip) (6c4ebe5)
- Added: **web:** open-language geo fallback "by location" + restore green tsc (1273c3f)
- Tests: **web:** lock the language-carries-across-navigation contract (seoUrlForLang) (53122ea)
- Changed: **web:** travel score badge reads more professionally with room for 3-digit values (8b3e174)
- Tests: **web:** extract + unit-test the open-language resolution (security audit pass 1) (80e5490)
- Added: **web:** copilot floats the most context-relevant quick-prompt first (740c745)
- Added: **web:** compare page gets a share button (native share + clipboard fallback) (ffaf01c)
- Changed: **web:** weather-map legend colour ramp gets an accessible name (f601c34)
- Added: **web:** country city grid gets a sort toggle (A-Z / warmest) (9a8170a)
- Tests: **shared:** logic-parity guard locks both copilot engines (d412ee7)
- Fixed: **web:** reconcile copilot phrase drift — zero tolerated divergence (dcec4c7)
- Changed: **web:** ranking badges + city-page section get accessible names (2430254)
- Added: **web:** copilot answers 'week' and 'swim' (parity with mobile) (8e9baf1)
- Added: **web:** unify the rank podium across all rankings via a shared RankBadge (cdac529)
- Added: **mobile:** copilot shows rich per-weather activity ideas (web parity) (71322cf)
- Added: **web:** Outlook degrades gracefully on a rate-limited upstream (stale-while-error) (468b12c)
- Added: **web:** Pro board degrades gracefully on a rate-limited upstream (stale-while-error) (bf8d8d8)
- Changed: **web:** extract the last-known-good (stale-while-error) store into lib/lkg.ts + unit tests (653cc25)
- Added: **web:** travel rank badges become a gold/silver/bronze podium (b2b1af1)
- Fixed: **web:** copilot opening insight shows the degree sign on the current temp + feels-like (b17cb64)
- Added: **web:** aggregate views degrade gracefully on a rate-limited upstream (stale-while-error) (5c3e3d1)
- Added: **web:** climate view shows an explicit "loading climate data" caption while ERA5 loads (ebe44cd)

## 2026-06-25 (pre-versioning) — 2026-06-25

- Added: **web:** every real location is reachable + Google-visible (no 404 for non-dataset places) (99d20d2)
- Fixed: **web:** compare page no longer 404s for places outside the curated SEO dataset (704376a)
- Added: **web:** modernize /countries country cards - flag now sits in a rounded ring tile (depth, scales on hover), country name bolder, max temp uses the graded hot colour scale (hot countries pulse via skycast-alarm, consistent with the rest of the app), softer divider + lift shadow on hover. (d620677)
- Changed: clearer "best weather" nav label where the word read as "best TIME" - fr "Meilleur temps" -\> "Meilleure météo", hu "Legjobb idő" -\> "Legjobb időjárás" (idő=time); pt cap fix "Melhor Tempo" -\> "Melhor tempo"; fr sec.bestToday matched. es/pt/ca tiempo/tempo/temps left (idiomatic = weather). Values only, coverage gate green. (8312be6)
- Added: **web:** country page gets a per-country city search - a search box filters the keyless geocoder to cities IN THIS COUNTRY ONLY (countryCode filter), so any town is reachable; empty query shows the default top-cities grid. Applies to every /country/\<x\> view. Reuses search.placeholder/emptyHint. (9db6544)
- Added: **web:** wind card center number reads better - bigger, bold, in the wind accent colour with a soft glow (cohesive with the needle/compass); km/h label tightened. Keeps the count-up + adds a subtle spring pop on mount (reduced-motion safe). (4badd11)
- Fixed: **web:** localize country (and city) in the city-page title, breadcrumb and lead - e.g. FR now shows "Marburg an der Lahn, Allemagne" not "Germany". English country name kept for the SEO meta + JSON-LD (crawler-facing). (0e80756)
- Added: **web:** compare page suggestions - bottom-of-page quick links comparing the current city vs other European cities + the FIFA World Cup 2026 host cities (USA/Canada/Mexico), each a country-scoped /compare link with flag; current pair skipped. Headers localized via a local 30-lang table (no i18n gate). (4deb22d)
- Added: **web:** compare bars emphasize the higher value - the side with the larger value gets the full, softly glowing metric colour while the lower side is muted (opacity 0.3), so the difference between the two cities reads at a glance per metric. (239a099)
- Added: **web:** compare winner gets a gold crown badge above the winning side, alongside the existing accent hairline (Crown icon). (54c670f)
- Maintenance: **repo:** gitignore local TLS material + the worldwide GeoNames dump, add dev screenshot helpers (91a2387)
- Added: **web:** compare head-to-head bars grow out from the centre as each row scrolls into view (framer whileInView width; reduced-motion renders final). Adds a premium reveal to the comparison. (e38bc32)
- Added: **web:** modernize compare table - replace the 3-column table with a responsive metric-row list of head-to-head bars (center-out, per-metric accent colour, fixed sensible scale per metric; condition stays text). Reads cleanly on mobile (stacked) and desktop. Winner cell keeps its accent; loser bar dims. (b056807)
- Added: **web:** compare hero shows each country flag next to the city picker, and the city search popover is modernized - wider glass card, focus-ring search field, flag-tile result rows with city + region/country, and empty/searching states (reuses search.placeholder/emptyHint). (6655b1a)
- Added: **web:** modernize compare table iter - country flags in the column headers + a soft green tint on the winning cell (rain/wind) so the better side reads at a glance, alongside the per-metric icons. (74d2d3c)
- Fixed: **web:** compare resolves the RIGHT same-name city + modern loading. Compare tokens are now country-scoped (\<countrySlug\>\_\<citySlug\>, e.g. germany\_marburg) so /compare uses Marburg an der Lahn DE, not Marburg AU; parsePair resolves country-scoped (legacy single-token still works). New countrySlugFromCode() in lib/slug. CompareRedirect: premium loading card (pulsing compare badge + city + shimmer bar) instead of a bare spinner. (cc86337)
- Added: **web:** premium polish - cinematic zoom on the radar map: while the camera zooms, the app-rendered place labels, city pills and grid temps fade + soften (opacity/blur transition) instead of visibly snapping to new positions, then re-settle and sharpen on zoomend. Wired to MapLibre zoomstart/zoomend; reduced-motion collapses it to an instant hide/show. ITER-8 'during zoom labels fade' intent. (2eae473)
- Added: **web:** premium polish - the Country Outlook temperature map now feels alive: AmbientFx paints a faint drifting + slowly breathing atmospheric haze over the temp field - warm amber when the country runs hot, cool blue when cold, alpha scaled by mean temp and no-op in the mild comfort band. Silhouette-clipped, sits above the heatmap and below the pills so it never hurts readability; reduced-motion + visibility/IO guards via useAmbientMotion. ITER-8 'animated temperature map / hot shimmer / cold glow' intent. (15bc1f5)
- Added: **web:** premium polish - unify the active-pill motion language: the outlook layer switcher (temp/precip/clouds/wind) and the radar map overlay switcher (none/precip/clouds/temp/wind) now use a single gliding indicator (framer-motion layoutId) that slides between options on switch, matching the day selector's existing pattern. Reduced motion config collapses the glide. ITER-8 'apply consistently' intent. (d1d49c3)
- Added: **web:** ITER13 personalized Today insights on the overview - a data-driven strip under the hero with sunrise/sunset times, the days UV peak (value + hour) and the next likely rain. Reuses m.sunrise/m.sunset/m.uvIndex/lbl.today; adds m.rain across all 30 locales (i18n gate green). fmtZoned time-contract safe. (dd0a801)
- Added: **web:** premium polish - the mobile/tablet bottom-nav active tab is now a single shared 'floating highlight' (framer-motion layoutId) that glides + reshapes from the old tab to the new one on navigation, instead of the tint popping. Active icon lifts + scales + glows; the More tab shares the same highlight when a pro view is active. Reduced motion collapses the glide. ITER-8 tablet/mobile nav intent. (d543520)
- Added: **web:** premium polish - the hottest city on the Country Outlook map now gently pulses a warm glow every ~3s (ITER-8 'high-temperature areas gently pulse'), reusing the existing hottest-pill accent. filter-based so it never fights the inline accent ring; reduced-motion stills it. (Per-condition animated weather icons - rotating sun, drifting clouds, falling rain/snow, lightning, fog, wind streaks - already ship app-wide via AnimatedWeatherIcon and are used on the cards + both map pill sets.) (e9e037a)
- Added: **web:** premium polish - the three Country Outlook forecast cards were too empty; each now carries a metrics footer (rain chance / peak wind / cloud cover) beneath the temp range. Values count up from zero and their tinted bars fill from empty, staggered after the card slides in. All from the already-fetched daily data (national max of precip/wind, cloud derived from the day code) - no new requests, existing i18n keys. ITER-8 forecast-card intent. (6860760)
- Added: **web:** modernize compare table - per-metric icons on each row + subtle row hover, matching the apps metric-icon language. Completes the compare-page refresh (interactive pickers, swap, score rings, metric icons). (d405fe6)
- Added: **web:** add Compare to the menu - new PRO\_NAV entry (/compare, Scale icon) with nav.compare/nav.compareShort localized across all 30 locales (i18n-coverage gate green). (072c51f)
- Added: **web:** /compare menu route - redirects to the users current city vs a random European capital (e.g. Marburg vs Athens), localized; in-page pickers then swap either side. noindex redirect shell. (faae9ad)
- Added: **web:** premium polish - floating map controls feel alive: the weather-field canvas now CROSSFADES (400ms opacity) when switching temp/clouds/wind instead of hard-cutting; the locate button radiates a brand sonar ring while acquiring a GPS fix; zoom/cities/locate buttons gain a soft hover scale. Reduced-motion collapses all of it. ITER-8 floating-controls + layer-transition intent. (9f19cf1)
- Added: **web:** compare page is now interactive - each city name is an inline picker (keyless geocode search) and a swap button flips the two sides; selecting a city rebuilds the canonical /compare/\<a\>-vs-\<b\> route so any two cities worldwide can be compared. Reuses existing i18n keys. (2c464bf)
- Added: **web:** premium polish - radar timeline gains a full player control set: a LIVE badge (jumps to the newest real observation, pulsing dot when current), a Loop toggle, and a 1x/2x/4x speed cycle, alongside the existing play/pause + scrubber. Playback honours speed (900/speed ms) and stops on the newest frame when loop is off. New map.radarLive/Loop/Speed keys across all 30 languages. ITER-8 timeline intent. (147e2e6)
- Fixed: **web:** footer link layout - below the 3-col breakpoint the Explore section now spans both columns with its links in 2 sub-columns, instead of dropping to a lopsided second tier with an empty cell beside it. One balanced block on phones, clean 3 columns in one row on desktop. Global footer → all views. (dc79f90)
- Added: **web:** premium polish - live location marker on the radar map is now a breathing cyan dot with two staggered sonar rings (Apple-Maps/Find-My feel), replacing the static dot. 0x0 anchor so MapLibre positioning never fights the ring animation; reduced-motion rests the dot and hides the rings. ITER-8 map living-marker intent. (ce25aac)
- Fixed: **web:** consistent weather icon variant - the hourly detail panel, map inspect panel + 10-day rows now pass temp to AnimatedWeatherIcon so a hot hour/day shows the SAME hot-sun variant as the adjacent strip/markers (no more two different sun icons for the same condition). Matches CityForecastDays. (65a867e)
- Added: **web:** premium polish - best-weather + activity winner-hero score now a RingGauge (value centred), unifying the score-ring language across ALL score views (Travel/AQI/Compare/BestWeather/Activity). Hero=ring, list rows=bars hierarchy. Existing data, no i18n. (9c46c68)
- Added: **web:** premium polish - embedded best-weather ranking #1 row gets a subtle gold tint + hairline ring, matching its gold medal number, so the leader reads at a glance. No layout change; existing data. (0ea1af9)
- Added: **web:** premium polish - CompassDial arrow swings in from N and ScaleBar fill/marker grow from 0 on mount, matching the RingGauge grow-in (shared useGrowIn hook). Completes the overview metric-viz draw-in set (ITER-7 intent). Reduced-motion renders final; app-wide. (7306eb4)
- Added: **web:** premium polish - RingGauge arc now grows from 0 to its value on mount (the overview/Travel/AQI/Compare rings), matching the ITER-7 "gauge grows from zero" intent. Reduced-motion renders it filled. Shared component, app-wide. (35406f5)
- Added: **web:** premium polish - city compare scores as head-to-head RingGauges (value centred, score colour, winner highlighted) replacing the number+bar; the overview/Travel/AQI ring language. Existing data, no i18n impact. (0e9c7e6)
- Added: **web:** premium polish - air-quality AQI shown as a RingGauge on the 0-300 health scale (value centred, band colour), the overview pages metric-ring language, replacing the flat tinted square. Existing data, no i18n impact. (850bece)
- Added: **web:** premium polish iter 12 - travel cards show the comfort score as a RingGauge (the overview pages metric-ring language) instead of a flat number; value centred + qualitative label in the score colour. Applies overview principles to the travel view. Existing data, no i18n impact. (75bb0bc)
- Added: **web:** premium polish iter 9b - city-page fact cards get the 4-segment LevelBar (value position in its band), unifying them with the AQI + Pollen sibling cards. Uses existing factLevel data + accent colour; rich gauges stay in CityLiveCards (no duplication). No i18n/data impact. (a4af2e5)
- Added: **web:** premium polish iter 9 - per-allergen botanical icons on pollen cards (grass=Wheat, birch=TreeDeciduous, mugwort=Leaf, ragweed=Sprout, olive=Trees, alder=TreePine), tinted by risk colour. Gives each card its own identity; language-neutral icons, existing data, no i18n/data impact. (bc009f3)
- Added: **web:** premium polish iter 11b - activity-ranking (/best-weather-for-\*) gets the same featured #1 winner hero card as /best-weather, keeping the ranking family visually consistent. EN-only page, existing data, no i18n impact. (1b05f4a)
- Added: **web:** premium polish iter 11 - best-weather #1 winner gets a featured hero card (bigger icon, trophy, metric chips, prominent score + accent glow) lifted above the list; ranks 2+ stay compact. Uses only already-fetched brief data, zero new i18n strings. (b298bda)
- Added: **web:** premium polish iter 14 - comfortable \>=40px touch targets for pill/chip controls on touch devices. Scoped to (hover:none) + .rounded-full so desktop sizing and full-width flex rows are untouched. App-wide. (d0fe3dd)
- Changed: **search:** localize the /search landing into all 30 languages (ef1cfda)
- Changed: **web:** premium polish iter 4b - remove dead off-brand LEVEL\_COLORS array (exported but unused; factLevel/levelLabel/factDescriptor never consume it). One colour language = ACCENTS, no stray palettes. (a0f0596)
- Added: **web:** premium polish iter 4 - unify air-quality colour language. AQ\_COLORS + the AQI scale gradient now derive from the shared ACCENTS palette (good/mod/warn/bad/extreme) instead of off-brand Tailwind hexes, matching the AQI marker, the Pollen risk ramp, and the rest of the app. (ace805d)
- Changed: **news:** translate news ranking headers + topic leads into all 30 languages (5c1193d)
- Added: **web:** premium polish iter 7 - complete chart draw-in animations. HeatStrip cells grow up in a staggered left-to-right reveal; WindRose petals bloom in (scale+rotate settle). Sparkline/BarSeries/Gauge already animated. Reduced-motion safe, shared primitives → app-wide. (eba204b)
- Added: **web:** premium polish iter 6 - interactive pill/button microinteractions (hover lift+glow, press settle scale 0.97, accent focus-visible ring) scoped to a/button.inset-surface; static recesses untouched. App-wide. (a5fe903)
- Added: **web:** premium polish iter 3 - global .metric-tile pressed state (subtle settle) + keyboard focus-visible ring in the live weather accent (--accent-now); app-wide, identity-preserving. (57d78a1)
- Added: **web:** premium polish iter 5 - extreme-heat/very-high accent is now a CALM breathing glow (soft red drop-shadow flare → ~2s rest) instead of an opacity blink. Value stays fully readable; app-wide via .skycast-alarm. No flashing. (74458c3)
- Changed: localize FAQ heading (30 langs) + all SEO breadcrumb aria-labels (audit) (bc6a195)
- Changed: complete lbl.unavailable across all 30 locales (green the coverage gate) (26423c0)
- Changed: **seo:** localize the 4 city-page section aria-labels (30 langs) (570d4b3)
- Added: **web:** unify cards iter 7 - aviation (Flugwetter) wind stat tiles adopt the shared .metric-tile glass look with a corner glow in the accent colour; the alert pulse ring is preserved. (d32c635)
- Added: **web:** unify cards iter 6 - severe-weather warning cards adopt the shared .metric-tile glass look with a corner glow in the alert severity colour. (a73fb99)
- Changed: **seo:** localize the Dust pollutant label + air-quality-index aria-label (30 langs) (72dc26b)
- Added: **web:** unify cards iter 5 - history overview stat tiles adopt the shared .metric-tile glass look (corner glow in the accent colour, larger value), matching the home/city tiles. (ff9888d)
- Changed: **seo:** translate secondary-page chrome into Turkish, Croatian, Arabic, Persian (51c1c9e)
- Added: **web:** unify cards iter 4 - climate record tiles adopt the floating-glass look (inline, overflow-safe so the hover tooltip is not clipped) + card-interactive hover, matching the metric-tile system. (ab713bc)
- Changed: **seo:** translate secondary-page chrome into Latvian, Lithuanian, Hungarian (5d77303)
- Added: **web:** unify cards iter 3 - pollen allergen cards adopt the shared .metric-tile glass look (corner glow in the risk colour) while keeping the pollen risk scale + LevelBar viz. (16ab27e)
- Changed: **seo:** translate secondary-page chrome into Finnish, Estonian, Icelandic (27b7f6b)
- Added: **web:** unify cards iter 2 - air-quality pollutant cards adopt the shared .metric-tile glass look (corner glow, larger value) while keeping the semantically-correct AQI green-\>red colour scale + LevelBar viz. (dabf211)
- Changed: **seo:** translate secondary-page chrome into Swedish, Norwegian, Danish (10e86c3)
- Added: **web:** unify cards iter 1 - city page facts adopt the premium tile system (shared .metric-tile glass utility, per-metric category colour + icon, natural-language badges via factDescriptor incl. new temp/uv descriptors, calm status palette). Matches the home hero. (c5919c9)
- Changed: **seo:** translate secondary-page chrome into Romanian, Catalan, Greek (24d364a)
- Changed: **seo:** translate secondary-page chrome into Russian, Ukrainian, Bulgarian (9f3133d)
- Changed: **seo:** translate secondary-page chrome into Polish, Czech, Slovak, Slovenian (207c939)
- Added: **web:** premium cards iter 6+7 - visual hierarchy. 4-col responsive grid (dense flow); Wind + UV become wide (col-span-2) prominent cards with larger values, the rest stay compact - important metrics get more space. (9be886a)
- Fixed: **seo:** localize Country/RegionHub section aria-labels (audit follow-up) (c2cbc32)
- Added: **web:** premium cards iter 3+4 - unique per-metric visualizations (wind compass w/ direction arrow, humidity & cloud progress rings, pressure mini trend chart, UV risk-gradient scale, visibility distance scale) via new MetricViz; visibility never empty (Unavailable fallback, lbl.unavailable en/de). (ae8e88c)

## 2026-06-24 (pre-versioning) — 2026-06-24

- Added: **web:** premium cards iter 2 - depth & glassmorphism. Metric tiles become floating glass panels: neutral hairline (~60% dimmer than the tinted outline), top-lit reflection gradient, inset top highlight + soft drop shadow, light backdrop blur; hover lifts with an accent glow. (e4c9ede)
- Added: **web:** premium cards iter 1 - simplify palette (cyan/blue/purple + temp-orange/humidity-turquoise; secondary metrics white) and replace technical Low/Normal/High badges with natural-language descriptors (Light Wind, Comfortable Air, Above Average) in 7 locales; calm badge palette (neutral, amber only for high, red for very-high). (2fabb27)
- Added: **web:** premium metric tiles (home hero) - per-metric category colour language (wind cyan, humidity turquoise, pressure blue, UV purple, cloud light-blue, …), larger category-tinted icons, stronger tile separation (tinted border + corner glow) + hover lift glow, roomier padding, directional status badges (up/down/normal). (cfe1888)
- Fixed: **seo:** native digits in seoDict summary/FAQ templates + RTL details arrow (183d736)
- Fixed: **seo:** locale-native digits + RTL polish across SEO pages (audit follow-up) (abfae04)
- Added: **web:** shared film-grain texture on the page background (same --grain noise the glass cards use, low opacity) - unifies page + card material and kills banding on the large gradient. (7962531)
- Added: **web:** vignette fades to the app base token (color-mix var(--color-bg)) instead of off-palette black, and a touch softer - edges stay colour-cohesive with the page and cards. (5466091)
- Added: **web:** harmonize page background with cards - weather hue stays in the top band, the gradient then settles into the app base tokens (--color-bg-soft -\> --color-bg), the same navy family the glass cards are built on, so page + cards read as one cohesive surface. Panel opacity unchanged (contrast-safe). (c565a11)
- Fixed: **seo:** server-render dir=rtl for Arabic/Persian SEO pages (e2c4527)
- Added: **seo:** translate the best-weather ranking headings into all 30 languages (4cb37ff)
- Added: **seo:** localize the SEO city pages into all 30 languages (was 7) (df4b137)
- Added: **city:** staggered entrance for the live card stack (9daed19)
- Added: **city:** hide the pollen link where there is no pollen data (5098849)
- Added: **copilot:** count-up the outdoor-conditions score gauge (gauge consistency) (db4f636)
- Added: **cards:** count-up the humidity + visibility readings (consistency) (8ac7e8a)
- Added: **cards:** barometric pressure trend + visibility day-range (hourly data) (147abca)
- Maintenance: **version:** switch scheme to 1.0.94 (no version part may exceed 99) (6b8cad9)
- Added: **cards:** count-up gauges, dew-point comfort, gauge explainers, localized aria (d3136a4)
- Added: **wind:** richer, professional wind compass — radar sweep + needle sway + count-up (571ba78)
- Fixed: **i18n:** the URL's language segment is the source of truth on SEO routes (4647526)
- Changed: **city:** localize the next-24h chart's label + peak-rain line (407410c)
- Fixed: **seo:** show each SEO place page's own city in the header (ae4cb5e)
- Added: **copilot:** always-on radar sweep on the outdoor-conditions gauge (da4fd2e)
- Added: **ui:** wind min/max tooltip, hPa explainer, locale-clock hour ticks, pollen grid (a353021)
- Added: **stats:** fix flat-0% precip tab + add per-day hover tooltips (all 3 tabs) (a8c414e)
- Added: **city:** nearby section prefers towns whose weather DIFFERS from the page city (8ccf2fd)
- Fixed: **header:** never flash the San-Francisco default place on first paint (315ebd5)
- Fixed: **i18n:** switching language on an SEO page re-localizes the whole page (a8c5048)
- Fixed: **city:** next-24h chart shows the city's LOCAL time, not UTC (f94b6f7)
- Added: **copilot:** weather-specific activity ideas across all conditions (30 locales) (3c9f38b)
- Added: **copilot:** richer hourly outdoor strip (score bars + temp line + window band) (ee7c35b)
- Fixed: **city:** 16-day precip % no longer shows 0% on rain days (ed22c27)
- Fixed: **warnings:** stop cross-city severe-weather matches (Frankfurt am Main vs Oder) (e3b6fba)
- Added: **city:** add air-quality, copilot advice & severe-weather cards to city page (483ab5d)
- Added: **city:** port the dashboard gauge cards onto the SEO city page (a56a458)
- Added: **city:** nearby-cities chips show each city's live temperature (a18ec22)
- Added: **alarm:** finish hot-temp alarm sweep + drop the Ctrl-K search badge (a80b3ba)
- Added: **about:** fully localize the About page to all 30 languages (7c048ef)
- Fixed: **ui:** wrap the "best weather today" criteria chips (no clipping at any width) (4c56918)
- Fixed: **location:** use precise browser geolocation on load, not just IP (84fcde1)
- Fixed: **db:** is\_shadowed flag (default-correct) instead of is\_primary (f06a147)
- Added: **db:** load full ~5M places + Postgres SEO resolver foundation (it3/it4) (8608a8d)
- Added: **air-quality:** dust pollutant + prominent dominant-pollutant callout (dfe0311)
- Added: **pollen:** aggregate overview + hide the menu entry outside Europe (325b1f5)
- Added: **deploy:** containerize app + nginx edge proxy, 3-tier topology (it2) (13a17fb)
- Added: **icon:** fuller animated coverage of worldwide weather states (11c31f8)
- Added: **bg:** animated background + menu accent follow the viewed location's weather (12c64a1)
- Added: **map:** serve /api/map/\* from Postgres (it2) (6020b2a)
- Added: **db:** Postgres place store — schema, pool, loader, compose (it1) (a56555c)
- Added: **about:** drop third-party provider names, polish the copy (89bc458)
- Added: **404:** richer, more animated not-found page (6e8d45d)
- Added: **faq:** detailed, nicely-phrased city FAQ answers in all 7 SEO languages (fccf227)
- Added: **bg:** vivid, distinct weather background colour per condition (d1b6510)
- Performance: **api:** cache live-weather routes for 15 minutes (e90b5c0)
- Added: **map:** select worldwide cities server-side from places dataset (f69de9b)
- Added: **alarm:** dashboard 'very high' pill + hourly-strip highs blink (57c66d4)
- Fixed: **footer:** compact two-column SEO footer on phones (38cf27c)
- Added: **countries:** alternate the order on each open + Israel always last (46ee893)
- Fixed: **flags:** resilient flag loading worldwide + blink travel warnings/highs (9936e07)
- Added: **alarm:** hot temps red+blink on map, outlook, travel, hourly + AQI very-high badge (2/2) (8d46f99)
- Added: **alarm:** hot temps red+blinking across dashboard, city page & rankings (1/2) (b50d4b0)
- Added: **city:** 'best weather today' worldwide / Europe / nearby sections (cd495cd)
- Added: **ui:** colored+animated nav menu, hot-temp blinking alarm, animated city hero icon (88e7d37)
- Added: **city:** expandable 16-day rows with full per-day weather detail (aecda5a)
- Maintenance: **web:** fix FAQ brand casing + remove unused DayHiLo component (718f0d3)
- Changed: **404:** localize the branded not-found page to all 30 locales (loop iter 26) (281ad48)
- Changed: **best-time:** header entrance + best-month chip pop (loop iter 24) (45490ae)
- Changed: **country hub:** pill hover-lift on best-weather/region/airport links (loop iter 22) (c9f6649)
- Changed: **news ranking:** gold/silver/bronze top-3 ranks (loop iter 21) (c281694)
- Changed: **dashboard tooltip:** condition on the 24h precip bars too (loop iter 20) (cca138f)
- Changed: **dashboard tooltip:** add the hour's weather condition to the 48h heat strip (loop iter 19) (3bc8fa3)
- Changed: **faq page:** header entrance + onward-pill hover-lift (loop iter 18) (c74cac1)
- Changed: **outdoor:** header entrance + onward-pill hover-lift (loop iter 17) (234838d)
- Added: **404:** branded not-found page (loop iter 16) (51414f8)
- Changed: **search:** entrance + popular-pill hover-lift + button press (loop iter 15) (1f86001)
- Changed: **maps landing:** CTA lift + animated feature cards + pill hover (loop iter 14) (839ac52)
- Changed: **about:** staggered fade-up entrance for the About sections (loop iter 13) (aeb713d)
- Changed: **animated-bars:** hover-brighten the monthly diagram (loop iter 12) (2553277)
- Changed: **airport:** animated flight-condition facts + pill hover-lift (loop iter 11) (f9bdf95)
- Changed: **weather-records:** animated extremes + podium temp ranking (loop iter 10) (fc13b3d)
- Changed: **faq:** smooth answer-reveal on open across every FaqList page (loop iter 9) (24c2954)
- Changed: **region-hub:** localized city names + staggered entrance + hover-lift (loop iter 8) (702acb7)
- Changed: **rankings:** staggered fade-up entrance on best-weather + activity rows (loop iter 7) (c0b21c0)
- Changed: **seo-footer:** subtle slide-on-hover for every footer link (loop iter 6) (db1d626)
- Changed: **event-weather:** staggered entrance + styled tooltips (loop iter 5) (0303244)
- Changed: **activity-ranking:** podium top-3 + hover lift, matching best-weather (loop iter 4) (a0795c9)
- Changed: **best-weather:** podium-coloured top-3 ranks + hover lift (loop iter 3) (14ea044)
- Changed: **compare:** animated score bars + winner accent + staggered rows (loop iter 2) (c19ab6e)
- Performance: **charts:** memoize Sparkline geometry + faster CountryCities stagger (modernization loop iter 1) (23828d5)
- Changed: Air quality / Pollen / Best weather entries → the user's current location (9508c99)
- Changed: /countries + /country: temps for all, popularity sort, crisp render; best-weather city pool + country i18n (a131722)
- Changed: add 'Cities nearby' strip at the bottom of the overview (2feff95)

## 2026-06-23 (pre-versioning) — 2026-06-23

- Changed: Localize the /compare page (client CompareView, 30 locales) (8443c02)
- Changed: City weather page: add sunrise/sunset/daylight (dashboard parity) (649b2bf)
- Changed: Localize EN SEO routes for the app language (title + body) via locale redirect (fe12eed)
- Changed: Best-weather rankings: animated weather icons + richer data per card (2044fc2)
- Changed: Fix /countries hydration mismatch (Intl.DisplayNames Node≠Chrome ICU) (3c10d79)
- Changed: SEO server fetches fall back to MET Norway on Open-Meteo 429 (2501377)
- Changed: Interactive /countries + /country + 404 fix + footer/countries i18n (30 locales) (22d57d3)
- Changed: SEO footer: localized + rotating cities/countries per refresh & view (b9860c2)
- Changed: Event pages: localized content + event-period climatology (Tasks 3+4) (152f0e6)
- Changed: UX consistency: uniform travel cards + uniform metric-tile status pills (56cf7c0)
- Changed: SEO iter K (close all 12 residual A+ blockers from the final re-eval) (970527d)
- Changed: SEO iter I+J (meta + hreflang → A+): matching Twitter cards + og:locale:alternate (f49e9f5)
- Changed: SEO iter H (linking → A+): de-orphan activity + news families, airport onward edge (7587e25)
- Changed: SEO iter G (content/E-E-A-T → A+): noindex gates + notFound + provenance on climate/best-time (e50280a)
- Changed: SEO iter F (jsonld → A+): BreadcrumbList matches every page's visible nav (b14bf04)
- Changed: SEO iter D (hreflang/crawl→A): sitemap hreflang alternates + SSR-correct subtree lang (fcfc10e)
- Changed: SEO iter E (linking B+→A): region + airport tiers on country hub, /countries index (dd0c484)
- Changed: SEO iter C (content/E-E-A-T B+→A): About page, WebPage(dateModified+publisher), visible sources (3113cc6)
- Changed: SEO iter B (jsonld B+→A): localized JSON-LD URLs + BreadcrumbList on every family (6eca461)
- Changed: SEO iter A (meta A-→A, jsonld+content foundation): entity graph, brand casing, canonical, og:locale (49e48f7)
- Changed: SEO CRITICAL (crawl): fix Next 16 empty-sitemap bug + lastmod + trailing-slash (01b14c8)
- Changed: SEO linking: country hubs link weather-records (EN-only family) (481104b)
- Changed: SEO linking: city pages now contextually link ALL their secondary types (1d62dc2)
- Changed: SEO fix (internal linking): give the vertical families real inbound links (d8b553a)
- Changed: SEO fix (JSON-LD + metadata): localized place URLs, FAQ in DOM, app-view titles (6956ccf)
- Changed: SEO fix (hreflang): make the per-locale \<html lang\> actually work (ff49129)
- Changed: SEO fix (thin-content): close the 3 noindex-gate holes from the eval (eed8a48)
- Changed: Backend migration 6/6: Copilot LLMs through the backend (keys server-side only) (4feefc7)
- Changed: Backend migration 3/n: web atlas + meteoalarm + tile proxy through the backend (a30e6a8)
- Changed: Backend migration 2/n: route met.no, RainViewer radar + BigDataCloud through the backend (cb8f539)
- Changed: Backend migration 1/n: route all Open-Meteo access through the Java backend (gated) (c2992b0)
- Changed: Dashboard hero grid: per-value status levels (low/normal/high/very-high) (c1c3a32)
- Changed: OutdoorBoard /100 labels + fully localized news H1/lead (12dfd33)
- Changed: Header shows the page's city + country flag on deep-link arrival (53beaad)
- Changed: News pages: 30 cities, localized modern table, high/low + wind, blinking heat alarm (b7fcc17)
- Changed: Air-quality + pollen status levels, clickable ranking cards (a584bf3)
- Changed: SEO fix 4/4: crawl-path footer (static) + noindex gate for thin secondary pages (7270e99)
- Changed: SEO fix 3/4: render FAQ content so FAQPage schema matches the DOM (#2) (777bd2f)
- Changed: SEO fix 2/4: per-locale \<html lang\> + sitemap gaps (66ebe4b)
- Changed: SEO fix 1/4: title double-brand, alias canonicals, localized JSON-LD URLs, NewsArticle (1c960e0)
- Changed: SEO city pages: airport flying-plane animation + interval-coloured fact cards (a3ed6ac)
- Changed: SEO city pages: animated colored weather icons + per-day wind range in 16-day list (20aabcb)
- Changed: SEO coverage: deep village coverage extended to 57 countries worldwide (1.15M places) (1215670)
- Changed: SEO Sprint 8: /maps/\<layer\> + /news/\<topic\> (final route families) (2dc787a)
- Changed: SEO Sprint 7: /history/\<city\> + /weather-records/\<country\> (b15049b)
- Changed: SEO coverage: 234k -\> 631k places (deep village coverage for 10 countries) + perf (8a3eda3)
- Changed: SEO Sprint 6: /event-weather/\<event\> (Oktoberfest, F1 Monaco, World Cup) (1041c38)
- Changed: SEO Sprint 5: auto-generated city weather FAQ pages (6efa63b)
- Changed: SEO Sprint 4: /climate/\<city\> + /best-time-to-visit/\<place\> (cf298dd)
- Changed: SEO Sprint 3: airport alias + ski + beach verticals (dcb30a2)
- Changed: SEO Sprint 2: forecast time-variants + bare /weather/\<city\> (ca25871)
- Changed: SEO Sprint 1: outdoor activity scores + global activity rankings (257f4a3)
- Changed: iter52 Climate: recompute button next to 'Berechnet vor X' freshness pill (0f54f3d)
- Changed: iter51 'Bestes Wetter heute' widget: bigger pools + multi-criteria sort + details (0e662a7)
- Changed: iter50 SEO Phase 4: native-review fixes for secondary-page translations (2960481)
- Changed: iter49 SEO Phase 4: localize country + region-hub + best-weather pages (6db83f5)
- Changed: iter48 SEO Phase 4: localize air-quality + pollen pages (de/es/fr/it/pt/nl) (cea1215)
- Changed: iter47 SEO: region-hub pages /weather/\<country\>/\<region\> (56862f4)
- Changed: iter46 Sprint Perf: map label-overlap O(n²) -\> O(n) spatial hash (#27) (268425b)
- Changed: iter45 Sprint alte Wünsche: explicit rank numbers on the Travel ranking (dbf7037)
- Changed: iter44 Sprint alte Wünsche: modernize remaining content native tooltips (915cf4f)
- Changed: iter43 Sprint a11y: flight-category aria (#22) + HourlyStrip focus (#29) (7ce49e9)
- Changed: iter42 SEO: sitemap indexes region-qualified same-name twins (fb93c0f)
- Changed: iter41 SEO: resolver — exonym routes + region disambiguation + region-aware canonical (07df699)
- Changed: iter40 SEO: dataset adds admin1 region slugs + 88k exonym aliases (bef28bf)
- Changed: iter39 SEO Phase 4: apply native-speaker review fixes to SEO translations (a777237)
- Changed: iter38 SEO Phase 4b: multi-language city pages (/\<lang\>/weather/...) + hreflang (f60c3fe)

## 2026-06-22 (pre-versioning) — 2026-06-22

- Changed: iter37 SEO Phase 4a: richer city pages (interactive hourly chart + AQI section) (f5beaed)
- Changed: iter36 SEO Phase 3c: sitemap + cross-links for rankings/compare (7498b06)
- Changed: iter35 SEO Phase 3b: /compare/\<a\>-vs-\<b\> side-by-side city comparison (24e4682)
- Changed: iter34 SEO Phase 3a: batched brief-fetcher + /best-weather/\<region\> rankings (c7e893e)
- Changed: iter33 SEO: index every town & village worldwide (GeoNames cities500, 234k) (a9fecc9)
- Changed: iter32 SEO: sitemap covers every page type (cities+countries+airports+AQI+pollen) (7108ac6)
- Changed: iter31 SEO: pollen forecast pages /pollen/\<city\> (117a3b2)
- Changed: iter30 SEO: air-quality pages /air-quality/\<city\> (023fc18)
- Changed: iter29 SEO: airport weather pages /airport/\<iata\> (flight category) (d7a51b7)
- Changed: iter28 SEO: country hub pages /country/\<country\> (c5de973)
- Changed: iter27 SEO: airport dataset (8.6k, from airwatch) + resolver (710dd52)
- Changed: iter26 SEO: JSON-LD structured data on city pages (breadcrumb + place + FAQ) (118b91b)
- Changed: iter25 SEO: chunked sitemap of all city pages + SSG for top cities (ef94d3e)
- Changed: iter24 SEO: city weather page /weather/\<country\>/\<city\> (SSR + metadata + ISR) (c6a483f)
- Changed: iter23 SEO: server-side forecast loader for SSR/ISR pages (89694e4)
- Changed: iter22 SEO: location slug resolver (foundation for city weather pages) (a87c1d9)
- Changed: iter21 outlook: modern Tip on the layer-selector buttons (native title) (696e25f)
- Changed: iter20 copilot: modern Tip on the new-chat + scroll-to-latest buttons (36ed20c)
- Changed: iter19 travel: modern warning tooltip with the actual cause (not native title) (f78fbdc)
- Changed: iter18 typing: explicit air-quality + marine response shapes (typingsPlan #6) (72bb178)
- Changed: iter17 typing: explicit Open-Meteo forecast response shapes (audit rank 45/typingsPlan #6) (0a9d8f8)
- Changed: iter16 typing: ClimateFetchError carries HTTP status (audit rank 99) (eb5e88c)
- Changed: iter15 typing: copilot 429 body uses shared RateLimitedResponse (rank 19) (0d7a36c)
- Changed: iter14 perf: roll out cached dtf() to all inline DateTimeFormat sites (rank 88) (d977592)
- Changed: iter13 perf: cached Intl.DateTimeFormat helper, applied to longrange (rank 88) (7e96462)
- Changed: iter12 perf: Sidebar rows as render helpers, not inner components (rank 25) (287dfb5)
- Changed: iter11 longrange: label the peak-precip marker (audit rank 37) (4135f39)
- Changed: iter10 i18n: native quality fixes from per-locale review (7 locales) (1b64c83)
- Changed: iter9 history: rain vs snow split (audit rank 61) (b2b0d4c)
- Changed: iter8 history: surface the condition mix (audit rank 59-60) (c8ab4d2)
- Changed: iter7 typing: type + harden the revgeo lookup (audit rank 12, 42) (abebe76)
- Changed: iter6 typing: type the RainViewer /api/radar response (audit rank 6) (17b581f)
- Changed: iter5 climate: guard YTD zero-state + freshness template (audit rank 69, 71) (81ab183)
- Changed: iter4 typing: shared API error/response envelope (typingsPlan #1) (4a82af4)
- Changed: iter3 aviation: clamp category-strip index (audit rank 3, high) (40f155a)
- Changed: iter2 aviation: live wind-field streaks on the runway diagram (161b98d)
- Changed: iter1 aviation: Flugkategorie hero — animated ceiling/visibility threshold scales (8aa6360)
- Changed: precompute the brief server-side + 'calculated N min ago' freshness (3d5bbaa)
- Changed: bring the landing card alive — animation + more data (design-panel plan) (0c439f3)
- Changed: responsive search field — grows with the viewport + ⌘K/Ctrl-K hint (8a2c907)
- Changed: fix subtitle i18n + hide future anomaly months + multi-date records (378e4d5)
- Changed: localize the longrange 'vs \<day\>' connector (sweep iteration 2) (f8f16aa)
- Changed: 3 more records — warmest night, coldest day, biggest swing (ec418ca)
- Changed: reword page subtitle for the last-10-year baseline (30 locales) (425f5ad)
- Changed: baseline = last 10 years (not fixed 1991-2020), records over that window (0eca9bb)
- Changed: localize climate 'd' (days) + 'vs Ø' tokens across 30 locales (bb6a6b3)
- Changed: always scroll to the latest answer on a new message (5e213a2)
- Changed: 10 new suggestion prompts (geography/swimming/time-range) × 30 locales (e6e7f08)
- Changed: detailed answers + freshen suggestions after every reply (50d5686)
- Changed: modern Tip (portal) replacing native title= — FavoriteStar + language (0672bb2)
- Changed: revert per-card temp chips (overlap) + show day wind range on WIND card (7c93fe6)
- Changed: day low/high (DayHiLo) chip on every metric card (bb691c9)
- Changed: portal the HoverTip (stat tiles) + WindRose chips too (ad19385)
- Changed: render chart/gauge scrub chips in a body portal (no card clipping) (192ef97)
- Changed: dual-line renewable tooltip + copilot answers geography too (352d061)
- Changed: widen tooltip-flip clearance to 100px (covers the 128% above-offset) (c695a24)
- Changed: per-petal hover tooltips + HoverTip auto-flip (ccca7a5)
- Changed: auto-flip scrub tooltips below near a card top + climate fixes (fd23891)
- Changed: show today's low/high in the hourly-forecast header (e6cea45)

## 2026-06-21 (pre-versioning) — 2026-06-21

- Changed: labelled role=group instead of role=img on the interactive canvas (b79fe0b)
- Changed: map+aviation: antimeridian-safe city pills + localized QNH hours-ago axis (95da246)
- Changed: a11y+i18n+motion: tap targets, imperial precip units, paused travel clocks (5cc423a)
- Changed: heatmap aria-label names the active layer (not always 'temperature') (0c2a7cd)
- Changed: a11y+i18n: chart accessible names across pro/history/dashboard + severe unit system (ae4986b)
- Changed: review fixes — reactive reduced-motion gate + drop unused param (58986ac)
- Changed: CountryMap depth + true crossfade (P6) (39fedc7)
- Changed: ambient layer motion — rain veil + drifting overcast (P3-P5) (6f735f2)
- Changed: banded broadcast rasters — temp isotherms + alpha-as-quantity precip/clouds (P0-P2) (0d65446)
- Changed: always-legible place labels — country names zoomed out, nearby cities zoomed in (dae4f45)
- Changed: modern temperature (+cloud) field — smooth IDW raster, bold vivid ramp (4e9acb8)
- Changed: pills follow the active layer + bolder red temps + clearer wind motion (cdad4df)
- Changed: switchable map layers — temperature / precipitation / clouds / wind (7a9c4ab)
- Fixed: **stats chart:** draw the trend lines complete (drop the pathLength reveal) (2bb0a41)
- Fixed: **data:** misleading estimations across severe / alerts / longrange / copilot (b9134db)
- Fixed: **data:** times/days shown in the LOCATION's zone, not the viewer's (cross-zone double-shift) (f3799ba)
- Changed: rain nowcast shows recent OBSERVED rain, not just the (empty) forecast (15fd536)
- Changed: stats chart — draw curves fully, no clipping or label overlaps (b30a6d9)
- Changed: animated wind compass (WindCard redesign) (22ea37c)
- Changed: modern features — shareable URL state, sticky choices, animated style cross-fade (f6d8430)
- Changed: apply adversarial-review fixes (mobile overlaps, perf, a11y, i18n, errors) (cdab78f)
- Changed: World "best weather" tab excludes European cities (6928593)
- Changed: merge radar + cities into one unified weather map with many basemap styles (89157c0)
- Changed: prevent city-pill overlaps in every rotation phase (all countries) (28a5bd6)
- Changed: move focal day-summary off the map into the controls row (36c3c0e)
- Changed: rename the German /flugwetter route to English /aviation (e346db5)

## v0.4.1 — 2026-06-21

- Fixed: **outlook:** top-edge city labels no longer clip or hide under the header (4cc882d)

## v0.4.0 — 2026-06-21

- Added: **outlook:** shareable per-country/day routes /outlook/\<cc\>/\<day\> (c4781ac)

## v0.3.2 — 2026-06-21

- Added: **outlook:** full city labels + richer rotating city pool (c1124f6)

## v0.3.1 — 2026-06-21

- Added: **i18n:** polish the EN + DE view-header copy (537c549)

## v0.3.0 — 2026-06-21

- Added: single-source app version (server + client), v0.3.0 (c2fdd46)

## 2026-06-20 (pre-versioning) — 2026-06-20

- Fixed: tooltip tap opens (not toggles) + cloud-deck tooltips (31c40c1)
- Added: touch-tap tooltips on climate tiles + gauges (3a41719)
- Added: touch-tappable tile tooltips (HoverTip) + delta consistency (184856f)
- Added: **flugwetter:** make the runway diagram interactive (fa56929)
- Added: **flugwetter:** tooltip consistency pass to 1.x (e3ff31c)
- Added: anomaly-hero touch/keyboard scrub + sparkline tooltip edge-flip (7704e26)
- Added: **longrange:** touch + keyboard + a11y on the spine & cone scrubbers (4726c23)
- Added: **climate:** hover/focus tooltips on degree-day, threshold & record tiles (4ff7f12)
- Added: **flugwetter:** hover/focus tooltips on perf + wind tiles, aloft shear (ffcf63e)
- Added: **longrange:** vs-start trend delta on the cone tooltip (c2b3468)
- Added: **ui:** first-class delta line in tooltips + always-visible swatch (da92f2b)
- Added: **severe:** hover/focus tooltip on the storm-motion compass (f627ed6)
- Added: **flugwetter:** rich aloft-row card + category limiter descriptor (51e180a)
- Added: **flugwetter:** make the QNH pressure sparkline interactive (ecfb0d0)
- Added: **ui:** hover/focus tooltips on gauges (9f31202)
- Added: **ui:** touch + keyboard + a11y for the scrub charts (8fc4da2)
- Fixed: **longrange:** use skill-horizon index, not a nonexistent ConeDay.beyondSkill (4248019)
- Fixed: **longrange:** skill-aware precip sub + cone tooltip accent/spread label (01e0fb7)
- Added: **climate:** move the anomaly-hero tooltip to the shared card (05aa84b)
- Added: **longrange:** personalized cone/spine/precip tooltips (b7212d9)
- Added: **climate:** cross-referenced normals + per-year trend tooltips (e76f7bd)
- Added: **severe:** personalized tooltips on the convective/nowcast/timeline charts (dc07214)
- Added: **flugwetter:** personalized forecast-timeline tooltips (395070f)
- Added: **ui:** shared personalized tooltip card for all chart primitives (7883b8a)
- Added: **longrange:** mark the wettest day on the precip-probability axis (8ef8bd5)
- Added: **severe:** spring-pop the active-warnings count badge (ddc0a61)
- Added: **flugwetter:** sliding highlight on the category ladder (fbe1c83)
- Added: **climate:** count-up the decadal trend slope (00fd15f)
- Added: **severe:** mark the peak hour on the severity timeline (ff7c3bd)
- Added: **flugwetter:** alert pulse on a strong gust factor (734130b)
- Added: **longrange:** shimmer the AI narrative while it is thinking (d15681e)
- Added: **climate:** mark the current month on the normals strip (203e967)
- Added: **severe:** pulse the tier label on a HIGH hazard (75558cb)
- Added: **flugwetter:** alert pulse on a high density altitude (9a664b9)
- Added: **longrange:** live pulse on the skill-banner legend dots (c03b808)
- Added: **severe:** stagger the convective drivers + fade the driver line (fe2f873)
- Added: **flugwetter:** smooth winds-aloft arrow rotation (c32c031)
- Added: **climate:** count-up the climate-record values (e65a7e6)
- Fixed: **longrange:** localize the precip-probability date axis (5778101)
- Added: **severe:** smooth storm-motion needle rotation on bearing change (1bbdc5f)
- Added: **flugwetter:** cross-fade the forecast-timeline metric switch (557c109)
- Added: **climate:** year-vs-normal bar on threshold-day tiles too (97ebd9c)
- Added: **climate:** year-vs-normal comparison bar on degree-day tiles (4393671)
- Added: **longrange:** draw-in the confidence cone on mount (d078d41)
- Added: **severe:** fade-in the precip-nowcast headline on change (a420f89)
- Added: **flugwetter:** pulsing alert ring on out-of-limit wind components (327fb51)
- Added: **climate:** OLS trend line overlay on the decadal trend chart (d6efe94)
- Added: **longrange:** count-up the confidence gauge (5b327c5)
- Added: **severe:** count-up the convective + hazard gauge scores (e0c11b9)
- Added: **flugwetter:** staggered entrance for the performance tiles (185d19d)
- Added: **longrange:** cross-fade the AI/rule narrative on update (e30063d)
- Added: **severe:** staggered slide-in for active warnings (54b0ab8)
- Added: **flugwetter:** breathing glow on the flight-category badge (3a162d5)
- Added: **climate:** animated entrance on the records tiles (f0e1bd7)
- Added: **climate:** staggered entrance + hover lift on degree-day & threshold tiles (2a0b21a)
- Added: **severe:** animate the SPC ladder fill + storm-motion arrow draw-in (ef14d10)
- Added: **flugwetter:** smooth runway rotation when stepping the heading (6ac7be4)
- Added: **flugwetter:** staggered entrance animation on the winds-aloft stack (acaa602)
- Added: **severe:** animated staggered entrance + hover lift on hazard tiles (e5362db)
- Added: **longrange:** interactive scrub on the 16-day spine (1f61695)
- Added: **longrange:** interactive scrub on the ensemble confidence cone (d286205)
- Added: **climate:** full localized month in the normals chart tooltips (ce39259)
- Added: **climate:** localized full month names + interactive animated anomaly bars (b001b0b)
- Changed: **pro-views:** skeleton fidelity, native digits, reduced-motion, empty guards (8201b20)

## 2026-06-19 (pre-versioning) — 2026-06-19

- Fixed: **longrange:** ragged ensemble members, AI-narrative truncation + races (32f5413)
- Added: **longrange:** Langfristige Prognosen long-range view (/longrange) with AI narrative (306a669)
- Fixed: **climate:** period-match degree/threshold days + imperial bars + honest records window (e82a131)
- Added: **climate:** Historische Wetterdaten climatology view (/climate) (47bb037)
- Added: **severe:** Unwetter-Zentrale severe-weather center (/severe) + nav overflow (e17e0da)
- Added: **flugwetter:** professional aviation weather view (/flugwetter) (808b29a)
- Added: **history:** responsive Ruckblick view with charts, trends & 30-locale i18n (82094cb)
- Added: **web:** wire optional weather-API keys from .env (2e933b4)
- Tests: **web:** multi-location stress tests + fix edge-case bugs they found (5d98a10)
- Added: **history:** API + lib foundation for the 14-30 day weather history (5d44974)
- Fixed: **sidebar:** keep the active place's Favoriten/Verlauf temp in sync with the hero (a2c9381)
- Added: **briefs:** bounded MET Norway fallback so Travel lists still show cities under throttle (064be4b)
- Fixed: **dashboard:** stop the active hour tile's ring from being clipped at the top (50e7a02)
- Fixed: **dashboard:** size the 15-day list to its content (drop the empty card tail) (a176d0f)
- Fixed: **metno:** correct fallback hour times — keep UTC Z + thread the location's real IANA zone (df97f2b)
- Fixed: **metno:** align the fallback "current" reading to the actual current hour (840fa73)
- Fixed: **dashboard:** show "—" for gusts when they don't exceed the mean wind (honest on the met.no fallback) (06cd935)
- Fixed: **metno:** estimate UV index on the MET Norway fallback (was a misleading "UV 0") (7ab4978)
- Added: **api:** stale-while-throttled fallback for /grid, /briefs, /pro (resilience for all data views) (d6dc8cc)
- Added: **maps:** second adversarially-verified polish pass (overlays, streaks, cross-map UX) (4c1bc2c)
- Added: **maps:** adversarially-verified polish pass across all three map views (5f3dbc5)
- Added: **cities:** exact-location pins on the city weather map (3c76c76)
- Added: **outlook:** rotating city pool + exact-location pins on the map (5d4427e)
- Added: **outlook:** dominant national condition in the map header — iteration 7 (b5c97e2)
- Added: **dashboard:** warm/cool trend arrows on the 15-day list — iteration 6 (3b48a6c)
- Added: **cities:** thin the city-pill count on narrow viewports — iteration 5 (e18cce9)
- Added: **ux:** multi-view polish toward 1,5 — iteration 4 (4c17f07)
- Added: **travel:** per-category aggregate summary strip — iteration 3 (9e76772)
- Added: **map,outlook:** viewport briefing + legend mean — iteration 2 (aa2af3c)
- Added: **dashboard:** colored, animated weather icons in the best-cities list (0d52176)
- Added: **map:** quantitative radar legend (values + units, was light/heavy) (1b377db)
- Fixed: **dashboard:** cap + scroll the best-cities list on wide screens (f8b44cc)
- Added: **dashboard:** fill the empty mid-column with 48h heat ribbon + rain bars (af76ac2)
- Fixed: **dashboard:** proper 2/3-column layout across the tablet range (71aed30)
- Added: **pro:** directional wind rose + VPD optimal-range threshold band (a3559c6)
- Added: **pro:** aggregate 48h temperature heatmap + 24h precipitation bars (035062e)
- Added: **shell:** show current temperature beside each Favoriten/Verlauf city (3323cfd)
- Fixed: **ui:** spotlight card edge respects prefers-reduced-motion (4819091)
- Added: **travel:** shuffle category order per load; distance chips are rings (a6aed01)
- Added: **ui:** animated card borders — iteration 4 (outlook, maps, copilot chat) (989a407)
- Added: **ui:** animated card borders — iteration 3 (travel, pointer spotlight) (56d9f9d)
- Added: **ui:** animated card borders — iteration 2 (dashboard) (c33cae8)
- Added: **ui:** modern animated card borders — iteration 1 (/pro) (3540170)
- Added: **pro:** scrub tooltip shows value + time; sharper aviation estimate (97bc497)
- Fixed: **pro:** complete, unbroken forecast curves via d3-shape (f73d8b4)
- Added: **pro:** typed end-to-end contract for the Pro forecast (backend + frontend) (053ff19)
- Fixed: **chart:** keep StatsChart curve strokes crisp on wide screens (90a252f)
- Fixed: **responsive:** wider Copilot bubbles on phones, clamp CountryPicker dropdown (86eefaa)
- Changed: perf+polish(travel): lighter card hover, and stop printing the temp twice (d3eff15)
- Added: **pro:** 6h rain micro-curve on the Agriculture card (a438cfe)
- Fixed: **overlap:** TopBar actions, Copilot subtitle, AlertsCard title yield gracefully (ba673c7)
- Added: **pro:** add visibility + fog-spread trend curves to the Pro board (921063a)
- Fixed: **overlap:** mobile bottom-nav labels + map control collisions (7dd4c2e)
- Fixed: **travel:** card footer blurb no longer collides with the precip/wind stats (c3973a0)
- Performance: **pro:** only animate the 12 card glows on hover-capable devices (677da36)
- Fixed: **pro:** storm header collision, no-wrap stat values, intermediate lg grid (7a89af7)
- Added: **pro:** modern dual renewable-energy curve (solar + wind, 24h) (4850221)
- Performance: **charts:** memoize Sparkline geometry + replace the blurred glow path (e838656)
- Added: **travel:** colourful, lightly-animated category icons + a beach-fit icon (360e13f)
- Added: **travel:** collapsible category bar — one tidy row by default (adae0d5)
- Fixed: **dashboard:** metric tiles never narrower than their label (ca756dd)
- Fixed: **travel:** full city names, no badge/star overlap, cities before districts (856256c)
- Fixed: **dashboard:** worldwide "Nearby" on the overview card + radius-free empty copy (843f322)
- Added: **travel:** worldwide "Nearby" — real neighbouring towns for any location (2ba9641)
- Added: **forecast:** real feels-like for the met.no fallback instead of dry-bulb (5fa3b05)
- Fixed: **forecast:** met.no fallback showed daytime sky/icons at night (396ef99)
- Fixed: **forecast:** met.no fallback floored gusts at 0, below the sustained wind (64f9e08)
- Fixed: **dashboard:** show a dash, not a misleading "0 km", for missing visibility (486a997)
- Fixed: **forecast:** met.no fallback emitted an Intl-invalid timezone, crashing every time card (e439e52)
- Tests: **i18n:** guard distinct alert-hazard titles across all locales (9b2b2cd)
- Changed: **es,it,pt:** professional Spanish + Italian + Portuguese polish (71 strings) (0b2bd32)
- Changed: **uk,de,fr:** professional Ukrainian + German + French polish (76 strings) (c487b6f)
- Tests: **i18n:** extend scale guard to the ProBoard solar/wind intensity rungs (6ad3af6)
- Changed: **nb,pl,ru:** professional Norwegian + Polish + Russian polish (103 strings) (486e322)
- Fixed: **error:** log root-level crashes and show a quotable error id (19ed0d1)
- Changed: **sv,da,fi:** professional Swedish + Danish + Finnish polish (89 strings) (5c16ca1)
- Tests: **i18n:** guard against merged scale-label rungs across all locales (7f063bd)
- Changed: **is,nl,ro:** professional Icelandic + Dutch + Romanian polish (92 strings) (47eca6e)
- Added: **seo:** robots.txt, sitemap.xml and canonical metadataBase (1f9377a)
- Changed: **lv,et,ca:** professional Latvian + Estonian + Catalan polish (108 strings) (d2220fb)
- Added: **pwa:** installed-app shortcuts + stable manifest identity (cc4632f)
- Changed: **hr,sl,lt:** professional Croatian + Slovenian + Lithuanian polish (114 strings) (73e018d)
- Added: **meta:** branded Open Graph + Twitter share cards (54f5830)
- Changed: **hu,bg:** professional Hungarian + Bulgarian polish (62 strings) (84dc962)
- Changed: **sk:** professional Slovak polish across the app (33 strings) (a0eca00)
- Tests: **cn:** lock the class-name join helper behaviour (948c23b)
- Docs: **i18n:** correct the REVIEWED\_LOCALES comment (no phantom beta state) (57678bf)
- Changed: **cs:** professional Czech polish across the app (39 strings) (d06784e)
- Tests: **alerts:** cover the severe-weather AlertsCard (all-clear / heat / loading) (ddfdd3c)
- Tests: **travel:** cover warningScore (the Warnings-category ranking) (e962943)
- Changed: **el:** professional Greek polish across the app (44 strings) (8f041c4)
- Changed: fix+test(hourly): unclip the hour-detail captions + cover HourlyStrip (0602ecb)
- Tests: **metrics:** cover Pressure / Humidity / Visibility / Wind cards (d679fcd)
- Changed: **tr:** professional Turkish polish across the app (57 strings) (35acc3b)
- Tests: **sparkline:** cover the chart component (smooth path, fill, dots, scrub) (4f9d10c)
- Tests: **tenday:** cover the 15-day list incl. the always-on precip cell (27fac49)
- Tests: **travel-data:** full dataset integrity across all 16 lists (931b5a9)
- Changed: **fa:** professional Persian polish across the app (73 strings) (9d9310c)
- Tests: **countup:** cover the headline count-up component (d7a7dee)

## 2026-06-18 (pre-versioning) — 2026-06-18

- Added: **travel:** exclude your own city from the Nearby lists (0256cf6)
- Changed: **gauge:** expose gauges as role=meter with aria-valuenow/min/max (48f7fff)
- Performance: **pro:** halve the aurora animation load (24 -\> 12 blurred layers) (05534f5)
- Tests: **smooth:** cover the shared smoothPath curve helper (9054b22)
- Changed: **ar:** professional MSA polish across the app (95 strings) (a50f0bc)
- Added: **copilot:** 58-prompt suggestion pool (40 more complex weather questions) (155f929)
- Fixed: **dashboard:** consistent precip column + no clipped labels across sizes (7e6e9e6)
- Fixed: **topbar:** solid, scrollable language dropdown with a sticky header (e7a8745)
- Added: **travel:** dense "Nearby" pool (real towns) + 50–200 km distance filters (12a0711)
- Added: **copilot:** rotate the post-answer follow-up suggestions too (4773dbd)
- Added: **copilot:** rotating intro suggestion chips + a much larger prompt pool (75327ac)
- Fixed: **pro:** collapse the Marine card inland instead of a dead placeholder cell (550010d)
- Fixed: **pro:** honest zero-baseline chart scaling + attached breathing live-dot (a7cca78)
- Fixed: **pro:** stronger gauge track + real states instead of placeholder dashes (518bff7)
- Added: **dashboard:** Iteration 5 — upgrade the dashboard curves to match the Pro charts (9d69192)
- Added: **pro:** Iteration 4 — animated aurora card backgrounds (5c51d13)
- Added: **pro:** Iteration 3 — accent corner-glow per card (940b909)
- Added: **pro:** Iteration 2 — modern card styling (icon chips, equal heights, hover lift) (dc3fb6f)
- Added: **pro:** Iteration 1 — Revolut-style interactive real-time charts (9e107f0)
- Added: **pro:** smooth animated curves, sweeping gauges, count-up headlines on the Pro board (ba16f03)
- Changed: **i18n:** split the STRINGS dictionary out of i18n.tsx; rename misleading sec.tenDay (f24d5a0)
- Added: **travel:** live Warnings category, dynamic Hottest/Coldest, explorer favorites + temp badge (2785adc)
- Added: **travel:** per-category region filter (continents + Arab-world) with live counts (e6209c5)
- Fixed: **travel+i18n:** full WM host-city coverage, rating-consistent sort, 30 translation fixes (ba5c3ea)
- Added: **travel:** add Islands (Inseln) category (6841f53)
- Added: **travel:** Best-Weather card tabs (worldwide/Europe/nearby) + clickable rows & favorites; Hottest/Coldest/Party categories (1ec36f8)
- Added: **travel:** localized countries, WM year filter, Middle East/Africa/Asia tabs, warning fix (819e822)
- Added: **dashboard:** weather-aware animated sun/moon arc + responsive overview (8bbd502)
- Added: **travel+dashboard:** Nearby + Mountains travel tabs with per-city warnings; drop AI card from overview (51eefa8)
- Added: **dashboard:** surface outdoor-conditions advice cards on the overview (e077fb4)
- Added: **copilot:** persist conversation, New-chat + jump-to-latest, more chat polish (b6ef46a)
- Added: **copilot:** rate-limit countdown, dead-key handling, chat optimizations + tests (62c8583)
- Docs: **web:** multi-provider copilot setup, .env.example, gitignore (46a897a)
- Added: **web:** i18n (Persian copilot), UX (geo feedback, empty states), perf (6e6ec87)
- Fixed: **web:** resilience — AQ error state, stale/TTL cache, shared forecast deadline (f09109a)
- Fixed: **web:** a11y — severe-weather live region, severity contrast, hourly group (72a0e04)
- Fixed: **web:** security — strict IP-literal validation + abortable warnings route (3164324)
- Added: **web:** multi-provider copilot (Gemini/Groq/OpenRouter/Claude) with 429 failover (dca7773)
- Maintenance: **deps:** upgrade all dependencies to latest (incl. major) (617068e)

## 2026-06-16 (pre-versioning) — 2026-06-16

- Fixed: **web:** sync package-lock with @playwright/test so npm ci passes (220de3f)
- Maintenance: **web:** remaining changes (c1b1a00)
- Docs: **web:** ANLEITUNG + README; chore: gitignore dev/e2e artifacts (ba7c185)
- Tests: **web:** proxy/lib coverage + thresholds, Playwright scaffold, deps (705c2a2)
- Added: **web:** UX overhaul, error boundaries, PWA + offline service worker (1ee9c29)
- Added: **web:** favorites & search history with star toggle (65e3fa0)
- Added: **web:** travel mode — 100+ cities/category, batched fetch, ski season (ad3427d)
- Added: **web:** outlook maps — coastal islands, pinned cities, localized & modern pills (51ffacd)
- Added: **web:** full 30-language i18n, pluralization & localized city names (1993601)
- Added: **web:** server-side proxy for all external APIs + resilience + security (52f9479)

## 2026-06-12 (pre-versioning) — 2026-06-12

- Maintenance: **web:** bump version to 0.2.0 (b847f47)
- Maintenance: **web:** PowerShell dev scripts + ignore runtime artifacts (086d130)
- Added: **web:** Pro, Copilot & Travel view enhancements (32741d4)
- Added: **web:** dashboard detail & polish (2f561b1)
- Added: **web:** navigation & shell updates for the Staedtekarte (993bf5b)
- Added: **web:** satellite basemap by default + radar map refinements (a905639)
- Added: **web:** City Weather Map view (Staedtekarte) (6857280)
- Added: **web:** add Persian locale and extend i18n coverage (6bc2806)
- Added: **web:** data & API services for geolocation, warnings and batched forecasts (74fc418)

## 2026-06-09 (pre-versioning) — 2026-06-09

- Added: **web:** weather preview mode, reduced-motion a11y, instant hero (11e08ca)

## 2026-06-04 (pre-versioning) — 2026-06-04

- Maintenance: **web:** remove leftover i18n-extra \*.bak scratch backups (fb86423)
- Added: consolidate SKYCAST web + mobile into one monorepo (d57ec8b)
