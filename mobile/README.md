# Weathervio Mobile — AI Weather Intelligence

A premium Flutter weather-intelligence app — the mobile counterpart to the Weathervio
web platform, at ~100% feature parity. Glassmorphism UI with **light & dark themes**,
weather-reactive animated backgrounds, live data, **34 languages** (incl. RTL), and
no first-party secrets in the bundle.

## Tech stack

- **Flutter 3.41 / Dart 3.11** (modern Dart 3: records, switch expressions, patterns)
- **Riverpod 3** — state management (`Notifier`, `FutureProvider`, DI + overrides)
- **Dio** — networking (all provider traffic routed through the Weathervio backend passthrough)
- **flutter_map** + latlong2 — the unified weather map (keyless tiles)
- **fl_chart** + custom CustomPainter chart primitives — analytics & pro viz
- **flutter_animate**, shimmer, glassmorphism, lottie, cached_network_image — motion & UI
- **flutter_local_notifications** + timezone + flutter_timezone — severe alerts + daily briefing
- **shared_preferences** — persistence · **geolocator** — coarse location · **share_plus** · **google_fonts**

### Data

Forecast, air quality, geocoding, map tiles, reverse-geocoding and the LLM copilot
are all fetched through the **Weathervio Spring backend** (`core/network/upstream.dart`),
which proxies Open-Meteo / Esri / CARTO / NASA-GIBS / BigDataCloud and keeps
all keys server-side. Official warnings, the community forecast-accuracy tally and the rain
radar come from the Next frontend on the same origin (`/api/warnings`, `/api/feedback`,
`/api/radar` + `/api/tiles/radar/…`). The radar is licence-safe national data only — DWD
(CC BY 4.0), NOAA/NWS MRMS (public domain), ECCC/MSC GeoMet and FMI (CC BY 4.0) — with the
source note of the composite on screen; elsewhere the map shows no radar layer.

A default build targets the deployed stack (`https://weathervio.com`) over HTTPS — the nginx
edge routes `/api/v1/*` to the `api` container and everything else to `backend`. Point it
somewhere else with ONE define:

```bash
flutter run --dart-define=WEATHERVIO_ORIGIN=https://staging.example.com
flutter run --dart-define=WEATHERVIO_ORIGIN=http://10.0.2.2:3000   # Android emulator → host
```

`WEATHERVIO_API` and `WEATHERVIO_WEB` still override the two bases individually when the
Java API and the Next frontend do not share an origin. Every configured endpoint is checked
for cleartext before the first frame in a release build (`AppConfig.enforceSecureTransport`);
**Profile → Connection** probes them live on-device.

See `SECURITY.md` for the full posture (release signing, R8, backup off, HTTPS-only,
coarse-location-only, copilot key server-side).

## Architecture — Clean Architecture, feature-first

```
lib/
├── main.dart                      # bootstrap: load prefs, ProviderScope
├── app/app.dart                   # MaterialApp (light+dark) + reactive palette root
├── core/
│   ├── config/app_config.dart     # build-time config (backend, copilot)
│   ├── theme/                     # app_colors (WeathervioPalette light/dark) · typography · theme · theme_mode_provider
│   ├── network/                   # dio_client · weathervio_api · upstream · backend_health
│   ├── l10n/                      # AppLocalizations + generated 34-locale strings + check_i18n tool
│   ├── notifications/             # local_notification_service + controller
│   ├── providers/app_providers.dart   # DI: prefs, dio, api, repository
│   ├── utils/                     # weather_codes · units · fact_levels · flag · log
│   └── widgets/                   # glass_card · sky_app_bar · error_retry · charts · arc_gauge
│                                  #   weather_background · weather_glyph · skeleton · card_edge · map_weather_fx
├── shell/                         # main_shell (5-tab glass nav, TickerMode-paused) · nav_provider
└── features/
    ├── weather/                   # shared core: entities · repository · OpenMeteoApi · providers · city search
    ├── home/                      # dashboard: hero · hourly · AI summary · gauges · metric tiles (banded) · nearby cities
    ├── cities/                    # unified WeatherMap (basemap × overlay axes) + world-cities
    ├── ai/                        # conversational copilot + recommendations
    ├── explore/                   # live-ranked travel (cities/beaches/ski/region/nearby)
    ├── air_quality/ · analytics/ · severe/ · pro/                 # weather centers
    ├── outlook/ · history/ · aviation/ · climate/ · longrange/    # weather centers
    ├── flood/                     # river discharge & flood risk (GloFAS)
    └── profile/                   # units · theme · language · privacy · weather-center hub
```

Each feature owns its **data → domain → presentation** layers; `weather` is the shared core.
Pure logic is extracted to testable `domain/` units (`map_field`, `contour`, `travel_sort`,
`pro_insights`, `fact_levels`, `alerts`).

## Screen hierarchy

```
MainShell (IndexedStack + glass bottom nav; off-screen tabs ticker-paused)
├── 1 Home      → CurrentHero · HourlyStrip · AiSummary · AlertsPreview · AQI/UV gauges
│                 · banded MetricTiles · Sunrise · 15-day · Favourites · Cities-nearby
├── 2 Map       → unified WeatherMap: 8 basemap styles × overlay (radar/clouds/temp/wind)
├── 3 AI        → conversational copilot · suggestions · outdoor score
├── 4 Explore   → live-ranked cities/beaches/ski/region/nearby · tap to set location
└── 5 Profile   → units · theme (system/light/dark) · language (30) · privacy · weather centers →
                   Air Quality · Analytics · Severe · Pro · Outlook · History · Aviation
                   · Climate · Long-range · River & Flood
```

Modal: **City Search** (`showCitySearch`) — debounced worldwide geocoding + "use my location".

## Quality

- **Theming:** full light + dark, follows the system; palette is a runtime `WeathervioPalette`.
- **i18n:** 34 locales, 0 gaps (audited by `tool/check_i18n.mjs`), RTL/Farsi.
- **a11y:** semantic buttons on tappable cards, labelled gauges + nav, localized tooltips.
- **Performance:** RepaintBoundary around every animated/painter render, off-screen ticker pausing,
  memoized map field, lazy radar, batched briefs.
- **Resilience:** offline cache (last-good forecast/AQI) + actionable `ErrorRetry`; pull-to-refresh everywhere.
- **Tests:** `flutter test` (250+) covers units, formulas, charts, i18n, theme, security, screen smoke.

## Run

```bash
flutter pub get
flutter run            # defaults to the deployed stack
flutter run --dart-define=WEATHERVIO_ORIGIN=https://staging.example.com
flutter analyze        # clean
flutter test           # green
flutter build web      # or build apk / ipa (see SECURITY.md for release signing)
```
