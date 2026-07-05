# Frontend-Analyse — weathervio vs. wettergetter.de

> Tiefenanalyse der beiden Frontend-Apps im Monorepo `skycast-suite`, ihrer Backend-Nutzung und ihres Caching-Verhaltens.
> Stand: 2026-07-05 · **aktualisiert nach Iteration 1 (Deps/Test/SEO) + Iteration 2 (Endpunkte)**. Quellen: `web/` (weathervio **v1.4.30**), `wetter-getter-frontend/` (wettergetter.de **v2.2.161**), `api/` (Spring-Boot-Backend).

Beide Apps liegen im selben Monorepo, teilen sich **dasselbe Spring-Backend + dieselbe Postgres-Ortsdatenbank**, sind aber **zwei eigenständige Produkte für zwei Domains** — keine zwei Skins derselben App.

> **🔄 Änderungen dieses Durchlaufs (angewandt & committet):**
> 1. **Beide Apps auf identischen neuesten Stack gehoben** — Next **16.2.10**, React **19.2.7**, TypeScript **6.0.3**, Tailwind **4.3.2**, ESLint **9**. Der frühere „älterer Stack"-Unterschied bei wettergetter (Next 15 / Tailwind 3 / TS 5 / ESLint 8) **entfällt** — beide sind jetzt gleichauf.
> 2. **wettergetter Test-Tier: schwach → stark** — 15 → **20 Vitest-Dateien (174 Tests)** + **neue Playwright-E2E-Suite (12 grün, 1 DB-gated)**. Der Test-Unterschied ist damit weitgehend nivelliert.
> 3. **weathervio SEO** — die EN-City-Seite löst jetzt das **volle Postgres-Gazetteer (~5M Orte)** exakt auf (statt nur des In-Memory-Subsets), sodass die Millionen Long-Tail-URLs der Sitemap nicht mehr soft-404en; DB-geschützt (Fallback bei DB-down).
> 4. **wettergetter `package.json`-Version** war stale (`1.0.0`) → auf `version.ts` (jetzt `2.2.160`) synchronisiert.
>
> Verifikation: je App `tsc --noEmit` 0 Errors, ESLint 0 Errors, Dev-Server rendert die Ansichten fehlerfrei; wettergetter-Tests grün; Screenshots/computed styles bestätigt. **Nicht verifizierbar:** der neue weathervio-Postgres-Pfad (lokale DB startet nicht — Docker Desktop down); die DB-down-Fallback-Äquivalenz ist aber bewiesen.
>
> **🧭 Iteration 2 (Backend-Endpunkte):** `/alerts` und `/explore` werden jetzt von **beiden** Apps genutzt. **`/explore`** = neue moderne Reiseziel-Ranking-Ansicht in beiden Apps (backend → Open-Meteo-Fallback mit identischem Scoring, +Unit-Tests). **`/alerts`** in weathervio additiv zu den offiziellen Warnungen (env-gated). Details in der Endpunkt-Matrix unten.

---

## Teil 1 — Unterschiede der beiden Frontend-Apps

| Dimension | **weathervio** (`web/`) | **wettergetter.de** (`wetter-getter-frontend/`) |
|---|---|---|
| **Positionierung** | „Weather **Intelligence Platform**" — global, englischsprachig, Pro-/Profi-Fokus (Solar/Wind/Luftfahrt/Landwirtschaft/Marine), zero API keys | „Premium **Dark-Luxury Wetter-Dashboard**" (Glassmorphism), deutschsprachig, riesiger lokalisierter SEO-Fußabdruck |
| **Version** | **`1.4.27`** (konsistent: package.json = version.ts) | **`2.2.160`** — package.json jetzt an version.ts synchronisiert (war stale `1.0.0`) |
| **Next.js** | **16.2.10** (Turbopack; Middleware heißt hier `proxy.ts`) | **16.2.10** *(war 15.1.6 → upgegradet; keine middleware)* |
| **React** | 19.2.7 | **19.2.7** *(war 19.0.0)* |
| **Tailwind** | **v4.3.2** (CSS-first `@theme` in `globals.css`) | **v4.3.2** *(war v3.4.17 → v4-Migration: `@theme`, `@tailwindcss/postcss`, `tailwind.config.ts` entfernt)* |
| **TS / JSX** | TS **6.0.3**, target ES2017, `jsx: react-jsx` | TS **6.0.3** *(war 5.7.3)*, target ES2022, `jsx: react-jsx` *(war `preserve`, via `next typegen`)* |
| **ESLint** | **9** (Flat-Config) | **9** (Flat-Config) *(war 8 + `.eslintrc.json` + `next lint`; migriert)* |
| **Karten** | **MapLibre GL** 5.24 (Vektor, Layer-Switcher, Scrub-Timeline) | **Leaflet** 1.9.4 (Raster) |
| **Charts** | d3-shape 3.2 + framer-motion 12.42 | `recharts` 2.15 deklariert, aber **0 Imports** → handgebaute SVG-Charts (`lib/chart.ts`) |
| **Theme** | Dark **und** Light (Light = dunkelblauer Schleier), Wetter-reaktive `<canvas>`-Partikel (Regen/Schnee/Aurora/Blitz) | Nur **ein** Dark-Luxury-Deep-Navy-System, Glass-Cards, wetterabhängige Hero-Skins (`lib/skins.ts`) |
| **i18n** | **35 UI-Locales** (`i18n.tsx:25`), davon 33 SEO-Sprachen; RTL für `ar`/`fa`; Locale via `[lang]`-Prefix (`proxy.ts`) | **15 Locales** (`de en fr es it nl tr ru el en-us sv nb fi pl pt`); Locale als **Root-Segment** `[locale]/`; pro Sprache **lokalisierte Slugs** (`wetter`/`weather`/`meteo`/…) |
| **SEO-Umfang** | Primär-Sitemap streamt das **volle ~5M-Postgres-Gazetteer** (Keyset, uncapped, `SITEMAP_MIN_POP`=1); EN-City-Seite löst dieses jetzt **exakt** auf (Cutover), 1 URL/Ort + hreflang-Alternates (Top-10k) | **~4,7 Mio. Orte × 15 Locales**, `/sitemap.xml` → `/sitemaps/places-{lo}..{hi}.xml` (45k URLs/Datei) |
| **Unique Features** | **AI-Copilot** (`/copilot`), **Pro-Prognosen** (`/pro`, `/aviation`, `/airport/[iata]`), `/climate`, `/history`, `/compare`, `/beach`, `/ski`, `/longrange`, `/best-weather-for-*`, OG-Image-Routen, **Web-Push** | **Widget-Builder** (`/widgets` + Embed), **Premium**-Seite, **Newsletter** (Double-Opt-in), lokalisierte Wetter-Slug-Sets |
| **Backend-Anbindung** | `NEXT_PUBLIC_WEATHERVIO_API` — **auch clientseitig** (CSP `connect-src` freigeschaltet); SSR nutzt Open-Meteo direkt | `BACKEND_URL` — **strikt serverseitig** (`import "server-only"`) |
| **Deployment Dev** | Port **:3000** | Port **:3055** |
| **Deployment Prod** | vhost `https://localhost:8080` (Service `skycast-app`) | vhost `https://wettergetter.localhost:8080` (Service `wetter-getter`) |
| **Tests** | **stark**: ~159 Vitest + **Playwright E2E** (8 Specs) + axe-core | **stark** *(war schwach)*: **20 Vitest-Dateien / 174 Tests** + **Playwright-E2E-Suite** (smoke/i18n/navigation/seo, 12 grün, 1 DB-gated) |
| **Reife** | Tiefere Features (Copilot, Pro), umfangreichste Tests | Gleicher Stack, größere SEO-Fläche, jetzt solide Testbasis; `recharts` weiterhin ungenutzt |

**Kernaussage:** Nach dem Durchlauf laufen **beide Apps auf demselben neuesten Stack** (Next 16.2.10 / React 19.2.7 / TS 6 / Tailwind 4.3.2 / ESLint 9). Die verbleibenden Unterschiede sind **produktinhaltlich, nicht technisch**: weathervio = feature-/test-tiefe „Intelligence Platform" (Copilot, Pro-Prognosen, MapLibre, 35 Locales); wettergetter.de = deutsches SEO-/Massenmarkt-Dashboard (Dark-Luxury, Leaflet, 15 Locales, Widget-Builder) mit jetzt ebenfalls starker Testabdeckung. Beide teilen Backend + Postgres-Ortsdatenbank.

---

## Teil 2 — Backend-Endpunkte (Spring `api/`) und wer sie nutzt

**Basis:** Port `8080`, Prefix `/api/v1` (kein Context-Path).
**CORS:** nur `weathervio.com`-Origins + `localhost:3000`, **nur GET/OPTIONS**, keine Credentials.
**Rate-Limit:** 60 req/min pro IP (nur `/api/v1/**`).
**Server-Cache:** Caffeine im Client-Layer (nicht auf Controllern).

Zwei parallele Datenpfade: **typisierte Endpunkte (#1–6)** parsen in DTOs + nutzen Caffeine; **Passthrough-Endpunkte (#11–22)** leiten Query-String roh weiter + setzen nur kurze HTTP-`Cache-Control`-Header.

### Endpunkt-Nutzungsmatrix

| # | Methode + Pfad | Rolle | weathervio | wettergetter | Gemeinsam? |
|---|---|---|:--:|:--:|:--:|
| 1 | `GET /api/v1/forecast` | 15-Tage-Prognose (OM + MET-Norway-Konsens) | ✅ Browser, primär | ✅ Server, primär | ✅ **JA** |
| 2 | `GET /api/v1/air-quality` | Luftqualität (US-AQI, Pollen) | ✅ Browser | ✅ Server | ✅ **JA** |
| 3 | `GET /api/v1/alerts` | Abgeleitete Unwetterwarnungen | ✅ **Server** (additiv zu offiziellem `/api/warnings`, env-gated) | ✅ Server | ✅ **JA** *(Iter. 2)* |
| 4 | `GET /api/v1/geocode` | Ortssuche / Geocoding | ❌ (`/api/geocode` → OM) | ❌ (`/api/search` → Postgres) | **keiner** |
| 5 | `GET /api/v1/radar` | Radar/Nowcast-Frames | ❌ (`/api/radar` → RainViewer) | ❌ (RainViewer clientseitig) | **keiner** |
| 6 | `GET /api/v1/explore` | Reiseziel-Ranking nach Live-Wetter | ✅ **Server** (neue „Beste-Wetter-Reiseziele"-Band auf `/travel`) | ✅ **Server** (neue Ansicht auf `/reise`) | ✅ **JA** *(Iter. 2)* |
| 7 | `POST /api/v1/llm/anthropic` | Copilot-LLM-Proxy (Anthropic) | ❌ (eigene Provider) | ❌ (kein Copilot) | **keiner** |
| 8 | `POST /api/v1/llm/gemini` | Copilot-LLM-Proxy (Gemini) | ❌ | ❌ | **keiner** |
| 9 | `POST /api/v1/llm/groq` | Copilot-LLM-Proxy (Groq) | ❌ | ❌ | **keiner** |
| 10 | `POST /api/v1/llm/openrouter` | Copilot-LLM-Proxy (OpenRouter) | ❌ | ❌ | **keiner** |
| 11 | `GET /api/v1/om/forecast` | Open-Meteo-Forecast-Passthrough | ⚠️ nur bei `WEATHERVIO_BACKEND_ORIGIN` | ❌ | nur **wv** (optional) |
| 12 | `GET /api/v1/om/air-quality` | OM-Air-Quality-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 13 | `GET /api/v1/om/marine` | OM-Marine-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 14 | `GET /api/v1/om/archive` | OM-ERA5-Archiv-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 15 | `GET /api/v1/om/ensemble` | OM-Ensemble-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 16 | `GET /api/v1/om/geocoding` | OM-Geocoding-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 17 | `GET /api/v1/ext/met-no` | MET-Norway-Passthrough (Fallback) | ⚠️ optional | ❌ | nur **wv** (optional) |
| 18 | `GET /api/v1/ext/radar` | RainViewer-Index-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 19 | `GET /api/v1/ext/revgeo` | BigDataCloud-Reverse-Geocode-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 20 | `GET /api/v1/ext/atlas` | world-atlas-Geometrie-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 21 | `GET /api/v1/ext/meteoalarm/{slug}` | MeteoAlarm-Feed-Passthrough | ⚠️ optional | ❌ | nur **wv** (optional) |
| 22 | `GET /api/v1/tiles` | Map/Radar-Tile-Stream (allow-listed) | ⚠️ optional | ❌ | nur **wv** (optional) |

### Interpretation

- **Tatsächlich gemeinsam genutzt:** **`/forecast`**, **`/air-quality`**, **`/alerts`** und **`/explore`** *(die letzten beiden seit Iteration 2)*. weathervio ruft forecast/air im **Browser** (`NEXT_PUBLIC_*` + CORS), alerts/explore **serverseitig** (eigene `/api/*`-Routen); wettergetter alles **serverseitig**.
- **Iteration 2 — `/alerts` & `/explore` in BEIDE Apps ergänzt:**
  - **`/explore`** (Reiseziel-Ranking nach Live-Wetter): **neue moderne Ansicht in beiden Apps** (Kategorie-Tabs Städte/Strände/Ski, Ranking-Cards mit Score-Pill). Backend `/explore` → identisches lokales Open-Meteo-Ranking (getreuer TS-Zwilling der `ExploreService`) → Mock. weathervio auf `/travel`, wettergetter auf `/reise`.
  - **`/alerts`**: weathervio bindet es **additiv** ein (offizielle NWS/DWD/MeteoAlarm-Warnungen bleiben Primärquelle, Backend-Advisories ergänzen, dedupliziert; env-gated auf `WEATHERVIO_BACKEND_ORIGIN`); wettergetter nutzt es bereits als Primärquelle.
- **Weiterhin von keinem Frontend genutzt** (bewusst außen vor gelassen): `/geocode`, `/radar` (beide Apps haben funktionierende Eigenlösungen), die **LLM-Endpunkte** (#7–10, per CORS nicht browser-erreichbar), die **Roh-Passthroughs** (#11–22, nur weathervio-Toggle).
- **Hinweis:** Der Backend-Pfad von `/alerts`/`/explore` ist lokal **nicht laufzeit-verifiziert** (Backend/DB startet nicht); verifiziert sind die **Open-Meteo-Fallbacks** (identisches Ergebnis) und die No-op-Äquivalenz bei fehlendem Backend.
- **Passthrough (#11–22):** optionaler Server-Toggle von weathervio (`WEATHERVIO_BACKEND_ORIGIN`, default **aus**). wettergetter nutzt sie nie.

> ⚠️ **Diskrepanz:** wettergetter ruft `GET {BACKEND_URL}/hourly-detail` (`lib/api.ts:186`) — **diesen Endpunkt gibt es im Backend nicht**. Der Call scheitert immer und fällt still auf Open-Meteo zurück (toter Code oder noch nicht implementiert).

> 📌 **Praxishinweis:** Laut Projekt-Memory kann das Backend auf dieser Maschine nicht booten — de facto laufen **beide** Apps über ihren **Open-Meteo-Fallback**. Architektonisch bleibt das Backend die Primärquelle.

### Backend-interne Server-Caches (Caffeine)

| Cache | TTL | Größe | Inhalt |
|---|---|---|---|
| `om-geocode` | 24 h | 10k | Geocode-Suche |
| `om-geocode-empty` | 60 s | 5k | Negativ-Cache leerer Geocodes |
| `om-forecast` / `om-brief` | 15 min | 5k | Prognose |
| `om-air` | 15 min | 5k | Luftqualität |
| `met-current` | 15 min | 5k | MET-Norway-Ist-Temperatur |
| `rainviewer` | 5 min | 16 | Radar-Frame-Index |

Nur der `UpstreamProxyController` setzt HTTP-`Cache-Control` (Tiles `max-age=86400 immutable`, sonst `max-age=60`). Typisierte Endpunkte setzen **keinen** `Cache-Control`.

---

## Teil 3 — Caching pro App

### 3A — weathervio (`web/`)

Geschichtete Freshness: Browser (60 s Mem + 24 h LKG + Service Worker) → HTTP `Cache-Control` (meist 15 min SWR) → serverseitiges resilientes In-Memory-Netz (30 min) → Upstream.
**Kein** `unstable_cache`/`revalidateTag`, **kein** Redis, **keine** `place_images`-Tabelle.

**Serverseitig**

| Was | Wo | TTL | Über Endpunkt? |
|---|---|---|---|
| ISR-Seiten (weather/air/pollen/…) | Next ISR (`revalidate`) | 30 min / 1 h / 24 h | ja |
| Live-Wetter-Routen (`/api/forecast,air,brief,grid,pro,…`) | HTTP `CACHE.WEATHER` | 15 min + 15 min SWR | ja |
| `/api/severe`, `/api/radar` | HTTP-Header | 1 min | ja |
| `/api/geocode`, `/api/revgeo` | HTTP-Header | 1 h | ja |
| `/api/atlas`, Tiles | HTTP-Header immutable | 24 h | ja |
| Flaggen (`/api/tiles`) | HTTP-Header immutable | **10 Jahre** | ja |
| Climate (abgeschlossen) | HTTP-Header immutable | 90 Tage – 1 Jahr | ja |
| `resilientCache` (`_upstream.ts:217`) | Server-Memory (Map, max 200 FIFO) | 30 min stale + per-Call positiv (grid 10 min) | nein |
| Climate-Brief (`climate-server.ts:38`) | Server-Memory (max 500) | 30 min aktuell / ~1 Jahr vergangen | fronts `/api/climate-brief` |
| `Intl.DateTimeFormat`-Cache | Server+Client Memory | kein TTL | nein |
| Copilot-Provider-Cooldowns | Server-Memory | `UNAVAILABLE_COOLDOWN_MS` | nein |
| API/View-Stats-Puffer | Server-Memory → Postgres alle 10 s | Write-behind | nein |

**Postgres (persistent, kein TTL):** `api_stats`/`view_stats` (via `/api/stats`, `/api/views/stats`), `web_vitals`, `forecast_feedback`, `push_subscriptions`. `places`/`country_anchors` = primärer Lese-Datenspeicher (kein Cache).

**Clientseitig**

| Was | Speicher | TTL |
|---|---|---|
| Forecast/Air Hook-Cache (`hooks.ts:31`) | In-Memory Map | 60 s |
| Last-Known-Good (`weathervio.lkg:`, `lastForecast`, `lastAir`) | localStorage | 24 h |
| Prefs (`consent`, `locale`, `place`, `units`, `recents`, `favorites`, `theme`, Install-Dismiss, Country-Snapshot, Map-Achsen, Vote-Flags) | localStorage | kein TTL |
| Copilot-Chat-Transkript | sessionStorage | Session |
| `weathervio.locale` | Cookie (client + Proxy) | 1 Jahr |
| Assets (`skycast-precache-v1`/`-runtime-v1`) | Service Worker (prod-only) | bis Version-Bump; **`/api/*` NIE gecacht** |

### 3B — wettergetter.de (`wetter-getter-frontend/`)

Backend **nie** direkter Client-Upstream — alle Spring-Calls serverseitig in `lib/api.ts` mit Open-Meteo-Fallback.
**Kein** `unstable_cache`/`revalidateTag`, **kein Service Worker**, **kein IndexedDB**.
Kaltstart-Schutz für City-Hero-Foto in **drei Schichten**: gebackenes `WIKI_CACHE` → In-Memory-Map → persistente Postgres-`place_images`.

**Serverseitig**

| Was | Wo | TTL | Über Endpunkt? |
|---|---|---|---|
| Forecast / hourly / air | Next fetch-Cache | 30 min | ISR + `/api/current` |
| Alerts | Next fetch-Cache | 15 min | `/api/alerts` (CDN 5 min) |
| Ensemble / SST-Marine | Next fetch-Cache | 1 h | Seiten |
| Klima-Archiv (ERA5) | Next fetch-Cache | 30 Tage | Seiten |
| Wiki/Commons-Foto (fetch) | Next fetch-Cache | 7 Tage | Seiten |
| City-Seiten-HTML | ISR | 15 min (900–1800 s) | Routen |
| Länder-Hub-HTML | ISR | 1 Tag | Routen |
| Sitemaps / Manifest | ISR | 1 Tag | Routen |
| `/api/search` | HTTP-Header | Browser 60 s / CDN 1 Tag / SWR 7 Tage | `/api/search` |
| `/api/map/nearby` | ISR + HTTP-Header | 1 h | `/api/map/nearby` |
| **Foto-URL** (`place_images`) | Postgres + In-Memory-Map | **permanent** (∞); NULL alle 7 Tage neu | nein |
| **Reverse-Geocode-Straße** (`revgeo_cache`) | Postgres | **permanent**; NULL alle 7 Tage neu | `/api/revgeo` |
| admin1-Name / primary-cc / Flag | In-Memory-Map | Prozess-Laufzeit | nein |

**Weiteres Postgres (Persistenz, kein Cache):** `newsletter_subscribers`, Feedback-Votes, `web_vitals`/INP-Targets, `server_errors`.

**Clientseitig (nur Web-Storage)**

| Was | Speicher | TTL |
|---|---|---|
| `wg-theme`, `wg-unit`, `wg-wind`, `wg-fav`, `wg-loc`, `wg-home`, `wg-recent` | localStorage | bis gelöscht |
| `wg-consent` | localStorage | bis gelöscht |
| `wg-lang-explicit` | localStorage | bis gelöscht |
| `wg-mapstyle` | localStorage | bis gelöscht |
| Per-Ort-Vote-Flag | localStorage | bis gelöscht |
| `wg-geo-done` | sessionStorage | Session |
| `wg-lang-auto` | sessionStorage | Session |
| Cookies | — | **keine** |

### 3C — Teilt eine App den Cache der anderen?

**Nein — die Caches sind vollständig getrennt.**

- Kein gemeinsamer Cache-Layer; getrennte Next-fetch/ISR-Caches + eigene In-Memory-Maps pro Container (`skycast-app` vs. `wetter-getter`).
- HTTP-Caches pro App auf deren eigenen `/api/*`-Routen — kein Cross-Sharing.
- **Postgres geteilt** (`skycast-postgres`), aber Cache-Tabellen app-spezifisch: `place_images`/`revgeo_cache` nur in wettergetter; `api_stats`/`view_stats`/`web_vitals`/`push_subscriptions` je separat. Geteilt nur die **Quell**-Tabellen (`places`, `countries`, `country_anchors`) = Datenquelle, kein Cache.
- Einzige indirekte Gemeinsamkeit: der **Caffeine-Cache im Spring-Backend** — beide profitieren bei `/forecast`+`/air-quality` vom selben Backend-Cache, sofern das Backend läuft.

### 3D — Server- vs. Clientseitig (Zusammenfassung)

| | weathervio | wettergetter |
|---|---|---|
| **Server, via Endpunkt** | HTTP-`Cache-Control` auf ~25 `/api/*`-Routen (1 min–10 Jahre) | HTTP-Header auf `/api/search`, `/api/alerts`, `/api/map/nearby` |
| **Server, intern** | `resilientCache` (30 min), Climate-Brief (30 min/1 J), Stats-Puffer | In-Memory-Maps + `place_images`/`revgeo_cache` (Postgres, permanent) |
| **ISR (Server-HTML)** | 30 min / 1 h / 24 h | 15 min / 1 Tag |
| **Client** | 60 s Mem + 24 h LKG + **Service Worker** + Cookie (locale, 1 J) | nur localStorage/sessionStorage-Flags, **kein SW**, **keine Cookies** |

**Größter struktureller Unterschied:** weathervio hat **Service Worker + Last-Known-Good** (Offline/PWA/Push). wettergetter hat **keinen SW**, dafür **permanente Postgres-Cache-Tabellen** (`place_images`, `revgeo_cache`) als Kaltstart-Schutz.
