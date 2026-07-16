// Weathervio — Play Store / App Store ASO metadata (source of truth).
//
// Non-translated app facts + the app-language → Play Console listing-locale map.
// The per-locale marketing copy lives in `aso.content.mjs`; the generator
// (`build-listing.mjs`) assembles the fastlane files under
// `fastlane/metadata/android/<play-locale>/` from both.
//
// Play Store limits (enforced by build-listing.mjs):
//   title              ≤ 30 chars
//   short_description  ≤ 80 chars
//   full_description   ≤ 4000 chars
//   changelog          ≤ 500 chars

export const APP = {
  packageName: 'com.weathervio.weathervio_mobile',
  appName: 'Weathervio',
  website: 'https://weathervio.com',
  privacyUrl: 'https://weathervio.com/privacy',
  supportEmail: 'abderrahmen.ridha@gmail.com',
  // Google Play primary category + tags (ASO taxonomy).
  category: 'WEATHER',
  contentRating: 'Everyone',
};

// App-language code → Play Console listing locale (BCP-47 as Play expects it).
// All 34 shipping languages map to a Play-supported listing locale.
export const LOCALES = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-PT',
  nl: 'nl-NL',
  pl: 'pl-PL',
  ru: 'ru-RU',
  uk: 'uk',
  ro: 'ro',
  el: 'el-GR',
  cs: 'cs-CZ',
  sk: 'sk',
  hu: 'hu-HU',
  sv: 'sv-SE',
  da: 'da-DK',
  fi: 'fi-FI',
  nb: 'no-NO',
  bg: 'bg',
  hr: 'hr',
  sl: 'sl',
  lt: 'lt',
  lv: 'lv',
  et: 'et',
  ca: 'ca',
  is: 'is-IS',
  tr: 'tr-TR',
  ar: 'ar',
  fa: 'fa',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ko: 'ko-KR',
  vi: 'vi',
};

// English-US is the default store listing. If a locale is missing a field, the
// generator falls back to English so every listing stays complete.
export const DEFAULT_LOCALE = 'en';
