# Weathervio Mobile — Security & Privacy

This documents the app's security posture and the requirements for a safe
production build. Audited 2026-06.

## Data & privacy
- **Location**: the device's approximate (coarse) coordinates are used to fetch weather. They
  are sent to **Open-Meteo** (forecast / air quality) and to **BigDataCloud**
  (reverse-geocoding the coordinates to a place name). No other party receives
  them.
- **Stored on device** (unencrypted `SharedPreferences`, low sensitivity): the
  selected place, recents, favourites, units, and a last-good forecast/air cache
  for offline display. No account, no credentials. **App backups are disabled**
  (`allowBackup=false` + data-extraction rules) so this on-device data cannot be
  pulled off via `adb backup` or cloud / device-transfer backup.
- **No analytics, no tracking, no ads, no third-party SDKs** beyond the weather
  data sources above.

## Network
- **All production upstreams are HTTPS** (Open-Meteo, CARTO, Esri, NASA GIBS,
  RainViewer, BigDataCloud, the Weathervio backend, the optional Copilot proxy).
- **Cleartext HTTP is blocked app-wide** via
  `android/app/src/main/res/xml/network_security_config.xml`, permitted only for
  local dev hosts (`localhost`, `127.0.0.1`, `10.0.2.2`).
- `cleartextBaseInRelease()` logs a warning if a release build is pointed at an
  `http://` `WEATHERVIO_ORIGIN` / `WEATHERVIO_API` base.

## Secrets
- **No secret is committed or embedded.** The Copilot LLM key is read at build
  time from `--dart-define=COPILOT_LLM_API_KEY` and defaults to empty (the app
  then runs the on-device rule engine).
- **Release builds must never embed a raw first-party key.** `llmKeyAllowed()`
  refuses, in `kReleaseMode`, to send a key straight to `api.anthropic.com` — a
  client-embedded key is extractable from the bundle. Production must route the
  LLM through a **key-injecting proxy** set via `COPILOT_LLM_ENDPOINT`.

## TLS / certificate pinning
- Trust uses the **system CA store**; there is no TLS-verification bypass
  (`badCertificateCallback` / `onHttpClientCreate` are not overridden anywhere).
- **Certificate pinning is intentionally NOT used.** The app talks to many
  independent public hosts whose certificates rotate on their own schedules;
  pinning them would make the app brittle (a rotation bricks weather for all
  users) with no meaningful benefit, since the data is public and read-only. The
  only sensitive path is the optional Copilot proxy — pin that at your own edge
  if required.

## Android permissions
`ACCESS_COARSE_LOCATION` (auto-detect current city — coarse is enough for city
weather, so `ACCESS_FINE_LOCATION` is intentionally NOT requested),
`INTERNET`, `POST_NOTIFICATIONS` + `RECEIVE_BOOT_COMPLETED` (severe-weather /
daily-briefing notifications). No camera, contacts, storage, microphone. Only
the launcher activity is exported; the notification receivers are not.

## Release signing
- The release build is signed from an **untracked** `android/key.properties`
  (template: `android/key.properties.example`); the keystore + passwords are
  gitignored (`key.properties`, `*.jks`, `*.keystore`). Without that file the
  build falls back to **debug** signing for local `flutter run --release` only —
  a publishable build MUST provide a real keystore (debug keys are public, so a
  debug-signed release is impersonable on update and rejected by the store).
- `isMinifyEnabled` + `isShrinkResources` (R8) are enabled for release; keep
  rules live in `android/app/proguard-rules.pro`. Re-verify a clean
  `flutter build apk --release` after dependency bumps.

## Release build checklist
```sh
flutter build apk --release \
  --obfuscate --split-debug-info=build/symbols \
  --dart-define=WEATHERVIO_ORIGIN=https://your-stack.example.com \
  # only if enabling the LLM copilot — point at YOUR proxy, never the raw key:
  --dart-define=COPILOT_LLM_ENDPOINT=https://your-proxy.example.com/v1/messages \
  --dart-define=COPILOT_LLM_API_KEY=<injected-by-CI-secret>
```
- Always pass `--obfuscate --split-debug-info` so symbols aren't shipped readable.
- Keep keys in CI secrets / an untracked `--dart-define-from-file`, never in git.
- Run `flutter pub outdated` regularly and track dependency CVEs.
