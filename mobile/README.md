# SKYCAST Mobile — AI Weather Intelligence

A premium Flutter weather-intelligence app — the mobile counterpart to the SKYCAST
web platform. Dark-luxury UI, dynamic weather effects, live data, **no API keys
required to run**.

> Built by analysing the four design concepts and combining the strongest ideas:
> the **hero + dynamic background** and bottom-tab clarity of concepts 1 & 4, the
> **full-bleed animated radar** of concept 2, the **conversational AI copilot with
> recommendation chips** of concept 3, and the **glass settings / personalization**
> language shared across all four — unified into one coherent system.

## Design analysis → decisions

| From the concepts | What we kept | What we improved |
| --- | --- | --- |
| Big temperature hero + summary card | Large numerals, AI summary, H/L | Real weather-reactive animated background behind it |
| "Rain / Snow / Storm / Hurricane" radar tabs | Full-screen map, layer selector, timeline | **Live** RainViewer radar that actually animates; honest layers only |
| AI assistant with chips | Chat + suggestion chips + recommendations | A real intent engine answering from live data |
| Travel explorer cards | Cities / Beaches / Ski | Ranked **live** by a weather-fit score, tap-to-set-location |
| Glass settings list | Sections, units, saved places | Functional °C/°F + persisted state |

## Tech stack

- **Flutter 3.41 / Dart 3.11**
- **Riverpod 3** — state management (`Notifier`, `FutureProvider`, DI)
- **Dio** — networking
- **flutter_map** + latlong2 — maps (keyless; see _Maps_ below)
- **fl_chart** — analytics charts
- **flutter_animate**, shimmer, glassmorphism, lottie — motion & UI
- **shared_preferences** — persistence · **geolocator** — location · **google_fonts**

### Data (free / keyless)

- **Open-Meteo** — geocoding (worldwide, incl. villages), 15-day forecast, air quality + pollen.
- **RainViewer** — live precipitation radar + satellite cloud tiles.
- **CARTO** — dark base map tiles.

### Maps: a deliberate choice

The brief specifies the **Mapbox** SDK, which requires an access-token credential and
won't render without one. To keep the app **runnable out-of-the-box** (the same
keyless philosophy as the rest of SKYCAST, and matching the sibling `sky_tracker`
app), the radar is built on **`flutter_map`** with RainViewer + CARTO tiles. Swapping
to `mapbox_maps_flutter` is isolated to `features/radar/presentation/radar_screen.dart`
— add a token and replace the two `TileLayer`s with Mapbox style layers.

## Architecture — Clean Architecture, feature-first

```
lib/
├── main.dart                      # bootstrap: load prefs, ProviderScope
├── app/app.dart                   # MaterialApp + theme
├── core/
│   ├── theme/                     # app_colors · app_typography · app_theme
│   ├── network/dio_client.dart
│   ├── providers/app_providers.dart   # DI: prefs, dio, api, repository
│   ├── utils/                     # weather_codes · units · flag
│   └── widgets/                   # glass_card · weather_background · arc_gauge
│                                  #   weather_glyph · skeleton
├── shell/
│   ├── main_shell.dart            # 5-tab glass bottom nav (emphasised AI)
│   └── nav_provider.dart
└── features/
    ├── weather/                   # shared core
    │   ├── domain/{entities,repositories}
    │   ├── data/{datasources,repositories}      # OpenMeteoApi, impl
    │   └── presentation/{providers,widgets}     # forecast/aqi providers, city search
    ├── home/presentation/{home_screen, widgets/}
    ├── radar/{data/rainviewer_api, presentation/radar_screen}
    ├── ai/{domain/copilot_engine, presentation/ai_screen}
    ├── explore/{domain/{travel_data,travel_scoring}, presentation/explore_screen}
    ├── severe/domain/alerts.dart
    └── profile/presentation/profile_screen.dart
```

Each feature owns its **data → domain → presentation** layers; the `weather` feature
is the shared core (entities + repository) the others consume through Riverpod
providers. Datasources map raw JSON to domain entities; the repository is an interface
(`domain`) with an Open-Meteo implementation (`data`), injected via `weatherRepositoryProvider`.

## Screen hierarchy

```
MainShell (IndexedStack + glass bottom nav)
├── 1 Home      → CurrentHero · HourlyStrip · AiSummary · AlertsPreview
│                 · AQI/UV gauges · MetricTiles · Sunrise · 15-day · Favorites
├── 2 Radar     → FlutterMap · animated RainViewer · layer selector · timeline
├── 3 AI        → conversational copilot · suggestions · outdoor score
├── 4 Explore   → cities / beaches / ski, ranked live · tap to set location
└── 5 Profile   → units (live) · appearance · saved locations · about
```

Modal: **City Search** (`showCitySearch`) — debounced worldwide geocoding + "use my location".

## Reusable widgets

`GlassCard` · `SectionLabel` · `WeatherBackground` (canvas rain/snow/lightning + gradients)
· `WeatherGlyph` (icon + glow) · `ArcGauge` · `Skeleton` (shimmer).

## Run

```bash
flutter pub get
flutter run            # Android / iOS / web
flutter analyze        # clean
flutter build web      # or build apk / ipa
```

## Implementation roadmap

**Done (live, runnable):** design system · Clean Architecture + Riverpod DI · worldwide
search · Home dashboard · animated radar · AI copilot · Explore rankings · settings ·
dynamic backgrounds · persistence.

**Next phase**

1. **Air Quality Center** — dedicated screen (pollen breakdown, pollution sources, AQI forecast). Data layer already returns pollen.
2. **Weather Analytics** — `fl_chart` trends (temp / rain / wind / humidity / AQI), monthly & yearly. `fl_chart` is wired in `pubspec`.
3. **Severe Weather Center** — promote the alert engine (`features/severe`) to a full screen with safety guidance & maps.
4. **Pro layers** — wind / temperature / pressure radar via a tiles provider or sampled overlays; Mapbox swap.
5. **Notifications** — Firebase Cloud Messaging + a `notifications` feature; backend-driven severe-weather pushes.
6. **Offline** — migrate cache from SharedPreferences to **Hive** boxes (forecast TTL cache).
7. **Personalization** — drag-and-drop / resizable dashboard widgets, workspaces, themes.
8. **Backend** — Spring Boot + PostgreSQL + Redis for caching, user prefs, alert fan-out, and proxying the Claude API for the copilot.
9. **Surfaces** — tablet/foldable layouts, home-screen & lock-screen widgets (`home_widget`), wearables.

> The AI copilot speaks through a single `answer(question, context)` surface
> (`features/ai/domain/copilot_engine.dart`) — point it at the Claude API for
> free-form reasoning without touching the UI.
