import type { PageLang } from "@/lib/seo/i18n-seo";

/**
 * ── Der groesste Markt einer Seitensprache ─────────────────────────────────────────────────
 *
 * NUR fuer die Staedteliste der Hubs /pollen und /air-quality gedacht, und die Einschraenkung
 * ist die Aussage: eine Sprache IST kein Land. Spanisch wird in zwanzig Laendern gesprochen,
 * Portugiesisch auf zwei Kontinenten, Arabisch von Marokko bis zum Golf. Diese Tabelle
 * behauptet nichts ueber Sprecher — sie beantwortet eine viel kleinere Frage: welches Land
 * zeigen wir zuerst, wenn jemand /de/pollen oeffnet und noch keinen Ort gewaehlt hat.
 *
 * Die Antwort ist der jeweils groesste Markt der Sprache; die Weltliste daneben faengt alles
 * uebrige auf, und sobald der Ort des Besuchers feststeht, steht ohnehin SEIN Block oben.
 *
 * Pollen ist CAMS-Europa: fuer ja/zh/ko/vi/fa und die Golf-Laender traegt eine Landesliste
 * keine Messwerte. Der Aufrufer filtert das ueber POLLEN_CC — hier steht nur die Zuordnung.
 */
export const LANG_MARKET_CC: Record<PageLang, string> = {
  en: "GB",
  de: "DE",
  es: "ES",
  fr: "FR",
  it: "IT",
  pt: "PT",
  nl: "NL",
  pl: "PL",
  ru: "RU",
  uk: "UA",
  ro: "RO",
  el: "GR",
  sk: "SK",
  sv: "SE",
  fi: "FI",
  nb: "NO",
  bg: "BG",
  hr: "HR",
  lv: "LV",
  et: "EE",
  ca: "ES",
  is: "IS",
  tr: "TR",
  ar: "EG",
  cs: "CZ",
  hu: "HU",
  da: "DK",
  sl: "SI",
  lt: "LT",
  fa: "IR",
  ja: "JP",
  zh: "CN",
  ko: "KR",
  vi: "VN",
};

export function marketCc(lang: PageLang): string {
  return LANG_MARKET_CC[lang] ?? "GB";
}
