# WetterGetter.de — Frontend

Premium Wetter-Dashboard (Dark-Luxury / Glassmorphism) auf Basis von **Next.js 15 ·
React 19 · TypeScript · TailwindCSS · Framer Motion · Lucide · Recharts**.

Liegt unter `wetter-getter-frontend/` und nutzt die vorhandene SkyCast-Infrastruktur:
die **weathervio**-Backend-Verträge (DTOs) und die **Postgres**-Ortsdatenbank (~5 Mio.
Orte).

## Schnellstart

```sh
cd wetter-getter-frontend
npm install
npm run dev          # http://localhost:3000  (oder: npm run dev -- -p 3055)
```

Standardmäßig lädt die App:

- **Wetterdaten** direkt von **Open-Meteo** (serverseitig, kein API-Key, kein CORS) —
  exakt die Upstreams, die auch das weathervio-Backend proxyt.
- **Ortssuche & SEO-Städteseiten** direkt aus **Postgres** (`skycast`-DB). Läuft der
  Docker-Postgres nicht, fällt die Suche auf die kuratierte Städteliste zurück.

### Datenquelle umschalten (weathervio-Backend statt Open-Meteo)

In `.env.local` setzen — dann laufen Prognose/Luft/Warnungen über das Spring-Boot-Backend
(identischer DTO-Vertrag):

```env
BACKEND_URL=http://localhost:8080/api/v1
```

Ist das Backend nicht erreichbar, greift automatisch der Open-Meteo-Fallback, danach
deterministische Mock-Daten — die UI rendert also immer.

### Postgres

Die App liest dieselbe DB wie das Backend (siehe Repo-Root `docker-compose.yml`):

```sh
docker compose up -d postgres      # aus dem Repo-Root
```

`.env.local` (bereits enthalten): `POSTGRES_HOST/PORT/DB/USER/PASSWORD`.

## Build & Produktion

```sh
npm run build
npm run start
```

## Projektstruktur

```
src/
├── app/[locale]/            # /de /en /fr — Root-Layout (html lang), App-Shell
│   ├── page.tsx             # Dashboard (Hero, Weltstädte, rechte Spalte, Bottom-Cards)
│   ├── 14-tage-wetter/      # 14-Tage-Prognose
│   ├── wetterkarten/        # Karten mit Layer-Tabs + Timeline
│   ├── regenradar/          # Live-Radar
│   ├── luftqualitaet/       # AQI, Schadstoffe, Verlauf
│   ├── pollenflug/          # Pollen-Score + Allergene
│   ├── unwetterwarnungen/   # Warnungen
│   ├── sonne-mond/          # Sonnenverlauf + Mondphase
│   ├── reise/               # Aktivitäts-Bewertung
│   ├── widgets/             # Widget-Builder (Live-Preview + Embed)
│   ├── orte/  einstellungen/  premium/
│   ├── wetter|weather|meteo/[country]/[city]/   # SEO-Städteseiten (DE/EN/FR)
│   ├── sitemap.ts  robots.ts
│   └── api/search/          # Autocomplete gegen Postgres
├── components/  (shell · ui · weather · dashboard · map · pages · providers)
├── i18n/        (config + Wörterbücher DE/EN/FR)
└── lib/         (api · db · mock · weather · astro · seo-city …)
```

## Features

- **Design:** Deep-Navy-Farbsystem, Glass-Cards mit Hover-Glow, animierte Wetter-Icons,
  wetterabhängige Hero-Skins (sonnig/bewölkt/Regen/Gewitter/Schnee/Nebel) mit dezenten
  Partikel-Overlays (Regen/Schnee/Blitz/Nebel).
- **Mehrsprachig** DE/EN/FR inkl. lokalisierter SEO-Städte-URLs, `hreflang`, Canonical,
  JSON-LD (FAQPage), Sitemap & robots.
- **Einstellungen** °C/°F, km/h/mph, Theme (Dunkel/Hell/System) — persistiert in
  `localStorage`, live über die ganze App.
- **PWA-ready** (`manifest.webmanifest`), responsives Desktop-/Tablet-/Mobile-Layout mit
  Bottom-Navigation.
