// Open-Meteo's pollen data comes from the CAMS European model, which only covers Europe — so
// outside this set there is no pollen reading at all. Used to hide the "Pollen" menu entry for
// places where it would only ever show "no data". (Air quality, by contrast, is global.)
const POLLEN_CC = new Set([
  "AL", "AD", "AT", "BA", "BE", "BG", "BY", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR",
  "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MD", "ME", "MK", "MT", "NL",
  "NO", "PL", "PT", "RO", "RS", "SE", "SI", "SK", "SM", "UA", "VA", "XK",
]);

/** True when the country has Open-Meteo pollen coverage (Europe). */
export const isPollenRegion = (countryCode?: string): boolean =>
  !!countryCode && POLLEN_CC.has(countryCode.toUpperCase());
