# Home-screen, lock-screen & wearable widgets

Native widgets fed from one Dart source of truth: `WidgetSync` writes the current
forecast (localized, in the user's units) to a shared store; each platform renders it.
No polling — the app pushes updates when the forecast/units/language change, and
`WidgetSync` skips the native update when the rendered content is unchanged.

| Surface | Status | Where |
|---|---|---|
| **Android home-screen** | ✅ Done | `WeatherWidgetProvider.kt` + `res/layout/weather_widget.xml`, `res/xml/weather_widget_info.xml` |
| **iOS home-screen** (systemSmall/medium) | ✅ Done (needs Xcode target) | `ios/WeatherWidget/WeatherWidget.swift` |
| **iOS lock-screen** (accessory inline/circular/rectangular) | ✅ Done (needs Xcode target) | same `WeatherWidget.swift` |
| **watchOS complication** | 🟡 Reuses the iOS widget | see below |
| **Wear OS tile** | ⬜ Scoped follow-up | see below |

Data keys (identical across platforms): `place, temp, feels, condition, icon,
high, low, updated`. Builder: `lib/core/home_widget/widget_payload.dart`
(`buildWidgetData`, unit-tested). Writer: `lib/core/home_widget/widget_sync.dart`.

## Android — done
Display-only `HomeWidgetProvider`; `updatePeriodMillis=0` (app pushes, OS never
polls → battery-safe); resizable; tap opens the app. Receiver registered in
`AndroidManifest.xml`.

## iOS — done (one manual Xcode step)
`WeatherWidget.swift` covers home + lock-screen families. Adding the Widget
Extension **target** and the App Group must be done in Xcode on macOS — see
`ios/WeatherWidget/README.md`. App Group `group.com.weathervio.weathervio_mobile`
matches `WidgetSync.appGroupId`.

## watchOS complication — low-risk reuse
WidgetKit accessory families ARE watch complications. To ship on watchOS:
1. Add a **watchOS app** + **Widget Extension** target in Xcode.
2. Add `WeatherWidget.swift` to that target (it already declares
   `.accessoryInline/.accessoryCircular/.accessoryRectangular`).
3. Add the same App Group to the watch targets so they read the shared store.
No new Dart/Swift logic required — it renders the same entry.

## Wear OS tile — scoped follow-up (needs a device + data sync)
A Wear OS tile is a **separate Gradle module / APK**, so it can't read the phone's
`home_widget` SharedPreferences directly. The correct design:
1. New `wear/` module with a `TileService` (androidx.wear.tiles / ProtoLayout).
2. Sync the forecast strings phone→watch via the **Wearable Data Layer**
   (`DataClient`), writing a `DataItem` from `WidgetSync` and reading it in the
   tile. (Or, for a standalone watch app, fetch directly.)
3. Render place + temp + condition; refresh on `DataItem` change.
Deferred deliberately: scaffolding this blind (no Wear emulator/device here) would
risk a non-compiling module. It is a clean, well-scoped next task.

## Verification status
Dart layer (`widget_payload`, `widget_sync`, wiring) is `flutter analyze`-clean and
unit-tested. The native rendering (Android RemoteViews, iOS WidgetKit) requires an
Android build / macOS+Xcode build to verify on a device — not possible on the
Windows dev host these were authored on.
