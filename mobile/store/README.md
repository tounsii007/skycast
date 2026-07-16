# mobile/store — Play-Store-ASO-System

Eine einzige Quelle für alle Store-Listing-Texte, ein Generator, fertige
fastlane-Metadaten. Details & Bewertung: **`ASO-STRATEGY.md`**.

```
store/
├── aso.meta.mjs       App-Fakten + App-Sprache→Play-Locale-Map (34 Sprachen)
├── aso.content.mjs    Marketing-Copy je Locale (Titel/Kurz/Voll/Changelog/Keywords)
├── build-listing.mjs  Generator → fastlane/metadata/android/<locale>/… (+ Limit-Gate)
├── ASO-STRATEGY.md    25-Kriterien-Bewertung, Keyword- & A/B-Strategie, Upload
├── GRAPHICS.md        Icon/Feature-Grafik/Screenshot/Video-Specs + Caption-Copy
├── DATA-SAFETY.md     Play-Data-Safety-Matrix + Content-Rating-Antworten
└── RATINGS.md         In-App-Bewertungs- & Rezensionsstrategie
```

## Regenerieren
```sh
cd mobile
node store/build-listing.mjs
```
Erzeugt/aktualisiert `fastlane/metadata/android/<play-locale>/`:
`title.txt`, `short_description.txt`, `full_description.txt`,
`changelogs/<versionCode>.txt`. Der Generator bricht ab, wenn ein Feld die
Play-Zeichenlimits überschreitet (Titel 30 / Kurz 80 / Voll 4000 / Changelog 500).

## Eine Sprache/ein Feld ändern
`aso.content.mjs` editieren → `node store/build-listing.mjs` → committen.
Fehlende Felder erben automatisch aus Englisch (nie ein leeres Listing).

## Neue Version veröffentlichen
`pubspec.yaml`-`version:`-Build-Nummer (`+NN`) bumpen, ggf. `changelog` je Locale
aktualisieren, regenerieren. Der Changelog wird unter der neuen `versionCode`
abgelegt.
