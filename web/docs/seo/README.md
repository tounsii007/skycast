# SEO — Ansichten & Index-Umfang (Dashboards)

Zwei eigenständige HTML-Dashboards (kein Build nötig, einfach im Browser öffnen).

| Datei | Inhalt |
|---|---|
| [`ansichten-indexierung.html`](./ansichten-indexierung.html) | Karte **aller öffentlichen Ansichten** der Web-App, gruppiert nach Funktion (A–J), mit klickbarem `localhost`-Beispiel und Index-Status (INDEX / GATE / NOINDEX) je Route. |
| [`indexierte-seiten-zahlen.html`](./indexierte-seiten-zahlen.html) | **Wie viele Seiten/Städte indexiert sind** — aufgeschlüsselt nach Kontext (Seitentyp), Sprache und Land (Datei-Datensatz-Schätzung). |
| [`tiefenanalyse-db.html`](./tiefenanalyse-db.html) | **Tiefenanalyse gegen die echte Postgres-DB** — Index-Trichter, Länder-Objektive, Populations-Pyramide, gegatete Giganten, Empfehlungen. |
| [`tiefenanalyse-db.md`](./tiefenanalyse-db.md) · [`db-analyse-rohdaten.md`](./db-analyse-rohdaten.md) | Geschriebene Auswertung mit Erkenntnissen/Empfehlungen + alle SQL-Rohdaten. |

## Datenherkunft / Reproduzierbarkeit

- **Nicht-Stadt-Kategorien** (air-quality, pollen, travel/ski/beach/best-time, compare, airports, …): live gezählt aus den generierten Sitemaps des Dev-Servers, Chunk für Chunk:
  `GET /sitemaps/<kategorie>-<n>.xml` → `<url>`-Einträge summiert bis zum letzten Chunk.
- **Konstanten & Gates**: direkt aus dem Quellcode verifiziert —
  `src/lib/seo/sitemap-source.ts` (Kategorien, CHUNK, cityPathsAbovePop),
  `src/lib/seo/locations.ts` (`FULL_INDEX_COUNTRIES`, `cityIsIndexable`),
  `src/lib/seo/robots.ts` (pop-Gate), `src/lib/seo/forecast-variant.ts` (`VARIANT_MIN_POP`),
  `src/proxy.ts` (`SEO_LANGS`/`SEO_NATIVE`/`APP_VIEWS`), `src/lib/i18n.tsx` (`LOCALES`),
  `src/lib/travel-data.ts` (`SKI`/`BEACHES`).
- **Stadt-Bulk (`/weather`)**: 3.258.858 Orte — Zahl aus dem Datei-SEO-Datensatz-Header
  (`src/lib/seo/world-places.ts`: GeoNames cities500 + Admin-Sitze). Der Sitemap-Stadt-Bulk
  wird aus Postgres gestreamt; ist die DB nicht erreichbar, fällt der Sitemap-`cities-*`-Zweig
  auf 0 zurück, während die Seiten weiterhin aus dem Datei-Datensatz rendern.

## Kernzahlen (Stand der Messung)

- ≈ **5,0 Mio** kanonische indexierbare URLs (EN / x-default).
- **248** Länder/Territorien, davon **229** voll-indexiert; nur CN/IN/ID auf Einwohner ≥ 1 begrenzt.
- **34** SEO-Sprach-Oberflächen (EN x-default + 33 nativ `/<lang>/`).
- Ski **112** · Strand **685** · Beste Reisezeit ≈ **2.004** · Pollen/Luftqualität je **175.491** Städte (Einw. ≥ 500).
