# SKYCAST — Weather Intelligence Platform

A premium, futuristic weather intelligence web app: global radar, an AI weather
copilot, travel mode, and professional sector forecasts. Built to feel on par
with Apple Weather, AccuWeather and Tomorrow.io — and to run with **zero API keys**.

![stack](https://img.shields.io/badge/Next.js-16-black) ![ts](https://img.shields.io/badge/TypeScript-5-blue) ![tw](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Highlights

- **Live, real data — no keys required.** Every number is fetched at runtime from
  free, open services (see _Data sources_). No `.env` to fill in to run the app.
  _(One optional key: add a Claude API key to upgrade the AI Copilot from its
  built-in rule engine to live Claude reasoning — see [Enabling the Claude Copilot](#enabling-the-claude-copilot).)_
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

## Docs

- [CHANGELOG.md](CHANGELOG.md) — generated per-version history (`npm run changelog` to refresh).
- [docs/adr/](docs/adr/README.md) — Architecture Decision Records (data fallback chain, SEO scale model, i18n drift gate, theming, test pyramid).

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
recommendation logic) so the product works offline-of-LLM and with **no key**.

The live LLM path is wired for **multiple providers with automatic failover**:
`app/api/copilot/route.ts` runs a provider-agnostic tool loop (geocode → forecast
/ air-quality over Open-Meteo) and `lib/copilot-providers.ts` adapts it to each
provider's wire format — **Gemini** (Google AI Studio), **Groq** and
**OpenRouter** (OpenAI-compatible), and **Anthropic/Claude** (streamed). The
browser only ever calls the same-origin `/api/copilot`; every key is read
server-side and never reaches the client.

On a `429` the failing provider is put on a **cooldown** (honouring its retry
hint) and the same turn retries on the next configured provider; future requests
skip a cooling provider until it recovers. When no provider key is configured the
route returns `503` and `lib/copilot-client.ts` transparently falls back to the
on-device engine, so the UI degrades gracefully instead of erroring.

### Enabling the Copilot

The Copilot runs without any key (rule engine). To enable a live LLM, add **one
or more** provider keys to `web/.env.local` (git-ignored — copy `.env.example` if
missing), then **restart** the dev server (keys are read at startup):

```dotenv
GEMINI_API_KEY=...        # https://aistudio.google.com/apikey  (generous free tier)
GROQ_API_KEY=...          # https://console.groq.com/keys       (fast, free tier)
OPENROUTER_API_KEY=...    # https://openrouter.ai/keys
ANTHROPIC_API_KEY=sk-ant-...  # https://console.anthropic.com/  (paid, streamed)
```

Priority is `COPILOT_PROVIDER_ORDER` (default `gemini,openrouter,groq,anthropic`;
only keyed providers participate). Per-provider model/endpoint overrides and the
cost guards `COPILOT_GLOBAL_RPM` / `COPILOT_DAILY_MAX` are documented in
`.env.example`. Keys must be **server-side** env vars — never prefix them with
`NEXT_PUBLIC_`. In production set them via your host's environment, not a
committed file. German setup guide: `ANLEITUNG.md` §5.

## Roadmap / next phase

- **Flutter mobile app** sharing this design language (tokens in `globals.css`
  map 1:1 to a Flutter theme), with live + lock-screen widgets and wearables.
- Push notifications & lightning detection (web-push + RainViewer nowcast).
- Resizable / drag-and-drop dashboard presets.
- Hurricane & wildfire tracking layers (NOAA NHC / NASA FIRMS feeds).
- Multi-turn trip planning on top of the (now live) Claude Copilot, plus a
  shared key store (Redis/Upstash) so the rate-limit caps hold across instances.

> Built as a keyless, runnable foundation — clone, `npm install`, `npm run dev`,
> and every panel shows live weather for anywhere on Earth.


## Isolated local review

`npm run preview:local` serves a labelled sample preview on localhost:3005 with
its sample backend on loopback port 3006. This is local development validation,
not production-mode or live-data acceptance. Use `npm run audit:local` for the
browser review and `npm run audit:offline` for the isolated service-worker check.
`npm run check:release` checks the four application-version fields.

Run `npm run typecheck` for a clean TypeScript check with a 4 GiB heap ceiling.
Vitest uses one worker by default because individual suites load the full place
index; larger builders can override this with `npm test -- --maxWorkers=2`.
The isolated preview defaults to a 6 GiB heap ceiling to avoid Next restarting
mid-review. An explicit heap limit in `NODE_OPTIONS` takes precedence.
