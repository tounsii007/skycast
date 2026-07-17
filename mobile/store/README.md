# mobile/store — Play-Store-ASO-System

Eine einzige Quelle für alle Store-Listing-Texte, ein Generator, fertige
fastlane-Metadaten. Details & Bewertung: **`ASO-STRATEGY.md`**.

```
store/
├── aso.meta.mjs       App-Fakten + App-Sprache→Play-Locale-Map (34 Sprachen)
├── aso.content.mjs    Marketing-Copy je Locale (Titel/Kurz/Voll/Changelog/Keywords)
├── build-listing.mjs  Generator (Play) → fastlane/metadata/android/<locale>/… (+ Limit-Gate)
├── build-appstore.mjs Generator (iOS)  → fastlane/appstore/metadata/<locale>/… (27 Locales)
├── ASO-STRATEGY.md    25-Kriterien-Bewertung, Keyword- & A/B-Strategie, Upload
├── GRAPHICS.md        Icon/Feature-Grafik/Screenshot/Video-Specs + Caption-Copy
├── DATA-SAFETY.md     Play-Data-Safety-Matrix + Content-Rating-Antworten
└── RATINGS.md         In-App-Bewertungs- & Rezensionsstrategie
```

## Regenerieren
```sh
cd mobile
node store/build-listing.mjs    # Google Play  → fastlane/metadata/android/
node store/build-appstore.mjs   # Apple App Store → fastlane/appstore/metadata/
```
Play erzeugt `fastlane/metadata/android/<play-locale>/`: `title.txt`,
`short_description.txt`, `full_description.txt`, `changelogs/<versionCode>.txt`
(Limits 30 / 80 / 4000 / 500). App Store erzeugt `name/subtitle/promotional_text/
keywords/description/release_notes` + `*_url.txt` je Locale (Limits 30 / 30 / 170 /
100 / 4000). Beide Generatoren brechen bei Limit-Überschreitung ab. App Store
unterstützt 27 der 34 Sprachen (bg, sl, lt, lv, et, is, fa entfallen).

## Eine Sprache/ein Feld ändern
`aso.content.mjs` editieren → `node store/build-listing.mjs` → committen.
Fehlende Felder erben automatisch aus Englisch (nie ein leeres Listing).

## Neue Version veröffentlichen
`pubspec.yaml`-`version:`-Build-Nummer (`+NN`) bumpen, ggf. `changelog` je Locale
aktualisieren, regenerieren. Der Changelog wird unter der neuen `versionCode`
abgelegt.
