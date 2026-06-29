# iOS WeatherWidget — Xcode integration

The Swift source, `Info.plist` and entitlements for the WidgetKit widget live here.
Adding a widget **target** to the Xcode project (registering it in `project.pbxproj`)
must be done in Xcode on macOS — it cannot be scripted safely from a non-macOS host,
so it is the one remaining manual step.

## One-time setup (in Xcode, on macOS)

1. **Add the target**: File → New → Target → **Widget Extension**. Name it
   `WeatherWidget`, uncheck "Include Configuration Intent", uncheck "Include Live
   Activity". Let Xcode create it, then:
   - **Delete** the boilerplate files Xcode generated and **add the files in this
     folder** (`WeatherWidget.swift`, `Info.plist`) to the new target instead.
   - Set the target's **Info.plist** to this folder's `Info.plist`.
2. **App Group** (shared data): for **both** the `Runner` target and the
   `WeatherWidget` target → Signing & Capabilities → **+ App Groups** →
   `group.com.weathervio.weathervio_mobile`.
   - Set `Runner`'s entitlements file to `Runner/Runner.entitlements` and the
     widget's to `WeatherWidget/WeatherWidget.entitlements` (both included here —
     they already declare the group).
   - This group id must match `WidgetSync.appGroupId` in the Dart code.
3. **Embed**: confirm `Runner` → Build Phases → "Embed App Extensions" contains
   `WeatherWidget.appex`.
4. **Deployment target**: set the widget target to iOS 16+ so the lock-screen
   accessory families (`accessoryInline/Circular/Rectangular`) are available.

## How data flows

`WidgetSync` (Dart) writes the localized, unit-correct strings to the App Group via
`home_widget`, then calls `updateWidget(iOSName: "WeatherWidget")` →
`WidgetCenter.reloadTimelines(ofKind: "WeatherWidget")`. The widget's `Provider`
reads them from `UserDefaults(suiteName:)`. Keys: `place, temp, feels, condition,
icon, high, low, updated` — identical to the Android provider.

No APNs/remote push and no background modes are required (display-only, app-driven).
