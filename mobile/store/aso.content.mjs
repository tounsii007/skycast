// Weathervio — per-locale ASO marketing copy.
//
// Each locale is a structured object; `build-listing.mjs` assembles the Play
// `full_description.txt` from the pieces so keyword placement and structure stay
// consistent across every language. Fields:
//   title       ≤30 chars — brand + primary keyword
//   short       ≤80 chars — hook + keyword + implicit CTA
//   tagline     one-line hook (first line of the full description — weighted)
//   intro       1–2 sentence positioning paragraph
//   featuresHdr section header for the feature list
//   features    8–14 "Name — benefit" bullets (rendered with a leading glyph)
//   globalHdr   section header for reach/coverage
//   global      2–4 coverage bullets (global data, languages, free, offline…)
//   privacy     one privacy/trust line
//   cta         closing call to action
//   keywords    ASO keyword set (kept out of the visible copy on iOS-style
//               stores; used for the strategy report + optional footer)
//   changelog   current "What's new" (≤500 chars)
//
// Locales inherit missing fields from English (see DEFAULT_LOCALE).

export const CONTENT = {
  en: {
    title: 'Weathervio: Weather Radar',
    short: 'Live weather radar, hourly & 15-day forecast, air quality & AI weather.',
    tagline: 'The forecast that thinks ahead — live radar, AI insight, pro-grade accuracy.',
    intro:
      'Weathervio turns raw weather data into decisions you can act on. Get a hyper-local hourly and 15-day forecast, a full-screen animated rain radar, air-quality and pollen, severe-weather alerts, and an AI copilot that explains what the sky is about to do — anywhere on Earth, in 34 languages, free.',
    featuresHdr: 'EVERYTHING THE SKY CAN TELL YOU',
    features: [
      'Live weather radar — animated rain, clouds, temperature & wind on 8 map styles',
      'Hourly & 15-day forecast — precise, hyper-local, with feels-like and rain chance',
      'Minute-by-minute nowcast — “rain starts in 12 min”, right where you stand',
      'AI weather copilot — ask anything; get a clear, human answer',
      'Air quality & pollen — EU AQI, 24-hour trend and a 4-day pollen outlook',
      'Severe-weather alerts — official warnings + smart push notifications',
      'Travel & explore — find the best weather in cities, beaches and ski resorts',
      'Compare cities — see two places side by side before you go',
      'Pro forecasts — solar, wind energy, aviation, agriculture, fire & storm risk',
      'Historical climate & long-range outlook — trends, records and the season ahead',
      'Home-screen widget — your weather at a glance, always current',
      'Beautiful by design — glassmorphism UI, light & dark, weather-reactive backgrounds',
    ],
    globalHdr: 'BUILT FOR EVERYONE, EVERYWHERE',
    global: [
      'Worldwide coverage — millions of places, from capital cities to your village',
      '34 languages, including full right-to-left support',
      '100% free — no account required to check the weather',
    ],
    privacy:
      'Privacy first: coarse location only, no tracking, no ads following you around. Your location never leaves the app except to fetch your forecast.',
    cta: 'Download Weathervio and never be surprised by the sky again.',
    keywords: [
      'weather', 'weather radar', 'weather forecast', 'hourly forecast', 'rain radar',
      'weather map', 'air quality', 'pollen', 'AI weather', 'weather widget',
      'severe weather alerts', 'storm radar', 'travel weather', '15 day forecast',
      'live radar',
    ],
    changelog:
      'New in this release:\n• Minute-by-minute rain nowcast — see exactly when rain starts and stops\n• Faster, more resilient forecasts with smarter retries\n• Refined glass UI, smoother motion and better accessibility\n• 34 languages and countless fixes\nThank you for using Weathervio!',
  },

  de: {
    title: 'Weathervio: Wetter Radar',
    short: 'Live-Wetterradar, Stunden- & 15-Tage-Vorhersage, Luftqualität & KI-Wetter.',
    tagline: 'Die Vorhersage, die mitdenkt — Live-Radar, KI-Einblick, Profi-Genauigkeit.',
    intro:
      'Weathervio macht aus rohen Wetterdaten Entscheidungen, auf die du dich verlassen kannst. Hyperlokale Stunden- und 15-Tage-Vorhersage, ein bildschirmfüllendes animiertes Regenradar, Luftqualität und Pollen, Unwetterwarnungen und ein KI-Copilot, der erklärt, was der Himmel als Nächstes vorhat — überall auf der Welt, in 34 Sprachen, kostenlos.',
    featuresHdr: 'ALLES, WAS DER HIMMEL DIR SAGEN KANN',
    features: [
      'Live-Wetterradar — animierter Regen, Wolken, Temperatur & Wind auf 8 Kartenstilen',
      'Stunden- & 15-Tage-Vorhersage — präzise, hyperlokal, mit gefühlter Temperatur & Regenwahrscheinlichkeit',
      'Minutengenauer Nowcast — „Regen beginnt in 12 Min." genau an deinem Standort',
      'KI-Wetter-Copilot — frag alles, erhalte eine klare, menschliche Antwort',
      'Luftqualität & Pollen — EU-AQI, 24-Stunden-Trend und 4-Tage-Pollenausblick',
      'Unwetterwarnungen — amtliche Warnungen + smarte Push-Benachrichtigungen',
      'Reisen & Entdecken — bestes Wetter in Städten, an Stränden und in Skigebieten finden',
      'Städte vergleichen — zwei Orte nebeneinander sehen, bevor du losfährst',
      'Profi-Vorhersagen — Solar, Windenergie, Luftfahrt, Landwirtschaft, Brand- & Sturmrisiko',
      'Klima-Historie & Langfrist-Ausblick — Trends, Rekorde und die kommende Saison',
      'Startbildschirm-Widget — dein Wetter auf einen Blick, immer aktuell',
      'Schön gestaltet — Glasmorphismus-UI, hell & dunkel, wetterreaktive Hintergründe',
    ],
    globalHdr: 'FÜR ALLE, ÜBERALL GEMACHT',
    global: [
      'Weltweite Abdeckung — Millionen Orte, von der Hauptstadt bis zu deinem Dorf',
      '34 Sprachen, inklusive vollständiger Rechts-nach-links-Unterstützung',
      '100 % kostenlos — kein Konto nötig, um das Wetter zu prüfen',
    ],
    privacy:
      'Datenschutz zuerst: nur grober Standort, kein Tracking, keine dich verfolgende Werbung. Dein Standort verlässt die App nur, um deine Vorhersage zu laden.',
    cta: 'Lade Weathervio und lass dich vom Himmel nie wieder überraschen.',
    keywords: [
      'Wetter', 'Wetterradar', 'Wettervorhersage', 'Regenradar', 'Wetter App',
      'Wetterkarte', 'Luftqualität', 'Pollen', 'KI Wetter', 'Wetter Widget',
      'Unwetterwarnung', 'Sturm Radar', 'Reisewetter', '15 Tage Wetter', 'Live Radar',
    ],
    changelog:
      'Neu in dieser Version:\n• Minutengenauer Regen-Nowcast — sieh genau, wann Regen beginnt und aufhört\n• Schnellere, robustere Vorhersagen mit smarteren Wiederholungen\n• Verfeinerte Glas-Oberfläche, flüssigere Animationen, bessere Barrierefreiheit\n• 34 Sprachen und zahlreiche Fehlerbehebungen\nDanke, dass du Weathervio nutzt!',
  },
};
