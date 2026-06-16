# SKYCAST — Weather Intelligence Platform

A premium, futuristic weather intelligence web app: global radar, an AI weather
copilot, travel mode, and professional sector forecasts. Built to feel on par
with Apple Weather, AccuWeather and Tomorrow.io — and to run with **zero API keys**.

![stack](https://img.shields.io/badge/Next.js-16-black) ![ts](https://img.shields.io/badge/TypeScript-5-blue) ![tw](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Highlights

- **Live, real data — no keys required.** Every number is fetched at runtime from
  free, open services (see _Data sources_). No `.env` to fill in.
- **Worldwide search** down to villages, towns and municipalities, with country
  flags, place types and population. Plus one-tap "use my location".
- **Global radar map** (MapLibre GL) with animated live precipitation radar,
  satellite cloud cover, and sampled temperature & wind fields — a layer switcher,
  legend and a play/scrub timeline.
- **AI Weather Copilot** — a conversational assistant that answers natural-language
  questions ("will it rain this weekend?", "what should I wear?", "good for hiking?")
  and produces clothing / activity / health / allergy recommendations from live data.
- **Travel Mode** — ranks cities, beaches and ski resorts worldwide by *today's*
  weather, live. Tap any card to make it your location.
- **Professional forecasts** — solar yield (kWh/kWp), wind-energy capacity factor,
  aviation flight category, agriculture (frost/ET₀/GDD/spray window) and marine.
- **Apple-grade visuals** — dynamic, weather-reactive animated backgrounds
  (canvas rain & snow, drifting clouds, lightning, stars, aurora), premium
  glassmorphism, Framer Motion transitions, and a fully responsive shell.

## Tech stack

| Area        | Choice                                            |
| ----------- | ------------------------------------------------- |
| Framework   | Next.js 16 (App Router, Turbopack) + React 19     |
| Language    | TypeScript 5                                      |
| Styling     | Tailwind CSS v4 (CSS-first `@theme` design system)|
| Animation   | Framer Motion + hand-rolled `<canvas>` particles  |
| Map         | MapLibre GL (Mapbox-GL compatible, keyless)       |
| Icons       | lucide-react                                      |

## Data sources (all free / keyless)

- **[Open-Meteo](https://open-meteo.com)** — geocoding (worldwide, incl. villages),
  forecast, air quality + pollen, marine, solar radiation, 120 m wind, ET₀.
  Multi-coordinate requests power the map's temperature/wind grid in one call.
- **[RainViewer](https://www.rainviewer.com/api.html)** — live precipitation radar
  & satellite tiles.
- **CARTO** dark basemap raster tiles; **[BigDataCloud](https://www.bigdatacloud.com)**
  reverse geocoding (turns coordinates into a localized city name) for
  "use my location" and language switches. Coordinates are coarsened to
  ~street-block precision before they are sent.
- **IP geolocation (coarse, prompt-free location detection).** On load the app
  derives an approximate location from the visitor's IP via the same-origin
  `/api/location` route, which queries these keyless sub-processors in order:
  **[GeoJS](https://www.geojs.io)**, **[ipapi.co](https://ipapi.co)** and
  **[ipwho.is](https://ipwho.is)**. Precise device GPS is never requested
  automatically — only on an explicit "use my location" gesture.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (type-checked, fully static)
```

## Architecture

```
src/
  app/                     # routes: / (dashboard), /map, /copilot, /travel, /pro
    layout.tsx             # providers + app shell + fonts/metadata
    providers.tsx          # Location + Forecast context
  components/
    shell/                 # Sidebar, TopBar, CommandSearch, AppShell
    backgrounds/           # WeatherBackground (canvas rain/snow, clouds, aurora…)
    ui/                    # GlassCard, Gauge, Sparkline, WeatherIcon
    dashboard/ map/ copilot/ travel/ pro/
  lib/
    open-meteo.ts          # forecast / geocode / air / marine / grid-sample
    rainviewer.ts          # radar + satellite tile URLs
    weather-codes.ts       # WMO code → label / kind / accent
    units.ts               # conversions, AQI/UV bands, temp colour ramp
    copilot-engine.ts      # NL summary, Q&A intents, recommendation sets
    alerts.ts travel.ts professional.ts
    location-context.tsx forecast-context.tsx hooks.ts
```

### The AI Copilot engine

`lib/copilot-engine.ts` is a self-contained intelligence layer (intent matching +
recommendation logic) so the product works offline-of-LLM and with no key. It is
written behind a single `answer(question, context)` surface, so swapping in the
**Claude API** (`claude-opus-4-8` / `claude-sonnet-4-6`) is a drop-in change —
feed it the same live forecast/air context as a tool result.

## Roadmap / next phase

- **Flutter mobile app** sharing this design language (tokens in `globals.css`
  map 1:1 to a Flutter theme), with live + lock-screen widgets and wearables.
- Push notifications & lightning detection (web-push + RainViewer nowcast).
- Resizable / drag-and-drop dashboard presets.
- Hurricane & wildfire tracking layers (NOAA NHC / NASA FIRMS feeds).
- Wire the Copilot to the Claude API for free-form reasoning + trip planning.

> Built as a keyless, runnable foundation — clone, `npm install`, `npm run dev`,
> and every panel shows live weather for anywhere on Earth.
